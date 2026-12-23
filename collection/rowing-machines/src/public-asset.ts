/** Resolve a public/ asset under the configured deployment directory. */
export function publicAsset(path: string) {
  return import.meta.env.BASE_URL + path.replace(/^\//, '');
}
