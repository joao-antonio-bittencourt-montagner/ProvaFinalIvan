import express from 'express';
import authRouter from './routes/auth.js';
import eventosRouter from './routes/eventos.js';
import categoriasRouter from './routes/categorias.js';
import { verifyToken } from './auth/jwt.js'; // middleware de verificação do token

const router = express.Router();

// Rotas públicas (login e cadastro de usuário)
router.use('/', authRouter);

// Rotas protegidas: todas as rotas das duas entidades exigem token válido
router.use('/eventos', verifyToken, eventosRouter);
router.use('/categorias', verifyToken, categoriasRouter);

export default router;
