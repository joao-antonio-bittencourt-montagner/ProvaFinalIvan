import { Router } from 'express'
import verifyToken from '../middlewares/verifyToken.js'
import authRoutes from './auth.routes.js'
import categoriasRoutes from './categorias.routes.js'
import eventosRoutes from './eventos.routes.js'

const router = Router()

// Públicas
router.use(authRoutes)

// Protegidas: o middleware é aplicado a todas as rotas das duas entidades
router.use('/categorias', verifyToken, categoriasRoutes)
router.use('/eventos', verifyToken, eventosRoutes)

export default router
