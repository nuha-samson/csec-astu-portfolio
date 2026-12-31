/** Where the server and the public Google Sheet live. Both are optional: without them the site uses its saved copy. */
const env = import.meta.env;
export const API: string | null = env.VITE_API_URL ? env.VITE_API_URL.replace(/\/$/, '') : env.DEV ? '' : null;
export const SHEET: string = env.VITE_SHEET_URL ?? '';
export const MESSAGE_BACKUP: string = env.VITE_MESSAGE_URL ?? '';
export const PHOTO_BACKUP: string = env.VITE_PHOTO_URL ?? '';
export const SITE_URL: string = (env.VITE_SITE_URL ?? '').replace(/\/$/, '');
