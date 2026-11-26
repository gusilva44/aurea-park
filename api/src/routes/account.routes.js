import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.js'
import { accountController } from '../controllers/controllers.js'
const router=Router();router.get('/me',requireAuth,accountController.profile);router.patch('/me',requireAuth,accountController.update)
export default router
