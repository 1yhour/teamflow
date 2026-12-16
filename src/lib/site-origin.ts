const DEFAULT_DEV_ORIGIN = "http://localhost:3000";

/**
 * Resolves the public site origin used in shareable links. Prefer an explicit
 * NEXT_PUBLIC_SITE_URL, then the forwarded host from the current request so
 * previews and proxies keep their real domain. Never hardcode the domain.
 */
export function getRequestOrigin(requestHeaders: {
  get(name: string): string | null;
}): string {
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (configuredSiteUrl) {
    return configuredSiteUrl.replace(/\/+$/, "");
  }

  const forwardedHost = requestHeaders.get("x-forwarded-host");
  const host =
    forwardedHost?.split(",")[0]?.trim() ||
    requestHeaders.get("host") ||
    DEFAULT_DEV_ORIGIN;
  const forwardedProtocol = requestHeaders
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();
  const protocol =
    forwardedProtocol ||
    (process.env.NODE_ENV === "production" ? "https" : "http");

  return `${protocol}://${host}`;
}
