const SAFE_SIGNATURE_DATA_URL_REGEX =
  /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/;

const MAX_SIGNATURE_DATA_URL_LENGTH = 250000;

/**
 * Validates that a digital signature string is strictly a safe base64 raster image data URL
 * (PNG, JPEG, or WebP). Blocks HTML/attribute injection, SVG scripts, and external URLs.
 */
export function sanitizeSignatureDataUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_SIGNATURE_DATA_URL_LENGTH) return '';
  return SAFE_SIGNATURE_DATA_URL_REGEX.test(trimmed) ? trimmed : '';
}
