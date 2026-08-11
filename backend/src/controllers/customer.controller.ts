import { Request, Response, NextFunction } from 'express';
import { customerService } from '../services/customer.service';

export class CustomerController {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await customerService.list(req.query as any);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const customer = await customerService.getById(req.params.id as string);
      res.json(customer);
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const customer = await customerService.create(req.body, req.user!.userId);
      res.status(201).json(customer);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const customer = await customerService.update(req.params.id as string, req.body);
      res.json(customer);
    } catch (error) {
      next(error);
    }
  }

  async addNote(req: Request, res: Response, next: NextFunction) {
    try {
      const note = await customerService.addNote(
        req.params.id as string,
        req.body.note,
        req.user!.userId
      );
      res.status(201).json(note);
    } catch (error) {
      next(error);
    }
  }

  async getNotes(req: Request, res: Response, next: NextFunction) {
    try {
      const notes = await customerService.getNotes(req.params.id as string);
      res.json(notes);
    } catch (error) {
      next(error);
    }
  }
}

export const customerController = new CustomerController();
