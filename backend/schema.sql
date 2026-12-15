-- Agenda de Eventos - script de criação do banco
-- Uso: mysql -u USUARIO -p < backend/schema.sql
SET NAMES utf8mb4;


CREATE DATABASE IF NOT EXISTS agenda_eventos
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE agenda_eventos;

DROP TABLE IF EXISTS eventos;
DROP TABLE IF EXISTS categorias;
DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Entidade secundária
CREATE TABLE categorias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL UNIQUE,
  descricao VARCHAR(255) NULL
);

-- Entidade principal
CREATE TABLE eventos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(120) NOT NULL,                       -- texto
  descricao TEXT NULL,                                -- texto
  data_evento DATE NOT NULL,                          -- data
  preco DECIMAL(10,2) NOT NULL DEFAULT 0,             -- número
  capacidade INT NOT NULL,                            -- número
  inscricoes_abertas BOOLEAN NOT NULL DEFAULT TRUE,   -- booleano
  cep CHAR(8) NULL,                                   -- preenchido via ViaCEP
  cidade VARCHAR(100) NULL,
  uf CHAR(2) NULL,
  categoria_id INT NOT NULL,                          -- chave estrangeira
  CONSTRAINT fk_eventos_categoria
    FOREIGN KEY (categoria_id) REFERENCES categorias(id)
    ON UPDATE CASCADE ON DELETE RESTRICT
);

-- Usuário de teste: admin@eventos.com / 123456 (senha gravada como hash bcrypt)
INSERT INTO usuarios (nome, email, senha_hash) VALUES
  ('Administrador', 'admin@eventos.com', '$2a$10$e0kFduySWP7js7/LAYMJUuJcByV/nmsTJOe6VPeYKTZjfNwn3glqC');

INSERT INTO categorias (nome, descricao) VALUES
  ('Tecnologia', 'Palestras, workshops e hackathons'),
  ('Música', 'Shows e festivais'),
  ('Esporte', 'Corridas, campeonatos e torneios');

INSERT INTO eventos (titulo, descricao, data_evento, preco, capacidade, inscricoes_abertas, cep, cidade, uf, categoria_id) VALUES
  ('Semana de Computação', 'Palestras e minicursos para a comunidade acadêmica', '2027-03-15', 0, 200, TRUE, '78550000', 'Sinop', 'MT', 1),
  ('Workshop de Vue.js', 'Introdução ao Vue 3 com Vuetify e Pinia', '2027-04-10', 49.90, 40, TRUE, '78550000', 'Sinop', 'MT', 1),
  ('Festival de Inverno', 'Bandas regionais e praça de alimentação', '2027-07-20', 80.00, 1500, FALSE, '78005000', 'Cuiabá', 'MT', 2),
  ('Corrida 10K', 'Corrida de rua com kit atleta', '2027-05-02', 120.00, 500, TRUE, '78550000', 'Sinop', 'MT', 3);
