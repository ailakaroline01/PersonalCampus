CREATE TABLE usuarios (
  id          SERIAL PRIMARY KEY,
  nome        VARCHAR(100) NOT NULL,
  curso       VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  senha_hash  VARCHAR(255) NOT NULL,
  criado_em   TIMESTAMP DEFAULT NOW()
);

CREATE TABLE disciplinas (
  id          SERIAL PRIMARY KEY,
  usuario_id  INT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  nome        VARCHAR(100) NOT NULL,
  professor   VARCHAR(100),
  cor         VARCHAR(10) NOT NULL DEFAULT '#38c0caff'
);

CREATE TABLE horarios (
  id            SERIAL PRIMARY KEY,
  disciplina_id INT NOT NULL REFERENCES disciplinas(id) ON DELETE CASCADE,
  dia_semana    SMALLINT NOT NULL CHECK (dia_semana BETWEEN 0 AND 6),
  hora_inicio   TIME NOT NULL,
  hora_fim      TIME NOT NULL,
  sala          VARCHAR(50)
);

CREATE TABLE eventos (
  id            SERIAL PRIMARY KEY,
  usuario_id    INT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  disciplina_id INT REFERENCES disciplinas(id) ON DELETE SET NULL,
  titulo        VARCHAR(150) NOT NULL,
  descricao     TEXT,
  categoria     VARCHAR(30) NOT NULL,
  data          DATE NOT NULL,
  hora          TIME,
  concluido     BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS notas (
  id SERIAL PRIMARY KEY,
  usuario_id INT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  disciplina_id INT REFERENCES disciplinas(id) ON DELETE SET NULL,
  titulo VARCHAR(150) NOT NULL,
  conteudo TEXT NOT NULL DEFAULT '',
  cor VARCHAR(10) NOT NULL DEFAULT '#d9d9d9',
  criado_em TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notas_usuario ON notas (usuario_id);