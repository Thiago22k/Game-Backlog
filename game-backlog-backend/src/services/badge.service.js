const pool = require('../config/database');

const FOUNDER_CUTOFF = '2027-02-01T00:00:00Z';
const MIN_COMPLETED_MINUTES = 120;
const MIN_DESKTOP_SESSION_MINUTES = 15;
const MIN_REVIEW_LENGTH = 120;
const MIN_EXTERNAL_INTERACTIONS = 2;

async function computeUserMetrics(userId, scopes = ['all']) {
    const runAll = scopes.includes('all');
    const metrics = {};

    if (runAll || scopes.includes('library') || scopes.includes('playtime')) {
        const libRes = await pool.query(
            `SELECT
        COUNT(*) FILTER (
          WHERE status = 'completed'
            AND COALESCE(playtime_minutes, 0) >= $2
        )::int AS completionist,
        COUNT(*) FILTER (
          WHERE status = 'completed'
            AND was_backlogged = true
            AND COALESCE(playtime_minutes, 0) >= $2
        )::int AS backlog_slayer,
        COALESCE(SUM(COALESCE(playtime_minutes, 0)), 0)::int AS dedicated,
        COUNT(*) FILTER (
          WHERE COALESCE(playtime_minutes, 0) >= 6000
        )::int AS century_club
       FROM user_games
       WHERE user_id = $1`,
            [userId, MIN_COMPLETED_MINUTES]
        );
        Object.assign(metrics, libRes.rows[0]);
    }

    if (runAll || scopes.includes('desktop')) {
        const sessRes = await pool.query(
            `SELECT
        COUNT(*) FILTER (
          WHERE source = 'desktop'
            AND duration_minutes >= $2
        )::int AS desktop_pioneer,
        COALESCE(MAX(duration_minutes) FILTER (
          WHERE source = 'desktop'
        ), 0)::int AS marathoner
       FROM game_sessions
       WHERE user_id = $1`,
            [userId, MIN_DESKTOP_SESSION_MINUTES]
        );
        Object.assign(metrics, sessRes.rows[0]);
    }

    if (runAll || scopes.includes('community')) {
        const commRes = await pool.query(
            `WITH review_stats AS (
        SELECT
          r.id,
          LENGTH(TRIM(COALESCE(r.content, ''))) AS text_len,
          (
            SELECT COUNT(*)
            FROM review_likes rl
            WHERE rl.review_id = r.id AND rl.user_id <> $1
          ) AS ext_likes,
          (
            SELECT COUNT(*)
            FROM review_comments rc
            WHERE rc.review_id = r.id AND rc.user_id <> $1
          ) AS ext_comments
        FROM reviews r
        WHERE r.user_id = $1
      ),
      collection_stats AS (
        SELECT
          c.id,
          (
            SELECT COUNT(*)
            FROM collection_games cg
            WHERE cg.collection_id = c.id
          ) AS games_count,
          (
            SELECT COUNT(*)
            FROM collection_likes cl
            WHERE cl.collection_id = c.id AND cl.user_id <> $1
          ) AS ext_likes
        FROM collections c
        WHERE c.user_id = $1
          AND c.is_public = true
      )
      SELECT
        (
          SELECT COUNT(*)::int
          FROM review_stats
          WHERE text_len >= $2
            AND (ext_likes + ext_comments) >= $3
        ) AS critic,
        COALESCE((SELECT SUM(ext_likes)::int FROM review_stats), 0) AS tastemaker,
        (
          SELECT COUNT(*)::int
          FROM collection_stats
          WHERE games_count >= 5
            AND ext_likes >= $3
        ) AS curator`,
            [userId, MIN_REVIEW_LENGTH, MIN_EXTERNAL_INTERACTIONS]
        );
        Object.assign(metrics, commRes.rows[0]);
    }

    if (runAll || scopes.includes('special')) {
        const specialRes = await pool.query(
            `SELECT
        u.created_at,
        u.is_supporter,
        GREATEST(EXTRACT(DAY FROM (NOW() - u.created_at))::int, 0) AS account_days,
        (sa.id IS NOT NULL AND sa.last_sync_at IS NOT NULL) AS has_steam_sync
       FROM users u
       LEFT JOIN steam_accounts sa ON sa.user_id = u.id
       WHERE u.id = $1`,
            [userId]
        );
        const row = specialRes.rows[0];
        metrics.supporter = row?.is_supporter ? 1 : 0;
        metrics.founder =
            row?.created_at && new Date(row.created_at) < new Date(FOUNDER_CUTOFF) ? 1 : 0;
        metrics['1_year'] = row?.account_days || 0;
        metrics.steam_linked = row?.has_steam_sync ? 1 : 0;
        metrics._created_at = row?.created_at || null;
    }

    return metrics;
}

async function computeUserEvidence(userId, metrics) {
    const [completedGamesRes, backlogGamesRes, topPlaytimeRes, reviewsRes, collectionsRes, steamRes, desktopSessionsRes] =
        await Promise.all([
            pool.query(
                `SELECT
          ug.igdb_game_id,
          ug.playtime_minutes,
          ug.completed_at,
          ug.was_backlogged,
          COALESCE(ic.name, 'Game #' || ug.igdb_game_id) AS game_name,
          ic.slug AS game_slug,
          ic.data->'cover'->>'image_id' AS cover_image_id
         FROM user_games ug
         LEFT JOIN igdb_cache ic ON ic.igdb_id = ug.igdb_game_id
         WHERE ug.user_id = $1
           AND ug.status = 'completed'
           AND COALESCE(ug.playtime_minutes, 0) >= $2
         ORDER BY ug.completed_at DESC NULLS LAST, ug.updated_at DESC
         LIMIT 75`,
                [userId, MIN_COMPLETED_MINUTES]
            ),
            pool.query(
                `SELECT
          ug.igdb_game_id,
          ug.playtime_minutes,
          ug.completed_at,
          COALESCE(ic.name, 'Game #' || ug.igdb_game_id) AS game_name,
          ic.slug AS game_slug,
          ic.data->'cover'->>'image_id' AS cover_image_id
         FROM user_games ug
         LEFT JOIN igdb_cache ic ON ic.igdb_id = ug.igdb_game_id
         WHERE ug.user_id = $1
           AND ug.status = 'completed'
           AND ug.was_backlogged = true
           AND COALESCE(ug.playtime_minutes, 0) >= $2
         ORDER BY ug.completed_at DESC NULLS LAST
         LIMIT 35`,
                [userId, MIN_COMPLETED_MINUTES]
            ),
            pool.query(
                `SELECT
          ug.igdb_game_id,
          ug.playtime_minutes,
          COALESCE(ic.name, 'Game #' || ug.igdb_game_id) AS game_name,
          ic.slug AS game_slug,
          ic.data->'cover'->>'image_id' AS cover_image_id
         FROM user_games ug
         LEFT JOIN igdb_cache ic ON ic.igdb_id = ug.igdb_game_id
         WHERE ug.user_id = $1
           AND COALESCE(ug.playtime_minutes, 0) > 0
         ORDER BY ug.playtime_minutes DESC
         LIMIT 10`,
                [userId]
            ),
            pool.query(
                `SELECT
          r.id,
          r.igdb_game_id,
          r.rating,
          r.created_at,
          LEFT(TRIM(r.content), 140) AS excerpt,
          COALESCE(ic.name, 'Game #' || r.igdb_game_id) AS game_name,
          ic.slug AS game_slug,
          ic.data->'cover'->>'image_id' AS cover_image_id,
          (SELECT COUNT(*)::int FROM review_likes rl WHERE rl.review_id = r.id AND rl.user_id <> $1) AS likes_count,
          (SELECT COUNT(*)::int FROM review_comments rc WHERE rc.review_id = r.id AND rc.user_id <> $1) AS comments_count
         FROM reviews r
         LEFT JOIN igdb_cache ic ON ic.igdb_id = r.igdb_game_id
         WHERE r.user_id = $1
           AND LENGTH(TRIM(COALESCE(r.content, ''))) >= $2
           AND (
             (SELECT COUNT(*) FROM review_likes rl WHERE rl.review_id = r.id AND rl.user_id <> $1) +
             (SELECT COUNT(*) FROM review_comments rc WHERE rc.review_id = r.id AND rc.user_id <> $1)
           ) >= $3
         ORDER BY r.created_at DESC
         LIMIT 35`,
                [userId, MIN_REVIEW_LENGTH, MIN_EXTERNAL_INTERACTIONS]
            ),
            pool.query(
                `SELECT
          c.id,
          c.title,
          c.created_at,
          (SELECT COUNT(*)::int FROM collection_games cg WHERE cg.collection_id = c.id) AS games_count,
          (SELECT COUNT(*)::int FROM collection_likes cl WHERE cl.collection_id = c.id AND cl.user_id <> $1) AS likes_count
         FROM collections c
         WHERE c.user_id = $1
           AND c.is_public = true
           AND (SELECT COUNT(*) FROM collection_games cg WHERE cg.collection_id = c.id) >= 5
           AND (SELECT COUNT(*) FROM collection_likes cl WHERE cl.collection_id = c.id AND cl.user_id <> $1) >= $2
         ORDER BY c.created_at DESC
         LIMIT 15`,
                [userId, MIN_EXTERNAL_INTERACTIONS]
            ),
            pool.query(
                `SELECT steam_id64 AS steam_id, persona_name, last_sync_at, linked_at AS created_at
                 FROM steam_accounts
                 WHERE user_id = $1`,
                [userId]
            ),
            pool.query(
                `SELECT
                  gs.id,
                  gs.igdb_game_id,
                  gs.duration_minutes,
                  gs.started_at,
                  COALESCE(ic.name, 'Game #' || gs.igdb_game_id) AS game_name,
                  ic.slug AS game_slug,
                  ic.data->'cover'->>'image_id' AS cover_image_id
                 FROM game_sessions gs
                 LEFT JOIN igdb_cache ic ON ic.igdb_id = gs.igdb_game_id
                 WHERE gs.user_id = $1
                   AND gs.source = 'desktop'
                   AND gs.duration_minutes >= $2
                 ORDER BY gs.started_at DESC
                 LIMIT 12`,
                [userId, MIN_DESKTOP_SESSION_MINUTES]
            ),
        ]);

    return {
        completionist: completedGamesRes.rows,
        backlog_slayer: backlogGamesRes.rows,
        dedicated: topPlaytimeRes.rows,
        century_club: topPlaytimeRes.rows.filter((g) => g.playtime_minutes >= 6000),
        critic: reviewsRes.rows,
        curator: collectionsRes.rows,
        founder: metrics._created_at ? [{ joined_at: metrics._created_at }] : [],
        '1_year': metrics._created_at
            ? [{ joined_at: metrics._created_at, days: metrics['1_year'] || 0 }]
            : [],
        steam_linked: steamRes.rows[0] ? [steamRes.rows[0]] : [],
        desktop_pioneer: desktopSessionsRes.rows,
        supporter: [],
    };
}

async function evaluateUserBadges(userId, scopes = ['all']) {
    const metrics = await computeUserMetrics(userId, scopes);

    const defsRes = await pool.query(
        `SELECT * FROM badge_definitions WHERE is_active = true ORDER BY sort_order ASC`
    );

    const eligibleSlugs = [];
    for (const def of defsRes.rows) {
        const currentVal = metrics[def.metric_key];
        if (typeof currentVal === 'number' && currentVal >= def.threshold) {
            eligibleSlugs.push(def.slug);
        }
    }

    if (eligibleSlugs.length === 0) {
        return { newlyUnlocked: [], metrics };
    }

    const insertRes = await pool.query(
        `INSERT INTO user_badges (user_id, badge_slug)
     SELECT $1, unnest($2::varchar[])
     ON CONFLICT (user_id, badge_slug) DO NOTHING
     RETURNING badge_slug`,
        [userId, eligibleSlugs]
    );

    const unlockedSet = new Set(insertRes.rows.map((r) => r.badge_slug));
    const newlyUnlocked = defsRes.rows.filter((d) => unlockedSet.has(d.slug));

    return { newlyUnlocked, metrics };
}

async function getProfileBadges(username, requestingUserId = null) {
    const userRes = await pool.query(
        `SELECT id, username, is_profile_public, featured_badges
     FROM users
     WHERE LOWER(username) = LOWER($1)`,
        [username]
    );
    const user = userRes.rows[0];
    if (!user) return null;

    const isOwner = requestingUserId && requestingUserId === user.id;
    if (!user.is_profile_public && !isOwner) {
        return {
            displayedBadges: [],
            featuredGroupKeys: [],
            badges: [],
            upcomingBadges: [],
        };
    }

    const { metrics } = await evaluateUserBadges(user.id, ['all']);
    const evidenceMap = await computeUserEvidence(user.id, metrics);

    const rowsRes = await pool.query(
        `SELECT
      d.*,
      ub.unlocked_at
     FROM badge_definitions d
     LEFT JOIN user_badges ub
       ON ub.badge_slug = d.slug AND ub.user_id = $1
     ORDER BY d.sort_order ASC, d.tier ASC`,
        [user.id]
    );

    // Agrupar filas por group_key
    const groupsMap = new Map();
    for (const row of rowsRes.rows) {
        if (!groupsMap.has(row.group_key)) {
            groupsMap.set(row.group_key, []);
        }
        groupsMap.get(row.group_key).push(row);
    }

    const activeBadges = [];
    const upcomingBadges = [];
    const unlockedGroupMap = new Map(); // groupKey -> grupo formateado

    for (const [groupKey, tierRows] of groupsMap.entries()) {
        tierRows.sort((a, b) => a.tier - b.tier);

        const isActiveGroup = tierRows.some((t) => t.is_active);
        const totalTiers = tierRows.length;
        const raw = Number(metrics[tierRows[0].metric_key] || 0);

        const tiers = tierRows.map((t) => ({
            slug: t.slug,
            tier: t.tier,
            name: t.name,
            description: t.description,
            threshold: t.threshold,
            unlocked: Boolean(t.unlocked_at),
            unlockedAt: t.unlocked_at || null,
        }));

        const unlockedTiers = tiers.filter((t) => t.unlocked);
        const highestUnlocked = unlockedTiers[unlockedTiers.length - 1] || null;
        const nextLockedTier = tiers.find((t) => !t.unlocked) || null;

        // El badge activo a mostrar es el mayor tier desbloqueado, o Tier 1 si aún no desbloquea ninguno
        const displayTier = highestUnlocked || tiers[0];
        // El objetivo actual es el próximo tier bloqueado, o el tier máximo si ya completó todos
        const targetTier = nextLockedTier || tiers[tiers.length - 1];

        const groupedItem = {
            groupKey,
            activeSlug: displayTier.slug,
            category: tierRows[0].category,
            name: displayTier.name,
            description: targetTier.description,
            automatic: tierRows[0].automatic,
            unlocked: Boolean(highestUnlocked),
            unlockedAt: highestUnlocked?.unlockedAt || null,
            currentTier: highestUnlocked ? highestUnlocked.tier : 0,
            totalTiers,
            isMaxTier: Boolean(highestUnlocked && !nextLockedTier),
            nextTier: nextLockedTier
                ? {
                    slug: nextLockedTier.slug,
                    tier: nextLockedTier.tier,
                    name: nextLockedTier.name,
                    description: nextLockedTier.description,
                    threshold: nextLockedTier.threshold,
                }
                : null,
            tiers,
            progress: {
                current: Math.min(raw, targetTier.threshold),
                raw,
                target: targetTier.threshold,
                percent: Math.min(
                    100,
                    Math.round((raw / Math.max(targetTier.threshold, 1)) * 100)
                ),
            },
            evidence: evidenceMap[groupKey] || [],
        };

        if (isActiveGroup) {
            activeBadges.push(groupedItem);
            if (groupedItem.unlocked) {
                unlockedGroupMap.set(groupKey, groupedItem);
            }
        } else {
            upcomingBadges.push(groupedItem);
        }
    }

    // Resolver los hasta 3 destacados usando group_key -> activeSlug (siempre el mayor tier alcanzado)
    const validFeaturedKeys = (user.featured_badges || [])
        .filter((gk) => unlockedGroupMap.has(gk))
        .slice(0, 3);

    const selectedGroups =
        validFeaturedKeys.length > 0
            ? validFeaturedKeys.map((gk) => unlockedGroupMap.get(gk))
            : activeBadges.filter((b) => b.unlocked).slice(0, 3);

    const displayedBadges = selectedGroups.map((g) => ({
        groupKey: g.groupKey,
        slug: g.activeSlug,
        tier: g.currentTier,
        name: g.name,
    }));

    return {
        displayedBadges,
        featuredGroupKeys: selectedGroups.map((g) => g.groupKey),
        badges: activeBadges,
        upcomingBadges,
    };
}

async function setFeaturedBadges(userId, groupKeys = []) {
    await evaluateUserBadges(userId, ['all']);

    const unlockedRes = await pool.query(
        `SELECT DISTINCT d.group_key
     FROM user_badges ub
     JOIN badge_definitions d ON d.slug = ub.badge_slug
     WHERE ub.user_id = $1 AND d.is_active = true`,
        [userId]
    );
    const unlockedGroups = new Set(unlockedRes.rows.map((r) => r.group_key));

    const cleanKeys = [...new Set(groupKeys)]
        .filter((gk) => unlockedGroups.has(gk))
        .slice(0, 3);

    await pool.query(
        `UPDATE users SET featured_badges = $2 WHERE id = $1`,
        [userId, cleanKeys]
    );

    return cleanKeys;
}

module.exports = {
    evaluateUserBadges,
    getProfileBadges,
    setFeaturedBadges,
};