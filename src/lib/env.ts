export const env = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  appName: process.env.NEXT_PUBLIC_APP_NAME || "Hanna's Place",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2348012345678",

  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabasePublishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "",
  supabaseSecretKey: process.env.SUPABASE_SECRET_KEY || "",

  encryptionKey: process.env.ENCRYPTION_KEY || "",

  cloudinaryCloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "",
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || "",
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || "",
  cloudinaryUploadFolder:
    process.env.CLOUDINARY_UPLOAD_FOLDER || "hannas-place/products",

  paystackPublicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "",
  paystackSecretKey: process.env.PAYSTACK_SECRET_KEY || "",

  resendApiKey: process.env.RESEND_API_KEY || "",
  resendFromEmail:
    process.env.RESEND_FROM_EMAIL || "Hanna's Place <orders@hannasplace.com>",
  adminNotificationEmail:
    process.env.ADMIN_NOTIFICATION_EMAIL || "admin@hannasplace.com",
};

export function isSupabaseConfigured(): boolean {
  return Boolean(
    env.supabaseUrl &&
      env.supabasePublishableKey &&
      !env.supabaseUrl.includes("your-project-ref") &&
      !env.supabaseUrl.includes("YOUR_PROJECT_REF") &&
      !env.supabasePublishableKey.includes("YOUR_KEY")
  );
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(
    isSupabaseConfigured() &&
      env.supabaseSecretKey &&
      !env.supabaseSecretKey.includes("your-supabase") &&
      !env.supabaseSecretKey.includes("YOUR_KEY")
  );
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    env.cloudinaryCloudName &&
      env.cloudinaryApiKey &&
      env.cloudinaryApiSecret &&
      !env.cloudinaryCloudName.includes("your-cloudinary")
  );
}
