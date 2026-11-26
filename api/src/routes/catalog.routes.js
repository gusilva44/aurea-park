import { Router } from 'express'
import { catalogController } from '../controllers/controllers.js'
const router=Router();router.get('/plans',catalogController.plans);router.get('/products',catalogController.products);router.get('/attractions',catalogController.attractions)
export default router
