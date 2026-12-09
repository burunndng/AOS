const codes = [
  'invalid_request', 'model_not_allowed', 'prompt_too_long', 'local_rate_limited',
  'proxy_unavailable', 'free_catalog_unavailable', 'upstream_timeout', 'upstream_error',
] as const;

export type OpenRouterProxyErrorCode = typeof codes[number];

export function isOpenRouterProxyErrorCode(value: unknown): value is OpenRouterProxyErrorCode {
  return typeof value === 'string' && (codes as readonly string[]).includes(value);
}
