/** Resolve a public asset path ("img/items/drill-1.webp") against Vite's BASE_URL. */
export const asset = (path: string): string =>
  /^(https?:|data:|blob:)/.test(path) ? path : import.meta.env.BASE_URL + path.replace(/^\//, '')
