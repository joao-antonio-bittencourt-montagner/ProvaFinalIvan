// Cria (ou atualiza a senha de) um usuário pelo terminal.
// Uso: npm run criar-usuario -- "Nome" email@exemplo.com senha123
import bcrypt from 'bcryptjs'
import db from '../db/mysql.js'

const [nome, email, senha] = process.argv.slice(2)

if (!nome || !email || !senha || senha.length < 6) {
    console.log('Uso: npm run criar-usuario -- "Nome" email@exemplo.com senha123  (senha com 6+ caracteres)')
    process.exit(1)
}

try {
    const hash = await bcrypt.hash(senha, 10)
    await db.query(
        `insert into usuarios (nome, email, senha_hash) values (?, ?, ?)
         on duplicate key update nome = values(nome), senha_hash = values(senha_hash)`,
        [nome, email.toLowerCase(), hash]
    )
    console.log(`Usuário ${email} pronto para login.`)
} catch (error) {
    console.error('Erro ao criar usuário:', error.message)
} finally {
    await db.end()
}
