
export function getOssUrl(url: string): string {
  if (!url) return ''
  return url.replace(/-internal/g, '');
}
