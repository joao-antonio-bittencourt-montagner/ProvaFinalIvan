import db from '../db/mysql.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { textoObrigatorio } from '../utils/validacao.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const gerarToken = (usuario) => {
    return jwt.sign(
        { id: usuario.id, nome: usuario.nome, email: usuario.email },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    )
}

// POST /login
const login = async (req, res) => {
    const { email, senha } = req.body || {}
    if (!email || !senha) {
        return res.status(400).json({ error: 'Informe e-mail e senha' })
    }
    try {
        const [rows] = await db.query(
            'select id, nome, email, senha_hash from usuarios where email = ?',
            [String(email).trim().toLowerCase()]
        )
        const usuario = rows[0]
        const senhaOk = usuario && await bcrypt.compare(String(senha), usuario.senha_hash)
        if (!senhaOk) {
            return res.status(401).json({ error: 'E-mail ou senha inválidos' })
        }
        const token = gerarToken(usuario)
        res.status(200).json({ token, usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email } })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Erro ao fazer login' })
    }
}

// POST /registro
const registro = async (req, res) => {
    const { nome, email, senha } = req.body || {}
    const erros = []
    textoObrigatorio(nome, 'Nome', 2, 100, erros)
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email)) erros.push('E-mail inválido')
    if (typeof senha !== 'string' || senha.length < 6) erros.push('A senha deve ter pelo menos 6 caracteres')
    if (erros.length) return res.status(400).json({ error: 'Dados inválidos', detalhes: erros })

    try {
        const emailNormalizado = email.trim().toLowerCase()
        const [existe] = await db.query('select id from usuarios where email = ?', [emailNormalizado])
        if (existe.length) {
            return res.status(409).json({ error: 'E-mail já cadastrado' })
        }
        const senhaHash = await bcrypt.hash(senha, 10)
        const [result] = await db.query(
            'insert into usuarios (nome, email, senha_hash) values (?, ?, ?)',
            [nome.trim(), emailNormalizado, senhaHash]
        )
        res.status(201).json({ id: result.insertId, nome: nome.trim(), email: emailNormalizado })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Erro ao cadastrar usuário' })
    }
}

export { login, registro }
