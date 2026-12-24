import type { Request, Response } from "express";
import { imageService } from "../services/image.service";
import { HttpError } from "../middleware/errorHandler";

export const uploadController = {
  async uploadImage(req: Request, res: Response): Promise<void> {
    if (!req.file?.buffer) {
      throw new HttpError(400, "No image file received (field name: image)");
    }

    const result = await imageService.uploadBufferAsWebp(req.file.buffer, {
      maxWidth: 1600,
      quality: 80,
    });

    res.status(201).json(result);
  },
};
