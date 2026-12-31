try { process.loadEnvFile(new URL('../../.env', import.meta.url)); } catch { /* no .env file: fine on a laptop */ }
const e = process.env;
/** Render always sets RENDER, so the admin can never be open there by accident. */
export const online = e.NODE_ENV === 'production' || !!e.RENDER;
export const env = {
  port: Number(e.PORT ?? 8787), siteOrigin: (e.SITE_ORIGIN ?? '').replace(/\/$/, ''),
  google: e.GOOGLE_SERVICE_EMAIL && e.GOOGLE_PRIVATE_KEY && e.PUBLIC_SHEET_ID && e.PRIVATE_SHEET_ID ? { email: e.GOOGLE_SERVICE_EMAIL, key: e.GOOGLE_PRIVATE_KEY.replaceAll('\\n', '\n'), publicId: e.PUBLIC_SHEET_ID, privateId: e.PRIVATE_SHEET_ID } : null,
  github: e.GITHUB_TOKEN && e.GITHUB_REPO ? { token: e.GITHUB_TOKEN, repo: e.GITHUB_REPO, branch: e.GITHUB_BRANCH ?? 'main' } : null,
  script: e.MESSAGE_SCRIPT_URL && e.MESSAGE_SCRIPT_SECRET ? { url: e.MESSAGE_SCRIPT_URL, secret: e.MESSAGE_SCRIPT_SECRET } : null,
};
