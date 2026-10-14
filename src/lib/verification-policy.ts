/** Pure checks for private verification documents and campaign scoping. */
const MIME_TYPES = new Set(["image/jpeg", "image/png", "application/pdf"]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Never allow clients to link an uploaded object to another request. */
export function isScopedVerificationPath(path: string, userId: string, requestId: string): boolean {
  if (!UUID.test(userId) || !UUID.test(requestId) || !path || path.includes("\\")) return false;
  const parts = path.split("/");
  return parts.length === 3 && parts[0] === userId && parts[1] === requestId
    && !!parts[2] && parts[2] !== "." && parts[2] !== ".."
    && /^[a-zA-Z0-9._-]+$/.test(parts[2]);
}

export function normalizeVerificationMime(mime: string): string {
  const value = mime.split(";")[0].trim().toLowerCase();
  return value === "image/jpg" ? "image/jpeg" : value;
}

export function isValidVerificationMime(mime: string): boolean {
  return MIME_TYPES.has(normalizeVerificationMime(mime));
}

export function isValidVerificationFileSize(size: number): boolean {
  return Number.isInteger(size) && size >= 1 && size <= 10 * 1024 * 1024;
}
