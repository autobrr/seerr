export function normalizeBaseUrl(raw?: string): string {
  if (!raw) {
    return '';
  }

  const trimmed = raw.trim();
  if (!trimmed || trimmed === '/') {
    return '';
  }

  const collapsed = trimmed.replace(/\/+/g, '/').replace(/^\/+|\/+$/g, '');
  return collapsed ? `/${collapsed}` : '';
}

export function getBaseUrl(): string {
  return normalizeBaseUrl(process.env.BASE_URL);
}

export function renderIndexHtml(html: string, baseUrl: string): string {
  const escaped = JSON.stringify(baseUrl);
  let rendered = html.replace(/['"]\{\{\.BaseUrl\}\}['"]/, escaped);

  if (baseUrl) {
    rendered = rendered
      .replaceAll('href="/assets/', `href="${baseUrl}/assets/`)
      .replaceAll('src="/assets/', `src="${baseUrl}/assets/`);
  }

  return rendered;
}
