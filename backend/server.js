import 'dotenv/config'
import app from './index.js'
import { pool } from './db/mysql.js'

const PORT = process.env.PORT || 3000

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET não definido no .env')
  process.exit(1)
}

app.listen(PORT, async () => {
  console.log(`API rodando em http://localhost:${PORT}`)
  try {
    await pool.query('SELECT 1')
    console.log(process.env.DB_CLIENT === 'sqlite' ? 'Banco de teste SQLite pronto' : 'Conectado ao MySQL')
  } catch (err) {
    console.error('Falha ao conectar no banco:', err.message)
  }
})
