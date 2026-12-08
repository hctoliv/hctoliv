CREATE TABLE IF NOT EXISTS docs (col TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, atualizado INTEGER NOT NULL, PRIMARY KEY (col, id));
CREATE INDEX IF NOT EXISTS docs_atual ON docs (atualizado);
CREATE TABLE IF NOT EXISTS fila (id TEXT PRIMARY KEY, agente TEXT NOT NULL, entrada TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pendente', resposta TEXT, criado INTEGER NOT NULL, pego INTEGER, fim INTEGER);
CREATE INDEX IF NOT EXISTS fila_status ON fila (status, criado);
CREATE TABLE IF NOT EXISTS tentativas (ip TEXT NOT NULL, quando INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS tent_ip ON tentativas (ip, quando);
