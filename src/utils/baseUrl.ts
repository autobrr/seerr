const EXTERNAL_RE = /^(https?:\/\/|data:|blob:|mailto:|tel:|\/\/)/;

let cachedBaseUrl: string | undefined;

export function getBaseUrl(): string {
  if (cachedBaseUrl !== undefined) {
    return cachedBaseUrl;
  }

  const raw = typeof window !== 'undefined' ? window.__APP_BASE__ : '';
  if (!raw || raw.startsWith('{{')) {
    cachedBaseUrl = '';
    return cachedBaseUrl;
  }

  const trimmed = raw.trim();
  if (!trimmed || trimmed === '/') {
    cachedBaseUrl = '';
    return cachedBaseUrl;
  }

  const collapsed = trimmed.replace(/\/+/g, '/').replace(/^\/+|\/+$/g, '');
  cachedBaseUrl = collapsed ? `/${collapsed}` : '';
  return cachedBaseUrl;
}

export function withBaseUrl(path: string): string {
  const baseUrl = getBaseUrl();
  if (!baseUrl || !path || EXTERNAL_RE.test(path)) {
    return path;
  }

  if (path === baseUrl || path.startsWith(`${baseUrl}/`)) {
    return path;
  }

  if (path.startsWith('/')) {
    return `${baseUrl}${path}`;
  }

  return `${baseUrl}/${path}`;
}
