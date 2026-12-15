// MODO DE TESTE LOCAL (opcional) — banco SQLite em arquivo, sem instalar MySQL.
// Ativado com DB_CLIENT=sqlite no .env. A entrega/correção usa MySQL (padrão).
// Imita a interface do pool do mysql2 usada pelos controllers: pool.query(sql, params).
import { DatabaseSync } from 'node:sqlite'

const db = new DatabaseSync(process.env.SQLITE_FILE || 'teste.sqlite')
db.exec('PRAGMA foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    senha_hash TEXT NOT NULL,
    criado_em TEXT DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS categorias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL UNIQUE,
    descricao TEXT
  );
  CREATE TABLE IF NOT EXISTS eventos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    descricao TEXT,
    data_evento TEXT NOT NULL,
    preco REAL NOT NULL DEFAULT 0,
    capacidade INTEGER NOT NULL,
    inscricoes_abertas INTEGER NOT NULL DEFAULT 1,
    cep TEXT, cidade TEXT, uf TEXT,
    categoria_id INTEGER NOT NULL REFERENCES categorias(id) ON UPDATE CASCADE ON DELETE RESTRICT
  );
`)

// Dados iniciais (mesmos do schema.sql) na primeira execução
if (db.prepare('SELECT COUNT(*) AS n FROM usuarios').get().n === 0) {
  db.exec(`
    INSERT INTO usuarios (nome, email, senha_hash) VALUES
      ('Administrador', 'admin@eventos.com', '$2a$10$e0kFduySWP7js7/LAYMJUuJcByV/nmsTJOe6VPeYKTZjfNwn3glqC');
    INSERT INTO categorias (nome, descricao) VALUES
      ('Tecnologia', 'Palestras, workshops e hackathons'),
      ('Música', 'Shows e festivais'),
      ('Esporte', 'Corridas, campeonatos e torneios');
    INSERT INTO eventos (titulo, descricao, data_evento, preco, capacidade, inscricoes_abertas, cep, cidade, uf, categoria_id) VALUES
      ('Semana de Computação', 'Palestras e minicursos para a comunidade acadêmica', '2027-03-15', 0, 200, 1, '78550000', 'Sinop', 'MT', 1),
      ('Workshop de Vue.js', 'Introdução ao Vue 3 com Vuetify e Pinia', '2027-04-10', 49.90, 40, 1, '78550000', 'Sinop', 'MT', 1),
      ('Festival de Inverno', 'Bandas regionais e praça de alimentação', '2027-07-20', 80.00, 1500, 0, '78005000', 'Cuiabá', 'MT', 2),
      ('Corrida 10K', 'Corrida de rua com kit atleta', '2027-05-02', 120.00, 500, 1, '78550000', 'Sinop', 'MT', 3);
  `)
}

const converter = (v) => (typeof v === 'boolean' ? (v ? 1 : 0) : v === undefined ? null : v)

export const pool = {
  async query(sql, params = []) {
    const texto = sql.trim()
    try {
      const stmt = db.prepare(texto)
      const valores = params.map(converter)
      if (/^(SELECT|WITH)/i.test(texto)) return [stmt.all(...valores)]
      const r = stmt.run(...valores)
      return [{ insertId: Number(r.lastInsertRowid), affectedRows: Number(r.changes) }]
    } catch (err) {
      // Traduz os erros para os mesmos códigos do MySQL tratados nos controllers
      if (/UNIQUE constraint/i.test(err.message)) err.code = 'ER_DUP_ENTRY'
      if (/FOREIGN KEY constraint/i.test(err.message)) err.code = 'ER_ROW_IS_REFERENCED_2'
      throw err
    }
  },
  async end() {
    db.close()
  }
}

console.log('[MODO TESTE] Usando SQLite local em vez do MySQL')
export default pool
