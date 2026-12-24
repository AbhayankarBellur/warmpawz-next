import type { Request, Response } from "express";
import { authService } from "../services/auth.service";
import { loginSchema } from "../validators/blog.validator";

export const authController = {
  async login(req: Request, res: Response): Promise<void> {
    const { password } = loginSchema.parse(req.body);
    const result = await authService.login(password);
    res.json(result);
  },

  verify(_req: Request, res: Response): void {
    res.json({ authenticated: true });
  },
};
