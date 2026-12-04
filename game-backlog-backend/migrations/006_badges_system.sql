-- =============================================================================
-- 006 — Badges System & Desktop Session History
-- Añade historial de sesiones (para métricas verificadas de Tauri), bandera
-- was_backlogged en user_games, catálogo badge_definitions y user_badges.
--
-- Uso:  psql -U postgres -d game_backlog -f migrations/006_badges_system.sql
-- =============================================================================

BEGIN;

-- 1. Bandera histórica en user_games para Backlog Slayer
ALTER TABLE user_games
    ADD COLUMN IF NOT EXISTS was_backlogged BOOLEAN NOT NULL DEFAULT false;

UPDATE user_games
SET was_backlogged = true
WHERE status = 'backlog' AND was_backlogged = false;

-- 2. Historial de sesiones verificadas (registradas por Stackd Desktop / Tauri)
CREATE TABLE IF NOT EXISTS game_sessions (
    id                SERIAL PRIMARY KEY,
    user_id           INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    igdb_game_id      INT NOT NULL,
    duration_minutes  INT NOT NULL CHECK (duration_minutes > 0),
    source            VARCHAR(20) NOT NULL DEFAULT 'desktop', -- 'desktop' | 'manual'
    started_at        TIMESTAMPTZ,
    ended_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_game_sessions_user_id ON game_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_game_sessions_user_source ON game_sessions(user_id, source, duration_minutes);

-- 3. Catálogo de definiciones de badges
CREATE TABLE IF NOT EXISTS badge_definitions (
    slug         VARCHAR(64) PRIMARY KEY,
    category     VARCHAR(32) NOT NULL,        -- 'library' | 'playtime' | 'desktop' | 'community' | 'special'
    group_key    VARCHAR(64) NOT NULL,        -- Agrupa tiers del mismo badge
    tier         SMALLINT NOT NULL DEFAULT 1, -- 1: Bronze, 2: Silver, 3: Gold, 4: Platinum
    name         VARCHAR(80) NOT NULL,
    description  TEXT NOT NULL,
    icon_name    VARCHAR(48) NOT NULL,
    threshold    INT NOT NULL DEFAULT 1,
    sort_order   INT NOT NULL DEFAULT 0
);

-- 4. Badges desbloqueados por usuario
CREATE TABLE IF NOT EXISTS user_badges (
    id           SERIAL PRIMARY KEY,
    user_id      INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    badge_slug   VARCHAR(64) NOT NULL REFERENCES badge_definitions(slug) ON DELETE CASCADE,
    unlocked_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_featured  BOOLEAN NOT NULL DEFAULT false,
    seen_at      TIMESTAMPTZ,
    UNIQUE (user_id, badge_slug)
);

CREATE INDEX IF NOT EXISTS idx_user_badges_user_id ON user_badges(user_id);
CREATE INDEX IF NOT EXISTS idx_user_badges_featured
    ON user_badges(user_id, is_featured)
    WHERE is_featured = true;

-- 5. Catálogo inicial (con filtros anti-farm)
INSERT INTO badge_definitions (slug, category, group_key, tier, name, description, icon_name, threshold, sort_order)
VALUES
    -- Completionist (completed + >= 120 min playtime)
    ('completionist_1', 'library', 'completionist', 1, 'Completionist I', 'Complete 3 games with at least 2 hours of verified playtime each.', 'Trophy', 3, 10),
    ('completionist_2', 'library', 'completionist', 2, 'Completionist II', 'Complete 10 games with at least 2 hours of verified playtime each.', 'Trophy', 10, 11),
    ('completionist_3', 'library', 'completionist', 3, 'Completionist III', 'Complete 25 games with at least 2 hours of verified playtime each.', 'Trophy', 25, 12),
    ('completionist_4', 'library', 'completionist', 4, 'Grand Completionist', 'Complete 50 games with at least 2 hours of verified playtime each.', 'Crown', 50, 13),

    -- Backlog Slayer (was_backlogged + completed + >= 120 min playtime)
    ('backlog_slayer_1', 'library', 'backlog_slayer', 1, 'Backlog Slayer I', 'Finish 3 games from your backlog with at least 2 hours played.', 'Swords', 3, 20),
    ('backlog_slayer_2', 'library', 'backlog_slayer', 2, 'Backlog Slayer II', 'Finish 10 games from your backlog with at least 2 hours played.', 'Swords', 10, 21),
    ('backlog_slayer_3', 'library', 'backlog_slayer', 3, 'Backlog Slayer III', 'Finish 25 games from your backlog with at least 2 hours played.', 'Swords', 25, 22),

    -- Dedicated (total playtime en minutos)
    ('dedicated_1', 'playtime', 'dedicated', 1, 'Dedicated I', 'Log 50 hours of verified playtime across your library.', 'Clock', 3000, 30),
    ('dedicated_2', 'playtime', 'dedicated', 2, 'Dedicated II', 'Log 250 hours of verified playtime across your library.', 'Clock', 15000, 31),
    ('dedicated_3', 'playtime', 'dedicated', 3, 'Dedicated III', 'Log 1,000 hours of verified playtime across your library.', 'Flame', 60000, 32),
    ('dedicated_4', 'playtime', 'dedicated', 4, 'Timeless', 'Log 2,500 hours of verified playtime across your library.', 'Flame', 150000, 33),

    -- Century Club (juegos con >= 6000 min / 100h)
    ('century_club_1', 'playtime', 'century_club', 1, 'Century Club I', 'Reach 100+ hours of playtime in 1 game.', 'Gem', 1, 40),
    ('century_club_2', 'playtime', 'century_club', 2, 'Century Club II', 'Reach 100+ hours of playtime in 3 games.', 'Gem', 3, 41),
    ('century_club_3', 'playtime', 'century_club', 3, 'Century Club III', 'Reach 100+ hours of playtime in 5 games.', 'Gem', 5, 42),

    -- Desktop / Sesiones Tauri (game_sessions con source = 'desktop')
    ('desktop_pioneer', 'desktop', 'desktop_pioneer', 2, 'Desktop Pioneer', 'Record 3 valid gaming sessions (15+ min) with Stackd Desktop.', 'MonitorPlay', 3, 50),
    ('marathoner_1', 'desktop', 'marathoner', 1, 'Marathoner I', 'Complete a single continuous session of 4+ hours on Stackd Desktop.', 'Zap', 240, 55),
    ('marathoner_2', 'desktop', 'marathoner', 2, 'Marathoner II', 'Complete a single continuous session of 8+ hours on Stackd Desktop.', 'Zap', 480, 56),

    -- Critic (reseñas >= 120 chars + >= 2 interacciones externas)
    ('critic_1', 'community', 'critic', 1, 'Critic I', 'Write 3 reviews (120+ chars) with at least 2 community interactions each.', 'Feather', 3, 60),
    ('critic_2', 'community', 'critic', 2, 'Critic II', 'Write 10 reviews (120+ chars) with at least 2 community interactions each.', 'Feather', 10, 61),
    ('critic_3', 'community', 'critic', 3, 'Critic III', 'Write 25 reviews (120+ chars) with at least 2 community interactions each.', 'Feather', 25, 62),

    -- Tastemaker (likes externos totales en reseñas)
    ('tastemaker_1', 'community', 'tastemaker', 1, 'Tastemaker I', 'Receive 15 likes from other players on your reviews.', 'Heart', 15, 70),
    ('tastemaker_2', 'community', 'tastemaker', 2, 'Tastemaker II', 'Receive 50 likes from other players on your reviews.', 'Heart', 50, 71),
    ('tastemaker_3', 'community', 'tastemaker', 3, 'Tastemaker III', 'Receive 150 likes from other players on your reviews.', 'Heart', 150, 72),

    -- Curator (colecciones públicas con >= 5 juegos y >= 2 likes externos)
    ('curator_1', 'community', 'curator', 1, 'Curator I', 'Curate 1 public collection (5+ games) liked by at least 2 other users.', 'Layers', 1, 80),
    ('curator_2', 'community', 'curator', 2, 'Curator II', 'Curate 3 public collections (5+ games) liked by at least 2 other users.', 'Layers', 3, 81),
    ('curator_3', 'community', 'curator', 3, 'Curator III', 'Curate 8 public collections (5+ games) liked by at least 2 other users.', 'Layers', 8, 82),

    -- Especiales
    ('steam_linked', 'special', 'steam_linked', 2, 'Steam Connected', 'Link your Steam account and sync your library.', 'Link2', 1, 90),
    ('early_adopter', 'special', 'early_adopter', 4, 'Early Adopter', 'Joined Stackd during its founding era.', 'Sparkles', 1, 95)
ON CONFLICT (slug) DO UPDATE SET
    category    = EXCLUDED.category,
    group_key   = EXCLUDED.group_key,
    tier        = EXCLUDED.tier,
    name        = EXCLUDED.name,
    description = EXCLUDED.description,
    icon_name   = EXCLUDED.icon_name,
    threshold   = EXCLUDED.threshold,
    sort_order  = EXCLUDED.sort_order;

COMMIT;