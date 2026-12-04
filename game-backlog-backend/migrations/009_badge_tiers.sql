-- =============================================================================
-- 009 — Progressive Badge Tiers (3 Tiers for Completionist, Critic, Curator, 1 Year)
-- Uso: psql -U postgres -d game_backlog -f migrations/009_badge_tiers.sql
-- =============================================================================

BEGIN;

-- 1. Añadir agrupación por familia y nivel de tier
ALTER TABLE badge_definitions
    ADD COLUMN IF NOT EXISTS group_key VARCHAR(64),
    ADD COLUMN IF NOT EXISTS tier      INT NOT NULL DEFAULT 1;

UPDATE badge_definitions
SET group_key = slug
WHERE group_key IS NULL;

ALTER TABLE badge_definitions
    ALTER COLUMN group_key SET NOT NULL;

CREATE INDEX IF NOT EXISTS idx_badge_definitions_group ON badge_definitions(group_key, tier);

-- 2. Insertar primero los slugs Tier 1 nuevos para poder migrar referencias sin romper FK
INSERT INTO badge_definitions (slug, group_key, tier, category, metric_key, name, description, threshold, automatic, is_active, sort_order)
VALUES
    ('completionist_1', 'completionist', 1, 'library',   'completionist', 'Completionist I',   'Complete 10 games with at least 2 hours of verified playtime each.',        10,   true, true, 31),
    ('completionist_2', 'completionist', 2, 'library',   'completionist', 'Completionist II',  'Complete 30 games with at least 2 hours of verified playtime each.',        30,   true, true, 32),
    ('completionist_3', 'completionist', 3, 'library',   'completionist', 'Completionist III', 'Complete 75 games with at least 2 hours of verified playtime each.',        75,   true, true, 33),

    ('critic_1',        'critic',        1, 'community', 'critic',        'Critic I',        'Write 5 reviews (120+ chars) with at least 2 community interactions each.', 5,    true, true, 41),
    ('critic_2',        'critic',        2, 'community', 'critic',        'Critic II',       'Write 15 reviews (120+ chars) with at least 2 community interactions each.',15,   true, true, 42),
    ('critic_3',        'critic',        3, 'community', 'critic',        'Critic III',      'Write 35 reviews (120+ chars) with at least 2 community interactions each.',35,   true, true, 43),

    ('curator_1',       'curator',       1, 'community', 'curator',       'Curator I',       'Curate 2 public collections (5+ games) liked by at least 2 other players.', 2,    true, true, 51),
    ('curator_2',       'curator',       2, 'community', 'curator',       'Curator II',      'Curate 5 public collections (5+ games) liked by at least 2 other players.', 5,    true, true, 52),
    ('curator_3',       'curator',       3, 'community', 'curator',       'Curator III',     'Curate 12 public collections (5+ games) liked by at least 2 other players.',12,   true, true, 53),

    ('1_year_1',        '1_year',        1, 'special',   '1_year',        '1 Year',          'Member of Stackd for at least 1 full year.',                                365,  true, true, 61),
    ('1_year_2',        '1_year',        2, 'special',   '1_year',        '2 Years',         'Member of Stackd for at least 2 full years.',                               730,  true, true, 62),
    ('1_year_3',        '1_year',        3, 'special',   '1_year',        '3 Years',         'Member of Stackd for at least 3 full years.',                               1095, true, true, 63)
ON CONFLICT (slug) DO UPDATE SET
    group_key   = EXCLUDED.group_key,
    tier        = EXCLUDED.tier,
    category    = EXCLUDED.category,
    metric_key  = EXCLUDED.metric_key,
    name        = EXCLUDED.name,
    description = EXCLUDED.description,
    threshold   = EXCLUDED.threshold,
    automatic   = EXCLUDED.automatic,
    is_active   = EXCLUDED.is_active,
    sort_order  = EXCLUDED.sort_order;

-- 3. Migrar user_badges existentes de slugs sin sufijo hacia *_1
UPDATE user_badges SET badge_slug = 'completionist_1' WHERE badge_slug = 'completionist';
UPDATE user_badges SET badge_slug = 'critic_1'        WHERE badge_slug = 'critic';
UPDATE user_badges SET badge_slug = 'curator_1'       WHERE badge_slug = 'curator';
UPDATE user_badges SET badge_slug = '1_year_1'        WHERE badge_slug = '1_year';

-- 4. Normalizar featured_badges en users a group_key (ej. 'completionist', 'supporter', 'founder')
UPDATE users
SET featured_badges = ARRAY(
    SELECT DISTINCT
        CASE elem
            WHEN 'completionist_1' THEN 'completionist'
            WHEN 'critic_1'        THEN 'critic'
            WHEN 'curator_1'       THEN 'curator'
            WHEN '1_year_1'        THEN '1_year'
            ELSE elem
        END
    FROM unnest(featured_badges) AS elem
);

-- 5. Eliminar las definiciones antiguas sin sufijo de tier
DELETE FROM badge_definitions
WHERE slug IN ('completionist', 'critic', 'curator', '1_year');

-- 6. Asegurar group_key y tier en los badges de 1 nivel y Fase 2
UPDATE badge_definitions
SET group_key = slug, tier = 1
WHERE slug IN (
    'supporter', 'founder', 'backlog_slayer', 'dedicated',
    'century_club', 'desktop_pioneer', 'marathoner', 'tastemaker', 'steam_linked'
);

COMMIT;