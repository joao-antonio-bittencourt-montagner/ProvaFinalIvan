import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

// Valida o cabeçalho "Authorization: Bearer <token>".
// Token ausente, mal formado, inválido ou expirado => 401 (sem derrubar o servidor e sem erro 500).
const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ error: 'Token não informado' });
    }

    const [tipo, token] = authHeader.split(' ');
    if (tipo !== 'Bearer' || !token) {
        return res.status(401).json({ error: 'Cabeçalho Authorization mal formado. Use: Bearer <token>' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.usuario = decoded;
        next();
    } catch (err) {
        const message = err.name === 'TokenExpiredError' ? 'Token expirado' : 'Token inválido';
        return res.status(401).json({ error: message });
    }
}

export { verifyToken }
