import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const parseOrigins = (raw?: string): string[] => {
  if (!raw) return ["http://localhost:3000"];
  return raw
    .split(",")
    .map((o) => o.trim().replace(/\/$/, ""))
    .filter(Boolean);
};

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGODB_URI || "",
  mongoDbName: process.env.MONGODB_DB_NAME || "warmpawz_blog",
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || "",
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || "",
  cloudinaryFolder: process.env.CLOUDINARY_FOLDER || "warmpawz/blogs",
  jwtSecret: process.env.JWT_SECRET || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "24h",
  portalPasswordHash: process.env.PORTAL_PASSWORD_HASH || "",
  allowedOrigins: parseOrigins(process.env.ALLOWED_ORIGINS),
};

export function assertRequiredEnv(): void {
  const missing: string[] = [];
  if (!env.mongoUri) missing.push("MONGODB_URI");
  if (!env.cloudinaryCloudName) missing.push("CLOUDINARY_CLOUD_NAME");
  if (!env.cloudinaryApiKey) missing.push("CLOUDINARY_API_KEY");
  if (!env.cloudinaryApiSecret) missing.push("CLOUDINARY_API_SECRET");
  if (!env.jwtSecret) missing.push("JWT_SECRET");
  if (!env.portalPasswordHash) missing.push("PORTAL_PASSWORD_HASH");

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }
}
