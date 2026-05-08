import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';
import { UserRepository } from '../repositories/user.repository';

const userService = new UserService(new UserRepository());

export class UserController {
  static async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await userService.register(req.body);
      res.status(201).json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await userService.login(req.body);
      res.status(200).json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.getUserById(
        req.params.id,
        req.user!.id,
        req.user!.role
      );
      res.status(200).json({ success: true, data: user });
    } catch (err) {
      next(err);
    }
  }

  static async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const users = await userService.getAllUsers(req.user!.role);
      res.status(200).json({ success: true, data: users, total: users.length });
    } catch (err) {
      next(err);
    }
  }

  static async block(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.blockUser(
        req.params.id,
        req.user!.id,
        req.user!.role
      );
      res.status(200).json({ success: true, data: user });
    } catch (err) {
      next(err);
    }
  }
}
