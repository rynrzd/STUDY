-- Isolated recipe fixture, NOT a production migration. Do not execute on production.
-- The dedicated role has no direct access to study or study_prive.
CREATE SCHEMA study_plugin;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='avecstudy_chatgpt') THEN
    CREATE ROLE avecstudy_chatgpt NOLOGIN NOINHERIT NOBYPASSRLS;
  END IF;
END $$;
REVOKE ALL ON SCHEMA study_plugin FROM PUBLIC;
CREATE TABLE study_plugin.oauth_codes (
  hash text PRIMARY KEY CHECK (hash ~ '^[0-9a-f]{64}$'),
  consent_hash text NOT NULL UNIQUE CHECK (consent_hash ~ '^[0-9a-f]{64}$'),
  session_hash text NOT NULL CHECK (session_hash ~ '^[0-9a-f]{64}$'),
  challenge text NOT NULL CHECK (challenge ~ '^[A-Za-z0-9_-]{43}$'),
  scopes text[] NOT NULL CHECK (cardinality(scopes) BETWEEN 1 AND 2 AND scopes <@ ARRAY['revision:read','revision:write']::text[]),
  expires_at timestamptz NOT NULL,
  client_id text NOT NULL,
  resource text NOT NULL,
  redirect_uri text NOT NULL,
  consumed_at timestamptz
);
CREATE TABLE study_plugin.oauth_tokens (
  hash text PRIMARY KEY CHECK (hash ~ '^[0-9a-f]{64}$'),
  session_hash text NOT NULL CHECK (session_hash ~ '^[0-9a-f]{64}$'),
  scopes text[] NOT NULL CHECK (cardinality(scopes) BETWEEN 1 AND 2 AND scopes <@ ARRAY['revision:read','revision:write']::text[]),
  expires_at timestamptz NOT NULL,
  client_id text NOT NULL,
  resource text NOT NULL
);
CREATE INDEX ON study_plugin.oauth_codes(expires_at);
CREATE INDEX ON study_plugin.oauth_codes(session_hash);
CREATE INDEX ON study_plugin.oauth_tokens(expires_at);
CREATE INDEX ON study_plugin.oauth_tokens(session_hash);
ALTER TABLE study_plugin.oauth_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_plugin.oauth_tokens ENABLE ROW LEVEL SECURITY;
CREATE POLICY oauth_codes_server ON study_plugin.oauth_codes TO avecstudy_chatgpt USING (true) WITH CHECK (true);
CREATE POLICY oauth_tokens_server ON study_plugin.oauth_tokens TO avecstudy_chatgpt USING (true) WITH CHECK (true);
REVOKE ALL ON ALL TABLES IN SCHEMA study_plugin FROM PUBLIC;
GRANT USAGE ON SCHEMA study_plugin TO avecstudy_chatgpt;
GRANT SELECT, INSERT, UPDATE, DELETE ON study_plugin.oauth_codes TO avecstudy_chatgpt;
GRANT SELECT, INSERT, DELETE ON study_plugin.oauth_tokens TO avecstudy_chatgpt;

CREATE TABLE study_plugin.editorial_tentatives (
 profile_id uuid NOT NULL, client_id uuid NOT NULL,
 chapitre_id text NOT NULL CHECK (char_length(chapitre_id) BETWEEN 1 AND 180),
 exercice_id text NOT NULL CHECK (char_length(exercice_id) BETWEEN 1 AND 180),
 resultat text NOT NULL CHECK (resultat IN ('correct','incorrect','non_evaluable')),
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(profile_id,client_id)
);
CREATE INDEX ON study_plugin.editorial_tentatives(profile_id,created_at DESC);
ALTER TABLE study_plugin.editorial_tentatives ENABLE ROW LEVEL SECURITY;
CREATE POLICY editorial_server ON study_plugin.editorial_tentatives TO avecstudy_chatgpt USING (true) WITH CHECK (true);
REVOKE ALL ON study_plugin.editorial_tentatives FROM PUBLIC;
GRANT SELECT, INSERT, DELETE ON study_plugin.editorial_tentatives TO avecstudy_chatgpt;
