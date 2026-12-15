import 'dotenv/config'
import mysql from 'mysql2/promise'

let pool

if (process.env.DB_CLIENT === 'sqlite') {
  // Apenas para testar no próprio computador sem MySQL (ver db/sqlite-teste.js)
  pool = (await import('./sqlite-teste.js')).pool
} else {
  // Pool de conexões MySQL configurado pelas variáveis do .env
  pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'agenda_eventos',
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: true // DATE volta como 'YYYY-MM-DD' (evita problema de fuso)
  })
}

export { pool }
export default pool
