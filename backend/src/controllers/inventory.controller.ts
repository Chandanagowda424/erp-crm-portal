import { Request, Response, NextFunction } from 'express';
import { inventoryService } from '../services/inventory.service';

export class InventoryController {
  async recordMovement(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await inventoryService.recordMovement(req.body, req.user!.userId);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async listMovements(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await inventoryService.listMovements(req.query as any);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getProductMovements(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await inventoryService.getProductMovements(
        req.params.productId as string,
        req.query as any
      );
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

export const inventoryController = new InventoryController();
