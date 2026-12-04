-- =============================================================================
-- 008 — Align Badges System (6 Active Designed Badges + 7 Future Badges)
-- Reconcilia badge_definitions sobre migraciones previas (006 / 007) y deja
-- listo el catálogo activo con soporte para evidencia y selección de hasta 3.
--
-- Uso:  psql -U postgres -d game_backlog -f migrations/008_badges_align.sql
-- =============================================================================

BEGIN;

-- 1. Asegurar bandera histórica en user_games para Backlog Slayer
ALTER TABLE user_games
    ADD COLUMN IF NOT EXISTS was_backlogged BOOLEAN NOT NULL DEFAULT false;

UPDATE user_games
SET was_backlogged = true
WHERE status = 'backlog' AND was_backlogged = false;

-- 2. Asegurar tabla de sesiones verificadas desde Stackd Desktop (Tauri)
CREATE TABLE IF NOT EXISTS game_sessions (
    id                SERIAL PRIMARY KEY,
    user_id           INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    igdb_game_id      INT NOT NULL,
    duration_minutes  INT NOT NULL CHECK (duration_minutes > 0),
    source            VARCHAR(20) NOT NULL DEFAULT 'desktop',
    started_at        TIMESTAMPTZ,
    ended_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_game_sessions_user_id ON game_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_game_sessions_user_source ON game_sessions(user_id, source, duration_minutes);

-- 3. Asegurar columnas en users para los 3 badges destacados y Supporter
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS featured_badges VARCHAR(64)[] NOT NULL DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS is_supporter BOOLEAN NOT NULL DEFAULT false;

-- 4. Reconciliar badge_definitions (por si ya existía con columnas de la 006)
CREATE TABLE IF NOT EXISTS badge_definitions (
    slug         VARCHAR(64) PRIMARY KEY,
    category     VARCHAR(32) NOT NULL,
    metric_key   VARCHAR(64) NOT NULL,
    name         VARCHAR(80) NOT NULL,
    description  TEXT NOT NULL,
    threshold    INT NOT NULL DEFAULT 1,
    automatic    BOOLEAN NOT NULL DEFAULT true,
    is_active    BOOLEAN NOT NULL DEFAULT false,
    sort_order   INT NOT NULL DEFAULT 0
);

ALTER TABLE badge_definitions
    ADD COLUMN IF NOT EXISTS metric_key VARCHAR(64),
    ADD COLUMN IF NOT EXISTS automatic  BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN IF NOT EXISTS is_active  BOOLEAN NOT NULL DEFAULT false;

-- Si quedaron columnas viejas de la 006 (group_key / icon_name), quitarles NOT NULL para que no bloqueen inserts
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'badge_definitions' AND column_name = 'group_key'
    ) THEN
        ALTER TABLE badge_definitions ALTER COLUMN group_key DROP NOT NULL;
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'badge_definitions' AND column_name = 'icon_name'
    ) THEN
        ALTER TABLE badge_definitions ALTER COLUMN icon_name DROP NOT NULL;
    END IF;
END $$;

-- 5. Asegurar tabla user_badges
CREATE TABLE IF NOT EXISTS user_badges (
    id           SERIAL PRIMARY KEY,
    user_id      INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    badge_slug   VARCHAR(64) NOT NULL REFERENCES badge_definitions(slug) ON DELETE CASCADE,
    unlocked_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, badge_slug)
);

CREATE INDEX IF NOT EXISTS idx_user_badges_user_id ON user_badges(user_id);

-- 6. Limpiar definiciones antiguas de prueba (tiers _1, _2...) que no pertenecen al catálogo final
DELETE FROM badge_definitions
WHERE slug NOT IN (
    'supporter', 'founder', 'completionist', 'critic', 'curator', '1_year',
    'backlog_slayer', 'dedicated', 'century_club', 'desktop_pioneer',
    'marathoner', 'tastemaker', 'steam_linked'
);

-- 7. Insertar / actualizar los 6 badges activos hoy + los 7 listos para Fase 2
INSERT INTO badge_definitions (slug, category, metric_key, name, description, threshold, automatic, is_active, sort_order)
VALUES
    -- ACTIVOS HOY (con componente visual en components/profile/badges)
    ('supporter',      'special',   'supporter',       'Supporter',       'Supported Stackd development and community.',                                           1,     false, true,  10),
    ('founder',        'special',   'founder',         'Founder',         'Joined Stackd during its founding era.',                                                1,     true,  true,  20),
    ('completionist',  'library',   'completionist',   'Completionist',   'Complete 10 games with at least 2 hours of verified playtime each.',                    10,    true,  true,  30),
    ('critic',         'community', 'critic',          'Critic',          'Write 5 reviews (120+ chars) with at least 2 community interactions each.',             5,     true,  true,  40),
    ('curator',        'community', 'curator',         'Curator',         'Curate 2 public collections (5+ games) liked by at least 2 other players.',             2,     true,  true,  50),
    ('1_year',         'special',   '1_year',          '1 Year',          'Member of Stackd for at least 1 full year.',                                            365,   true,  true,  60),

    -- PREPARADOS PARA FASE 2 (se activan con is_active = true al diseñar su píldora)
    ('backlog_slayer', 'library',   'backlog_slayer',  'Backlog Slayer',  'Finish 5 games from your backlog with at least 2 hours of verified playtime.',         5,     true,  false, 70),
    ('dedicated',      'playtime',  'dedicated',       'Dedicated',       'Log 250 hours of verified playtime across your library.',                               15000, true,  false, 80),
    ('century_club',   'playtime',  'century_club',    'Century Club',    'Reach 100+ hours of verified playtime in a single game.',                               1,     true,  false, 90),
    ('desktop_pioneer','desktop',   'desktop_pioneer', 'Desktop Pioneer', 'Record 3 valid gaming sessions (15+ min) with Stackd Desktop.',                         3,     true,  false, 100),
    ('marathoner',     'desktop',   'marathoner',      'Marathoner',      'Complete a single continuous gaming session of 4+ hours on Stackd Desktop.',            240,   true,  false, 110),
    ('tastemaker',     'community', 'tastemaker',      'Tastemaker',      'Receive 25 likes from other players across your reviews.',                              25,    true,  false, 120),
    ('steam_linked',   'special',   'steam_linked',    'Steam Connected', 'Link your Steam account and sync your library.',                                        1,     true,  false, 130)
ON CONFLICT (slug) DO UPDATE SET
    category    = EXCLUDED.category,
    metric_key  = EXCLUDED.metric_key,
    name        = EXCLUDED.name,
    description = EXCLUDED.description,
    threshold   = EXCLUDED.threshold,
    automatic   = EXCLUDED.automatic,
    is_active   = EXCLUDED.is_active,
    sort_order  = EXCLUDED.sort_order;

COMMIT;