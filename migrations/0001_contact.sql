CREATE TABLE IF NOT EXISTS shipsite_contact_messages(id TEXT PRIMARY KEY,path TEXT,payload TEXT,created_at TEXT);
CREATE TABLE IF NOT EXISTS contact_limits(id TEXT PRIMARY KEY,visitor TEXT,stamp INTEGER);
CREATE INDEX IF NOT EXISTS visitor_time ON contact_limits(visitor,stamp);
