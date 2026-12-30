/**
 * Astro の `base` 設定（例: `/article`）を安全に付与したパスを返す
 */
export function withBase(path = '/'): string {
  if (/^https?:\/\//.test(path)) {
    return path;
  }

  const rawBase = import.meta.env.BASE_URL || '/';
  const base = rawBase === '/' ? '' : rawBase.replace(/\/+$/, '');

  if (base && (path === base || path.startsWith(`${base}/`))) {
    return path;
  }

  if (!path || path === '/') {
    return `${base}/`;
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

/**
 * OGP (`og:image`, `og:url`) や X シェア用の絶対 URL (`https://...`) を生成する
 */
export function toAbsoluteUrl(pathOrUrl: string, site?: URL): string {
  if (/^https?:\/\//.test(pathOrUrl)) {
    return pathOrUrl;
  }

  const resolvedPath = withBase(pathOrUrl);
  const origin = site ?? new URL('https://r0227n.github.io');
  return new URL(resolvedPath, origin).toString();
}

/**
 * X (Twitter) 投稿インテント URL を生成する
 */
export function buildXShareUrl(params: { title: string; url: string; tags?: string[] }): string {
  const hashtags = (params.tags ?? []).slice(0, 2).join(',');
  const searchParams = new URLSearchParams({
    text: params.title,
    url: params.url,
  });
  if (hashtags) {
    searchParams.set('hashtags', hashtags);
  }
  return `https://twitter.com/intent/tweet?${searchParams.toString()}`;
}
