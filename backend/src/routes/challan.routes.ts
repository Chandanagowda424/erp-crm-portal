import { Router } from 'express';
import { challanController } from '../controllers/challan.controller';
import { invoiceService } from '../services/invoice.service';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/role';
import { validate } from '../middleware/validate';
import { createChallanSchema, updateChallanSchema } from '../schemas/challan.schema';

const router = Router();

// All challan routes require authentication
router.use(authenticate);

// GET /api/challans - Admin, Sales, Accounts
router.get('/', authorize('ADMIN', 'SALES', 'ACCOUNTS'), (req, res, next) => challanController.list(req, res, next));

// GET /api/challans/:id - Admin, Sales, Accounts
router.get('/:id', authorize('ADMIN', 'SALES', 'ACCOUNTS'), (req, res, next) => challanController.getById(req, res, next));

// GET /api/challans/:id/pdf - Download challan as PDF invoice
router.get('/:id/pdf', authorize('ADMIN', 'SALES', 'ACCOUNTS'), async (req, res, next) => {
  try {
    await invoiceService.generateChallanPDF(req.params.id as string, res);
  } catch (error) {
    next(error);
  }
});

// POST /api/challans - Admin, Sales
router.post('/', authorize('ADMIN', 'SALES'), validate(createChallanSchema), (req, res, next) => challanController.create(req, res, next));

// PUT /api/challans/:id - Admin, Sales
router.put('/:id', authorize('ADMIN', 'SALES'), validate(updateChallanSchema), (req, res, next) => challanController.update(req, res, next));

// PATCH /api/challans/:id/confirm - Admin, Sales
router.patch('/:id/confirm', authorize('ADMIN', 'SALES'), (req, res, next) => challanController.confirm(req, res, next));

// PATCH /api/challans/:id/cancel - Admin only
router.patch('/:id/cancel', authorize('ADMIN'), (req, res, next) => challanController.cancel(req, res, next));

export default router;

