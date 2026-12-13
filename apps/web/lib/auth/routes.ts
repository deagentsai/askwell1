/**
 * Which paths need a signed-in owner. Pure, so it can be unit tested.
 * Public by design: landing, /embed, /sign-in, /sign-up, /api/widget/*,
 * /api/clerk/webhook, /api/posthog-config.
 *
 * Route handlers must still check the session themselves (defense in depth):
 * this matcher is only the first gate.
 */
export const SIGN_IN_PATH = "/sign-in";
export const SIGN_UP_PATH = "/sign-up";
export const AFTER_AUTH_PATH = "/dashboard";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/api/projects",
  "/api/knowledge",
  "/api/conversations",
] as const;

/** Decode, collapse repeated slashes, drop trailing slash, lowercase. */
function normalize(pathname: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const collapsed = decoded.replace(/\/{2,}/g, "/").replace(/\/+$/, "");
  return (collapsed === "" ? "/" : collapsed).toLowerCase();
}

export function isProtectedPath(pathname: string): boolean {
  const path = normalize(pathname);
  // A path we can't decode is suspicious: fail closed.
  if (path === null) return true;
  return PROTECTED_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
}
