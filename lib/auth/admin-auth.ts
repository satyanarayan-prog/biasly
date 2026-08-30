import crypto from "crypto";

/**
 * Validates the request's admin secret header against the server secret key
 * in a timing-safe manner to protect against timing attacks.
 */
export function validateAdminSecret(headerSecret: string | null): boolean {
  const serverSecret = process.env.BIASLY_ADMIN_SECRET ?? "";
  
  if (!serverSecret || !headerSecret) {
    return false;
  }

  try {
    const a = Buffer.from(headerSecret);
    const b = Buffer.from(serverSecret);
    
    // timingSafeEqual requires buffers of identical length
    if (a.length !== b.length) {
      return false;
    }
    
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
