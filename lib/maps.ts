const IFRAME_SRC_REGEX = /<iframe[^>]+src=["']([^"']+)["']/i;

const ALLOWED_GOOGLE_HOSTS = new Set([
  "www.google.com",
  "google.com",
  "maps.google.com",
]);

/**
 * Extracts the iframe `src` URL if an admin pastes a full Google Maps
 * `<iframe>...</iframe>` snippet; otherwise returns the trimmed input.
 */
export function extractMapEmbedUrl(rawValue: string): string {
  const trimmed = rawValue.trim();
  if (!trimmed) return "";
  const match = trimmed.match(IFRAME_SRC_REGEX);
  return match?.[1]?.trim() ?? trimmed;
}

/**
 * Validates and returns a safe HTTPS Google Maps embed URL, or `null` if invalid.
 */
export function getSafeMapEmbedUrl(rawValue: string | null | undefined): string | null {
  if (!rawValue) return null;
  const candidate = extractMapEmbedUrl(rawValue);
  if (!candidate || candidate.length > 2000) return null;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") return null;
    if (!ALLOWED_GOOGLE_HOSTS.has(parsed.hostname.toLowerCase())) return null;

    const isEmbedPath = parsed.pathname.startsWith("/maps/embed");
    const isLegacyEmbed =
      parsed.pathname.startsWith("/maps") &&
      parsed.searchParams.get("output") === "embed";

    return isEmbedPath || isLegacyEmbed ? candidate : null;
  } catch {
    return null;
  }
}
