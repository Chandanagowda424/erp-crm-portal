import { Router } from 'express';
import { customerController } from '../controllers/customer.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/role';
import { validate } from '../middleware/validate';
import { createCustomerSchema, updateCustomerSchema, addFollowUpNoteSchema } from '../schemas/customer.schema';

const router = Router();

// All customer routes require authentication + Admin or Sales role
router.use(authenticate, authorize('ADMIN', 'SALES'));

// GET /api/customers
router.get('/', (req, res, next) => customerController.list(req, res, next));

// GET /api/customers/:id
router.get('/:id', (req, res, next) => customerController.getById(req, res, next));

// POST /api/customers
router.post('/', validate(createCustomerSchema), (req, res, next) => customerController.create(req, res, next));

// PUT /api/customers/:id
router.put('/:id', validate(updateCustomerSchema), (req, res, next) => customerController.update(req, res, next));

// POST /api/customers/:id/notes
router.post('/:id/notes', validate(addFollowUpNoteSchema), (req, res, next) => customerController.addNote(req, res, next));

// GET /api/customers/:id/notes
router.get('/:id/notes', (req, res, next) => customerController.getNotes(req, res, next));

export default router;
