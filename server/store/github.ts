type Repo = { token: string; repo: string; branch: string };
/** Saves files to the project's repository. Cloudflare rebuilds the site when content.json changes. */
export function github({ token, repo, branch }: Repo) {
  const call = (path: string, init?: RequestInit) => fetch(`https://api.github.com/repos/${repo}/contents/${path}${init ? '' : `?ref=${branch}`}`, { ...init, headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': 'site-server' }, signal: AbortSignal.timeout(20_000) });
  return {
    async save(path: string, data: Buffer | string, message: string) {
      const old = await call(path), sha = old.ok ? (await old.json()).sha : undefined;
      if (!old.ok && old.status !== 404) throw new Error(`GitHub answered ${old.status}`);
      const r = await call(path, { method: 'PUT', body: JSON.stringify({ message, branch, sha, content: Buffer.from(data).toString('base64') }) });
      if (!r.ok) throw new Error(`GitHub answered ${r.status}`);
    },
    async load(path: string) { const r = await fetch(`https://api.github.com/repos/${repo}/contents/${path}?ref=${branch}`, { headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github.raw+json', 'user-agent': 'site-server' }, signal: AbortSignal.timeout(20_000) }); return r.ok ? Buffer.from(await r.arrayBuffer()) : null; },
  };
}
