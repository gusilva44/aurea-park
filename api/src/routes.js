import { Router } from 'express'
import authRoutes from './routes/auth.routes.js'
import catalogRoutes from './routes/catalog.routes.js'
import accountRoutes from './routes/account.routes.js'
const router = Router()
router.use('/auth', authRoutes)
router.use('/', accountRoutes)
router.use('/', catalogRoutes)
export default router
