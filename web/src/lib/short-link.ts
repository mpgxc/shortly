const FRONTEND_URL = import.meta.env.VITE_FRONTEND_URL ?? window.location.origin

/** Full short link, used for copying to clipboard and as the anchor href. */
export function buildShortLinkUrl(shortUrl: string): string {
  return `${FRONTEND_URL.replace(/\/$/, '')}/${shortUrl}`
}

/** Display label without the protocol, e.g. "localhost:5173/abc12345". */
export function buildShortLinkLabel(shortUrl: string): string {
  return buildShortLinkUrl(shortUrl).replace(/^https?:\/\//, '')
}
