const BASE = import.meta.env.VITE_CATBOX_FALLBACK_BASE_URL;

/** Resolve a catbox-hosted media file against the env-configurable mirror base. */
export function mediaUrl(file: string): string {
  return BASE ? `${BASE}/${file}` : `https://files.catbox.moe/${file}`;
}
