import { Router } from 'express';
import { inventoryController } from '../controllers/inventory.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/role';
import { validate } from '../middleware/validate';
import { stockMovementSchema } from '../schemas/product.schema';

const router = Router();

// All inventory routes require authentication + Admin or Warehouse role
router.use(authenticate, authorize('ADMIN', 'WAREHOUSE'));

// POST /api/inventory/movement
router.post('/movement', validate(stockMovementSchema), (req, res, next) => inventoryController.recordMovement(req, res, next));

// GET /api/inventory/movements
router.get('/movements', (req, res, next) => inventoryController.listMovements(req, res, next));

// GET /api/inventory/movements/:productId
router.get('/movements/:productId', (req, res, next) => inventoryController.getProductMovements(req, res, next));

export default router;
