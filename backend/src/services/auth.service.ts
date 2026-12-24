import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import { HttpError } from "../middleware/errorHandler";

export const authService = {
  async login(password: string): Promise<{ token: string; expiresIn: string }> {
    const matches = await bcrypt.compare(password, env.portalPasswordHash);
    if (!matches) {
      throw new HttpError(401, "Invalid portal password");
    }

    const token = jwt.sign({ role: "admin" }, env.jwtSecret, {
      expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
    });

    return { token, expiresIn: env.jwtExpiresIn };
  },
};
