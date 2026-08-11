import { Request, Response, NextFunction } from 'express';
import { challanService } from '../services/challan.service';

export class ChallanController {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await challanService.list(req.query as any);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const challan = await challanService.getById(req.params.id as string);
      res.json(challan);
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const challan = await challanService.create(req.body, req.user!.userId);
      res.status(201).json(challan);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const challan = await challanService.update(req.params.id as string, req.body, req.user!.userId);
      res.json(challan);
    } catch (error) {
      next(error);
    }
  }

  async confirm(req: Request, res: Response, next: NextFunction) {
    try {
      const challan = await challanService.confirm(req.params.id as string, req.user!.userId);
      res.json(challan);
    } catch (error) {
      next(error);
    }
  }

  async cancel(req: Request, res: Response, next: NextFunction) {
    try {
      const challan = await challanService.cancel(req.params.id as string);
      res.json(challan);
    } catch (error) {
      next(error);
    }
  }
}

export const challanController = new ChallanController();
