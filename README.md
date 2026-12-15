# Agenda de Eventos

FACET-SNP-310 – Trabalho Final (2026.2)

## Integrantes

- Anna Carolina Nicacio Neves
- João Antônio Bittencourt Montagner
- Guilherme Viana Priori

## Tema, entidades e funcionalidades

Sistema para organizar uma agenda de eventos, como palestras, shows, e corridas.

**Entidades** (relação 1:N — cada evento pertence a uma categoria):

| Tabela | Campos |
|---|---|
| `categorias` (secundária) | `id`, `nome`, `descricao` |
| `eventos` (principal) | `id`, `titulo` (texto), `descricao` (texto), `data_evento` (data), `preco` (número), `capacidade` (número), `inscricoes_abertas` (booleano), `cep`, `cidade`, `uf`, `categoria_id` (FK) |

**Funcionalidades**

- Login com JWT, cadastro de usuário e logout
- CRUD completo de eventos e categorias consumindo a API
- Busca de eventos por título, categoria e situação das inscrições (filtros combináveis na API)
- Validação com mensagens em português no front-end e no back-end
- Consulta ao **ViaCEP** (API pública) para preencher cidade e UF do evento
- Interface responsiva com Vuetify (barra superior, menu lateral, tabelas e diálogos)

**Tecnologias**

- Front-end: Vue 3 + Vite, Vue Router, Pinia, Vuetify 3, Axios
- Back-end: Node.js + Express 5, MySQL (`mysql2/promise`), `jsonwebtoken`, `bcryptjs`

## Autenticação

**Opção A – JWT próprio.**

- `POST /login` confere e-mail e senha na tabela `usuarios`; a senha é gravada com hash bcrypt.
- O token é assinado com `JWT_SECRET` do `.env` e expira conforme `JWT_EXPIRES_IN` (padrão `1h`).
- O middleware `verifyToken` (`auth/jwt.js`) é aplicado a todas as rotas de `/eventos` e `/categorias`. Token ausente, mal formado, inválido ou expirado recebe **401**.
- No front, o token fica no `localStorage` (sessão mantida após F5) e é enviado como `Authorization: Bearer <token>`. Qualquer 401/403 encerra a sessão e volta ao login.

**Usuário de teste** (criado pelo `schema.sql`):

- E-mail: `admin@eventos.com`
- Senha: `123456`

Outros usuários podem ser criados pela tela de login (“Criar uma conta”), pela rota `POST /registro` ou pelo script:

```bash
cd backend
npm run criar-usuario -- "Fulano" fulano@email.com senha123
```

## Como executar

Pré-requisitos: Node.js 18+ e MySQL 8.

1. Banco: `mysql -u USUARIO -p < backend/schema.sql`
2. Back-end: `cd backend && cp .env.example .env && npm install && npm run dev`
   (no `.env`, ajuste `DB_USER`, `DB_PASS` e `JWT_SECRET`)
3. Front-end: `cd frontend && cp .env.example .env && npm install && npm run dev`

Acesse http://localhost:5173 e entre com o usuário de teste. A API roda em http://localhost:3000.

### No Windows (PowerShell)

O PowerShell não aceita o redirecionamento `<`. Use:

```powershell
# 1. Banco (ou abra backend/schema.sql no MySQL Workbench e execute com o raio)
cd backend
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p -e "source schema.sql"

# 2. Back-end (terminal 1)
copy .env.example .env    # edite DB_PASS e JWT_SECRET
npm install
npm run dev               # deve mostrar: Server is running on port 3000

# 3. Front-end (terminal 2)
cd ..\frontend
copy .env.example .env
npm install
npm run dev               # abre em http://localhost:5173
```

Teste rápido da API: http://localhost:3000/eventos deve responder `{"error":"Token não informado"}` (401).

## Rotas da API

| Método | Caminho | Filtros / corpo | Token |
|---|---|---|---|
| POST | `/login` | `{ email, senha }` | Não |
| POST | `/registro` | `{ nome, email, senha }` | Não |
| GET | `/eventos` | `?titulo=`, `?categoriaId=`, `?inscricoesAbertas=true\|false`, `?dataInicio=AAAA-MM-DD`, `?dataFim=AAAA-MM-DD` (combináveis) | Sim |
| GET | `/eventos/:id` | — | Sim |
| POST | `/eventos` | `{ titulo, descricao, data_evento, preco, capacidade, inscricoes_abertas, cep, cidade, uf, categoria_id }` | Sim |
| PUT | `/eventos/:id` | mesmo corpo do POST | Sim |
| DELETE | `/eventos/:id` | — | Sim |
| GET | `/categorias` | `?nome=` | Sim |
| GET | `/categorias/:id` | — | Sim |
| POST | `/categorias` | `{ nome, descricao }` | Sim |
| PUT | `/categorias/:id` | `{ nome, descricao }` | Sim |
| DELETE | `/categorias/:id` | — (409 se houver eventos na categoria) | Sim |

Exemplo: `GET /eventos?titulo=work&categoriaId=1`

**Status usados:** 200, 201, 400 (dados inválidos), 401 (sem token / token inválido), 404 (não encontrado), 409 (duplicado ou categoria em uso), 500.
