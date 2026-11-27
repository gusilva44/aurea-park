import { Router } from "express";
import * as catalogController from "../controllers/catalog.js";

const router = Router();

router.get("/plans", catalogController.plans);
router.get("/products", catalogController.products);
router.get("/products/:id/image", catalogController.productImage);
router.get("/attractions", catalogController.attractions);
router.get("/attractions/:id/image", catalogController.attractionImage);

export default router;
