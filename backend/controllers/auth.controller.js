import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { pool } from '../db/mysql.js'
import { textoObrigatorio } from '../utils/validacao.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function gerarToken(usuario) {
  return jwt.sign(
    { id: usuario.id, nome: usuario.nome, email: usuario.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  )
}

// POST /login
export async function login(req, res) {
  try {
    const { email, senha } = req.body || {}
    if (!email || !senha) {
      return res.status(400).json({ erro: 'Informe e-mail e senha' })
    }

    const [linhas] = await pool.query(
      'SELECT id, nome, email, senha_hash FROM usuarios WHERE email = ?',
      [String(email).trim().toLowerCase()]
    )
    const usuario = linhas[0]
    const senhaOk = usuario && (await bcrypt.compare(String(senha), usuario.senha_hash))

    if (!senhaOk) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos' })
    }

    const token = gerarToken(usuario)
    res.json({ token, usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email } })
  } catch (err) {
    console.error(err)
    res.status(500).json({ erro: 'Erro ao fazer login' })
  }
}

// POST /registro
export async function registro(req, res) {
  try {
    const { nome, email, senha } = req.body || {}
    const erros = []
    textoObrigatorio(nome, 'Nome', 2, 100, erros)
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email)) erros.push('E-mail inválido')
    if (typeof senha !== 'string' || senha.length < 6) erros.push('A senha deve ter pelo menos 6 caracteres')
    if (erros.length) return res.status(400).json({ erro: 'Dados inválidos', detalhes: erros })

    const emailNormalizado = email.trim().toLowerCase()
    const [existe] = await pool.query('SELECT id FROM usuarios WHERE email = ?', [emailNormalizado])
    if (existe.length) {
      return res.status(409).json({ erro: 'E-mail já cadastrado' })
    }

    const senhaHash = await bcrypt.hash(senha, 10)
    const [resultado] = await pool.query(
      'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
      [nome.trim(), emailNormalizado, senhaHash]
    )

    res.status(201).json({ id: resultado.insertId, nome: nome.trim(), email: emailNormalizado })
  } catch (err) {
    console.error(err)
    res.status(500).json({ erro: 'Erro ao cadastrar usuário' })
  }
}
