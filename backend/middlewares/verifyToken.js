import jwt from 'jsonwebtoken'

// Valida o cabeçalho "Authorization: Bearer <token>".
// Token ausente, mal formado, inválido ou expirado => 401 (nunca 500).
export default function verifyToken(req, res, next) {
  const header = req.headers.authorization

  if (!header) {
    return res.status(401).json({ erro: 'Token não informado' })
  }

  const [tipo, token] = header.split(' ')
  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ erro: 'Cabeçalho Authorization mal formado. Use: Bearer <token>' })
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    req.usuario = payload
    return next()
  } catch (err) {
    const mensagem = err.name === 'TokenExpiredError' ? 'Token expirado' : 'Token inválido'
    return res.status(401).json({ erro: mensagem })
  }
}
