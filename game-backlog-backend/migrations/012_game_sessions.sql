BEGIN;

CREATE TABLE IF NOT EXISTS game_sessions (
    id               SERIAL PRIMARY KEY,
    user_id          INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    igdb_game_id     INT NOT NULL,
    duration_minutes INT NOT NULL DEFAULT 0 CHECK (duration_minutes >= 0),
    source           VARCHAR(20) NOT NULL DEFAULT 'desktop',
    started_at       TIMESTAMPTZ NOT NULL,
    ended_at         TIMESTAMPTZ NOT NULL,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_game_sessions_user_started
    ON game_sessions (user_id, started_at DESC);

CREATE INDEX IF NOT EXISTS idx_game_sessions_user_game
    ON game_sessions (user_id, igdb_game_id);

COMMIT;