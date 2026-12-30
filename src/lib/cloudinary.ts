import crypto from "crypto";
import { v2 as cloudinary } from "cloudinary";
import { env, isCloudinaryConfigured } from "./env";

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: env.cloudinaryCloudName,
    api_key: env.cloudinaryApiKey,
    api_secret: env.cloudinaryApiSecret,
    secure: true,
  });
}

export interface CloudinarySignaturePayload {
  timestamp: number;
  signature: string;
  cloudName: string;
  apiKey: string;
  folder: string;
}

/**
 * Generates a server-side signed upload signature for direct browser -> Cloudinary uploads.
 */
export function generateCloudinaryUploadSignature(
  folder = env.cloudinaryUploadFolder
): CloudinarySignaturePayload {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary credentials are not configured. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  const timestamp = Math.round(Date.now() / 1000);
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
  const signature = crypto
    .createHash("sha1")
    .update(paramsToSign + env.cloudinaryApiSecret)
    .digest("hex");

  return {
    timestamp,
    signature,
    cloudName: env.cloudinaryCloudName,
    apiKey: env.cloudinaryApiKey,
    folder,
  };
}

export async function deleteCloudinaryAsset(publicId: string): Promise<boolean> {
  if (!isCloudinaryConfigured() || !publicId || publicId.startsWith("demo/")) {
    return true;
  }
  const result = await cloudinary.uploader.destroy(publicId);
  return result.result === "ok" || result.result === "not found";
}

/**
 * Builds an optimized Cloudinary delivery URL with auto format (WebP/AVIF) and quality.
 * Passes through local SVG/asset URLs untouched.
 */
export function getOptimizedImageUrl(
  url: string,
  options: { width?: number; height?: number; quality?: string } = {}
): string {
  if (!url) return "/images/fabrics/ankara-royal.svg";
  if (!url.includes("res.cloudinary.com")) return url;

  const transforms = [
    "f_auto",
    `q_${options.quality ?? "auto"}`,
    options.width ? `w_${options.width}` : null,
    options.height ? `h_${options.height}` : null,
    options.width && options.height ? "c_fill" : "c_limit",
  ]
    .filter(Boolean)
    .join(",");

  return url.replace("/upload/", `/upload/${transforms}/`);
}
