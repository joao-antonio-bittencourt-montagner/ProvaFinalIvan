// Cria (ou atualiza a senha de) um usuário pelo terminal.
// Uso: npm run criar-usuario -- "Nome" email@exemplo.com senha123
import bcrypt from 'bcryptjs'
import { pool } from '../db/mysql.js'

const [nome, email, senha] = process.argv.slice(2)

if (!nome || !email || !senha || senha.length < 6) {
  console.log('Uso: npm run criar-usuario -- "Nome" email@exemplo.com senha123  (senha com 6+ caracteres)')
  process.exit(1)
}

try {
  const hash = await bcrypt.hash(senha, 10)
  await pool.query(
    `INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE nome = VALUES(nome), senha_hash = VALUES(senha_hash)`,
    [nome, email.toLowerCase(), hash]
  )
  console.log(`Usuário ${email} pronto para login.`)
} catch (err) {
  console.error('Erro ao criar usuário:', err.message)
} finally {
  await pool.end()
}
