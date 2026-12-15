const pool = require('../config/database');

const Game = {
  // Agregar juego a la lista del usuario
  async addGame(userId, igdbGameId, status = 'completed', rating = null) {
    const query = `
      INSERT INTO user_games (user_id, igdb_game_id, status, rating, was_backlogged, completed_at, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      RETURNING *
    `;
    const wasBacklogged = status === 'backlog';
    const completedAt = status === 'completed' ? new Date() : null;
    const values = [userId, igdbGameId, status, rating, wasBacklogged, completedAt];
    const result = await pool.query(query, values);
    return result.rows[0];
  },

  // Obtener todos los juegos de un usuario
  async getUserGames(userId, status = null) {
    let query = 'SELECT * FROM user_games WHERE user_id = $1';
    const values = [userId];

    if (status) {
      query += ' AND status = $2 ORDER BY completed_at DESC, created_at DESC';
      values.push(status);
    } else {
      query += ' ORDER BY created_at DESC';
    }

    const result = await pool.query(query, values);
    return result.rows;
  },

  // Obtener un juego específico del usuario
  async getUserGame(userId, igdbGameId) {
    const query = 'SELECT * FROM user_games WHERE user_id = $1 AND igdb_game_id = $2';
    const result = await pool.query(query, [userId, igdbGameId]);
    return result.rows[0];
  },

  // Actualizar estado y/o calificación
  async updateGame(userId, igdbGameId, status, rating) {
    const updates = [];
    const values = [userId, igdbGameId];
    let valueIndex = 3;

    if (status !== undefined) {
      updates.push(`status = $${valueIndex}`);
      values.push(status);
      valueIndex++;
      updates.push(`status_set_by = 'user'`);

      if (status === 'backlog') {
        updates.push(`was_backlogged = true`);
      }

      if (status === 'completed') {
        updates.push(`completed_at = CURRENT_TIMESTAMP`);
      } else {
        updates.push(`completed_at = NULL`);
      }
    }

    if (rating !== undefined) {
      updates.push(`rating = $${valueIndex}`);
      values.push(rating);
      valueIndex++;
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');

    const query = `
      UPDATE user_games 
      SET ${updates.join(', ')}
      WHERE user_id = $1 AND igdb_game_id = $2
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  },

  // Agregar minutos de sesión y consolidar bloques continuos de escritorio
  async addSessionMinutes(userId, igdbGameId, minutes, source = 'desktop') {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const updateRes = await client.query(
        `UPDATE user_games
         SET
           playtime_minutes = COALESCE(playtime_minutes, 0) + $3,
           last_played_at = NOW(),
           updated_at = NOW()
         WHERE user_id = $1 AND igdb_game_id = $2
         RETURNING *`,
        [userId, igdbGameId, minutes]
      );

      const updatedGame = updateRes.rows[0] || null;
      if (updatedGame) {
        const mergeRes = await client.query(
          `WITH recent_session AS (
             SELECT id
             FROM game_sessions
             WHERE user_id = $1
               AND igdb_game_id = $2
               AND source = $4
               AND ended_at >= NOW() - INTERVAL '7 minutes'
             ORDER BY ended_at DESC
             LIMIT 1
           )
           UPDATE game_sessions gs
           SET
             duration_minutes = gs.duration_minutes + $3,
             ended_at = NOW()
           FROM recent_session rs
           WHERE gs.id = rs.id
           RETURNING gs.id`,
          [userId, igdbGameId, minutes, source]
        );

        if (mergeRes.rowCount === 0) {
          await client.query(
            `INSERT INTO game_sessions (user_id, igdb_game_id, duration_minutes, source, started_at, ended_at)
             VALUES ($1, $2, $3::int, $4, NOW() - ($3::int * INTERVAL '1 minute'), NOW())`,
            [userId, igdbGameId, minutes, source]
          );
        }
      }

      await client.query('COMMIT');
      return updatedGame;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  // Eliminar juego de la lista del usuario
  async deleteGame(userId, igdbGameId) {
    const query = 'DELETE FROM user_games WHERE user_id = $1 AND igdb_game_id = $2 RETURNING *';
    const result = await pool.query(query, [userId, igdbGameId]);
    return result.rows[0];
  },

  // Verificar si un juego ya está en la lista del usuario
  async gameExists(userId, igdbGameId) {
    const query = 'SELECT id FROM user_games WHERE user_id = $1 AND igdb_game_id = $2';
    const result = await pool.query(query, [userId, igdbGameId]);
    return result.rows.length > 0;
  },

  // Aggregate community stats for a game (1 single round-trip via CTEs)
  async getGameStats(igdbGameId) {
    const query = `
      WITH ug_stats AS (
        SELECT
          COUNT(*) FILTER (WHERE status = 'playing')                       AS playing_count,
          COUNT(*) FILTER (WHERE status = 'completed')                     AS completed_count,
          COUNT(*) FILTER (WHERE status = 'backlog')                       AS backlog_count,
          COUNT(*) FILTER (WHERE status = 'wishlist')                      AS wishlist_count,
          COUNT(*) FILTER (WHERE status = 'dropped')                       AS dropped_count,
          COUNT(*) FILTER (WHERE rating IS NOT NULL)                       AS ratings_count,
          ROUND(AVG(rating) FILTER (WHERE rating IS NOT NULL)::numeric, 1) AS avg_rating,
          COUNT(*) FILTER (WHERE rating = 0.5) AS r05,
          COUNT(*) FILTER (WHERE rating = 1.0) AS r10,
          COUNT(*) FILTER (WHERE rating = 1.5) AS r15,
          COUNT(*) FILTER (WHERE rating = 2.0) AS r20,
          COUNT(*) FILTER (WHERE rating = 2.5) AS r25,
          COUNT(*) FILTER (WHERE rating = 3.0) AS r30,
          COUNT(*) FILTER (WHERE rating = 3.5) AS r35,
          COUNT(*) FILTER (WHERE rating = 4.0) AS r40,
          COUNT(*) FILTER (WHERE rating = 4.5) AS r45,
          COUNT(*) FILTER (WHERE rating = 5.0) AS r50
        FROM user_games
        WHERE igdb_game_id = $1
      ),
      likes_stat AS (
        SELECT COUNT(*) AS likes_count FROM game_likes WHERE igdb_game_id = $1
      ),
      colls_stat AS (
        SELECT
          COUNT(DISTINCT cg.collection_id) AS total,
          COUNT(DISTINCT CASE WHEN c.is_public = true THEN cg.collection_id END) AS public_count,
          COUNT(DISTINCT CASE WHEN c.is_public = false THEN cg.collection_id END) AS private_count
        FROM collection_games cg
        JOIN collections c ON cg.collection_id = c.id
        WHERE cg.igdb_game_id = $1
      ),
      reviews_stat AS (
        SELECT COUNT(*) AS reviews_count FROM reviews WHERE igdb_game_id = $1
      )
      SELECT
        ug.*,
        ls.likes_count,
        cs.total AS collections_total,
        cs.public_count AS collections_public,
        cs.private_count AS collections_private,
        rs.reviews_count
      FROM ug_stats ug
      CROSS JOIN likes_stat ls
      CROSS JOIN colls_stat cs
      CROSS JOIN reviews_stat rs
    `;

    const { rows } = await pool.query(query, [igdbGameId]);
    const s = rows[0];

    return {
      likes: parseInt(s.likes_count, 10),
      playing: parseInt(s.playing_count, 10),
      completed: parseInt(s.completed_count, 10),
      backlog: parseInt(s.backlog_count, 10),
      wishlist: parseInt(s.wishlist_count, 10),
      dropped: parseInt(s.dropped_count, 10),
      ratingsCount: parseInt(s.ratings_count, 10),
      avgRating: s.avg_rating ? parseFloat(s.avg_rating) : 0,
      collectionsCount: parseInt(s.collections_total, 10),
      collectionsPublic: parseInt(s.collections_public, 10),
      collectionsPrivate: parseInt(s.collections_private, 10),
      reviewsCount: parseInt(s.reviews_count, 10),
      ratingDistribution: [
        parseInt(s.r05, 10),
        parseInt(s.r10, 10),
        parseInt(s.r15, 10),
        parseInt(s.r20, 10),
        parseInt(s.r25, 10),
        parseInt(s.r30, 10),
        parseInt(s.r35, 10),
        parseInt(s.r40, 10),
        parseInt(s.r45, 10),
        parseInt(s.r50, 10),
      ],
    };
  },

  // Obtener usuarios por estadística de juego
  async getUsersByGameStat(igdbGameId, stat) {
    let query = '';
    const values = [igdbGameId];

    switch (stat) {
      case 'likes':
        query = `
          SELECT u.id, u.username, u.avatar_url, gl.created_at AS stat_date
          FROM game_likes gl
          JOIN users u ON gl.user_id = u.id
          WHERE gl.igdb_game_id = $1
          ORDER BY gl.created_at DESC
        `;
        break;
      case 'collections':
        query = `
          SELECT u.id, u.username, u.avatar_url, MIN(cg.created_at) AS stat_date
          FROM collection_games cg
          JOIN collections c ON cg.collection_id = c.id
          JOIN users u ON c.user_id = u.id
          WHERE cg.igdb_game_id = $1 AND c.is_public = true
          GROUP BY u.id, u.username, u.avatar_url
          ORDER BY stat_date DESC
        `;
        break;
      case 'reviews':
        query = `
          SELECT u.id, u.username, u.avatar_url, r.created_at AS stat_date, r.rating
          FROM reviews r
          JOIN users u ON r.user_id = u.id
          WHERE r.igdb_game_id = $1
          ORDER BY r.created_at DESC
        `;
        break;
      case 'playing':
      case 'completed':
      case 'backlog':
      case 'wishlist':
      case 'dropped':
        query = `
          SELECT u.id, u.username, u.avatar_url, ug.updated_at AS stat_date
          FROM user_games ug
          JOIN users u ON ug.user_id = u.id
          WHERE ug.igdb_game_id = $1 AND ug.status = $2
          ORDER BY ug.updated_at DESC
        `;
        values.push(stat);
        break;
      default:
        throw new Error('Stat type not supported');
    }

    const { rows } = await pool.query(query, values);
    return rows;
  },

  // Obtener sesiones de juego de un usuario filtradas por mes (YYYY-MM)
  async getUserSessionsByMonth(userId, year, month, tz = 'UTC') {
    const query = `
      SELECT
        gs.id,
        gs.igdb_game_id,
        gs.duration_minutes,
        gs.source,
        gs.started_at,
        gs.ended_at,
        COALESCE(ug.status, 'playing') AS game_status,
        ic.name AS game_name,
        ic.slug AS game_slug,
        ic.data->'cover'->>'image_id' AS cover_image_id
      FROM game_sessions gs
      LEFT JOIN user_games ug
        ON ug.user_id = gs.user_id AND ug.igdb_game_id = gs.igdb_game_id
      LEFT JOIN igdb_cache ic
        ON ic.igdb_id = gs.igdb_game_id
      WHERE gs.user_id = $1
        AND EXTRACT(YEAR FROM gs.started_at AT TIME ZONE $4) = $2
        AND EXTRACT(MONTH FROM gs.started_at AT TIME ZONE $4) = $3
      ORDER BY gs.started_at ASC
    `;

    const { rows } = await pool.query(query, [userId, year, month, tz]);
    return rows;
  },
};

module.exports = Game;