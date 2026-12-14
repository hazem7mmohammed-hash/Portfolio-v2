export type Lang = 'en' | 'ar'
export type Localized = Record<Lang, string>

/** Resolve a file in /public against Vite's base URL (the site is deployed under a sub-path). */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`
