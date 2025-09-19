-- CREATE TABLE IF NOT EXISTS app_user (
--   id BIGSERIAL PRIMARY KEY,
--   email TEXT NOT NULL UNIQUE,
--   display_name TEXT NOT NULL,
--   password_hash TEXT NOT NULL,
--   created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
-- );


-- CREATE TABLE IF NOT EXISTS favorite (
--   id BIGSERIAL PRIMARY KEY,
--   beach_name TEXT NOT NULL,
--   latitude  DOUBLE PRECISION NOT NULL,
--   longitude DOUBLE PRECISION NOT NULL,
--   user_id BIGINT NOT NULL REFERENCES app_user(id) ON DELETE CASCADE,
--   created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
--   CONSTRAINT uq_favorite_user_coords UNIQUE (user_id, latitude, longitude)
-- );

-- CREATE TABLE IF NOT EXISTS refresh_tokens (
--     id BIGSERIAL PRIMARY KEY,
--     user_id BIGINT NOT NULL,
--     token VARCHAR(512) NOT NULL UNIQUE,
--     expires_at TIMESTAMPTZ NOT NULL,
--     revoked BOOLEAN NOT NULL DEFAULT FALSE,
--     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
-- );

-- CREATE INDEX IF NOT EXISTS idx_fav_user ON favorite (user_id);
-- CREATE INDEX IF NOT EXISTS idx_refresh_user ON refresh_tokens(user_id);
-- CREATE INDEX IF NOT EXISTS idx_refresh_expires ON refresh_tokens(expires_at);

-- SELECT * FROM refresh_tokens;

