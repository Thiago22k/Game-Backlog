-- =============================================================================
-- 011 — Activate Desktop Pioneer Badge
-- Uso: psql -U postgres -d game_backlog -f migrations/011_activate_desktop_pioneer.sql
-- =============================================================================

BEGIN;

INSERT INTO badge_definitions (slug, group_key, tier, category, metric_key, name, description, threshold, automatic, is_active, sort_order)
VALUES
    ('desktop_pioneer', 'desktop_pioneer', 1, 'desktop', 'desktop_pioneer', 'Desktop Pioneer', 'Record 3 valid gaming sessions (15+ min) with Stackd Desktop.', 3, true, true, 25)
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

COMMIT;