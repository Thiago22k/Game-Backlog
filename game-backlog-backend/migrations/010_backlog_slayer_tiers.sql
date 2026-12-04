-- =============================================================================
-- 010 — Activate Backlog Slayer (3 Progressive Tiers)
-- Uso: psql -U postgres -d game_backlog -f migrations/010_backlog_slayer_tiers.sql
-- =============================================================================

BEGIN;

-- 1. Insertar los 3 tiers activos de Backlog Slayer
INSERT INTO badge_definitions (slug, group_key, tier, category, metric_key, name, description, threshold, automatic, is_active, sort_order)
VALUES
    ('backlog_slayer_1', 'backlog_slayer', 1, 'library', 'backlog_slayer', 'Backlog Slayer I',   'Complete 5 games previously in your backlog with at least 2 hours of playtime each.',  5,  true, true, 34),
    ('backlog_slayer_2', 'backlog_slayer', 2, 'library', 'backlog_slayer', 'Backlog Slayer II',  'Complete 15 games previously in your backlog with at least 2 hours of playtime each.', 15, true, true, 35),
    ('backlog_slayer_3', 'backlog_slayer', 3, 'library', 'backlog_slayer', 'Backlog Slayer III', 'Complete 35 games previously in your backlog with at least 2 hours of playtime each.', 35, true, true, 36)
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

-- 2. Migrar posibles registros previos si existieran
UPDATE user_badges
SET badge_slug = 'backlog_slayer_1'
WHERE badge_slug = 'backlog_slayer';

-- 3. Eliminar la definición antigua de fase 2 sin sufijo de tier
DELETE FROM badge_definitions
WHERE slug = 'backlog_slayer';

COMMIT;