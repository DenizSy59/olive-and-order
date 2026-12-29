-- An account the administrator has turned off. It keeps its history but cannot log in.
ALTER TABLE users ADD COLUMN active BOOLEAN NOT NULL DEFAULT TRUE;
