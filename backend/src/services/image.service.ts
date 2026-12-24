import sharp from "sharp";
import { cloudinary } from "../config/cloudinary";
import { env } from "../config/env";

export interface UploadedWebpResult {
  url: string;
  publicId: string;
  width: number;
  height: number;
  originalBytes: number;
  webpBytes: number;
  savingsPercent: number;
}

export const imageService = {
  async compressToWebp(inputBuffer: Buffer, maxWidth = 1600, quality = 80) {
    const { data, info } = await sharp(inputBuffer)
      .rotate()
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({ quality, effort: 5 })
      .toBuffer({ resolveWithObject: true });

    const originalBytes = inputBuffer.byteLength;
    const webpBytes = data.byteLength;
    const savingsPercent = originalBytes > 0 ? Math.round(((originalBytes - webpBytes) / originalBytes) * 100) : 0;

    return { data, info, originalBytes, webpBytes, savingsPercent };
  },

  async uploadBufferAsWebp(
    inputBuffer: Buffer,
    options: { publicId?: string; folder?: string; maxWidth?: number; quality?: number } = {}
  ): Promise<UploadedWebpResult> {
    const compressed = await this.compressToWebp(inputBuffer, options.maxWidth, options.quality);
    const folder = options.folder || env.cloudinaryFolder;

    const uploaded = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          public_id: options.publicId,
          overwrite: Boolean(options.publicId),
          resource_type: "image",
          format: "webp",
        },
        (err, result) => {
          if (err || !result) return reject(err || new Error("Cloudinary upload failed"));
          resolve({ secure_url: result.secure_url, public_id: result.public_id });
        }
      );
      stream.end(compressed.data);
    });

    return {
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      width: compressed.info.width,
      height: compressed.info.height,
      originalBytes: compressed.originalBytes,
      webpBytes: compressed.webpBytes,
      savingsPercent: compressed.savingsPercent,
    };
  },

  async deleteAsset(publicId?: string): Promise<void> {
    if (!publicId) return;
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
    } catch (err) {
      console.warn("[cloudinary] Failed to delete asset:", publicId, err instanceof Error ? err.message : "");
    }
  },
};
