import { Router } from 'express';
import { productController } from '../controllers/product.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/role';
import { validate } from '../middleware/validate';
import { createProductSchema, updateProductSchema } from '../schemas/product.schema';

const router = Router();

// All product routes require authentication
router.use(authenticate);

// GET /api/products - All roles can view
router.get('/', (req, res, next) => productController.list(req, res, next));

// GET /api/products/categories - All roles can view categories
router.get('/categories', (req, res, next) => productController.getCategories(req, res, next));

// GET /api/products/low-stock - Admin and Warehouse only
router.get('/low-stock', authorize('ADMIN', 'WAREHOUSE'), (req, res, next) => productController.getLowStock(req, res, next));

// GET /api/products/:id - All roles can view
router.get('/:id', (req, res, next) => productController.getById(req, res, next));

// POST /api/products - Admin and Warehouse only
router.post('/', authorize('ADMIN', 'WAREHOUSE'), validate(createProductSchema), (req, res, next) => productController.create(req, res, next));

// PUT /api/products/:id - Admin and Warehouse only
router.put('/:id', authorize('ADMIN', 'WAREHOUSE'), validate(updateProductSchema), (req, res, next) => productController.update(req, res, next));

export default router;
