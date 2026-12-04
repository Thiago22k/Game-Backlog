BEGIN;

-- 1. Selección de hasta 3 badges visibles en el perfil (en el orden elegido por el usuario)
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS featured_badges VARCHAR(32)[] NOT NULL DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS is_supporter BOOLEAN NOT NULL DEFAULT false;

-- 2. Badges desbloqueados por cada usuario
CREATE TABLE IF NOT EXISTS user_badges (
    id           SERIAL PRIMARY KEY,
    user_id      INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    badge_slug   VARCHAR(32) NOT NULL, -- 'supporter' | 'founder' | 'completionist' | 'critic' | 'curator' | '1_year'
    unlocked_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, badge_slug)
);

CREATE INDEX IF NOT EXISTS idx_user_badges_user_id ON user_badges(user_id);

COMMIT;