/**
 * OPTIONAL secure publishing service (Cloudflare Workers free plan).
 * Why: with publish_mode = "github" each customer needs a GitHub token, and a token can
 * write anywhere in the repository. This Worker keeps ONE token secret on the server and
 * lets each customer write only to their own files, after checking their password.
 *
 * Deploy: dash.cloudflare.com → Workers → Create → paste this file → Settings → Variables:
 *   GITHUB_TOKEN   (secret)  fine-grained token, Contents: read & write on the repo
 *   REPO           e.g. harish/aakar-sites
 *   BRANCH         e.g. main
 *   ALLOWED_ORIGIN e.g. https://harish.github.io
 * Then set publish_mode = worker and worker_url = https://<name>.<you>.workers.dev in the Excel sheet.
 */
const SLUG = /^[a-z0-9](?:[a-z0-9-]{1,46}[a-z0-9])$/;
const MAX_BYTES = 20 * 1024 * 1024;
const fails = new Map(); // simple in-memory brute-force brake (per isolate)

export default {
  async fetch(req, env) {
    const cors = { "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin" };
    const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST" || new URL(req.url).pathname !== "/publish-file") return json({ error: "Not found" }, 404);
    if (req.headers.get("Origin") !== env.ALLOWED_ORIGIN) return json({ error: "Origin not allowed" }, 403);
    if (Number(req.headers.get("Content-Length") || 0) > MAX_BYTES * 1.4) return json({ error: "File too large" }, 413);

    let body; try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }
    const { slug, password, path, content } = body || {};
    if (!SLUG.test(slug || "") || typeof password !== "string" || typeof content !== "string") return json({ error: "Bad request" }, 400);

    const ip = req.headers.get("CF-Connecting-IP") || "?", key = ip + ":" + slug, f = fails.get(key) || { n: 0, t: 0 };
    if (f.n >= 5 && Date.now() - f.t < 15 * 60e3) return json({ error: "Too many attempts. Try again later." }, 429);

    const gh = (p, init = {}) => fetch(`https://api.github.com/repos/${env.REPO}/contents/${p}` + (init.method ? "" : `?ref=${env.BRANCH}`), {
      ...init, headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: "application/vnd.github+json", "User-Agent": "site-publisher" } });
    const getJson = async (p) => { const r = await gh(p); if (!r.ok) return null; const j = await r.json(); return { sha: j.sha, data: JSON.parse(atob(j.content.replace(/\n/g, ""))) }; };

    // 1. password check against the tenant file
    const tenant = await getJson(`data/tenants/${slug}.json`);
    if (!tenant || !tenant.data.admin) return json({ error: "Unknown website" }, 404);
    const a = tenant.data.admin, enc = new TextEncoder();
    const k = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
    const salt = new Uint8Array(a.salt.match(/../g).map(h => parseInt(h, 16)));
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: a.iter }, k, 256);
    const hash = [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, "0")).join("");
    if (hash !== a.hash) { fails.set(key, { n: f.n + 1, t: Date.now() }); return json({ error: "Password is not correct." }, 401); }
    fails.delete(key);

    // 2. path restrictions: a customer can only write their own files
    const isOverride = path === `data/overrides/${slug}.json`;
    const isMedia = new RegExp(`^media/${slug}/[a-z0-9-]{8,80}\\.(webp|mp4|webm)$`).test(path || "");
    if (!isOverride && !isMedia) return json({ error: "Path not allowed" }, 403);
    const bytes = Math.floor(content.length * 3 / 4);
    if (bytes > MAX_BYTES) return json({ error: "File too large (max 20 MB)" }, 413);

    // 3. quota + content checks on the overrides file
    if (isOverride) {
      let o; try { o = JSON.parse(decodeURIComponent(escape(atob(content)))); } catch { return json({ error: "Invalid data" }, 400); }
      const q = Object.assign({ images: 200, videos: 30, storageMB: 1024 }, tenant.data.quota || {});
      const lib = Array.isArray(o.mediaLibrary) ? o.mediaLibrary : [];
      const imgs = lib.filter(m => m.kind === "image").length, vids = lib.filter(m => m.kind === "video").length, total = lib.reduce((s, m) => s + (m.bytes || 0), 0);
      if (imgs > q.images || vids > q.videos || total > q.storageMB * 1048576) return json({ error: "Plan limit reached. Extra photos, videos or storage are billed separately." }, 402);
      if (lib.some(m => !String(m.path || "").startsWith(`media/${slug}/`))) return json({ error: "Invalid media path" }, 400);
    }

    // 4. write to GitHub
    const cur = await gh(path); const sha = cur.ok ? (await cur.json()).sha : undefined;
    const put = await gh(path, { method: "PUT", body: JSON.stringify({ message: `Publish ${path}`, content, branch: env.BRANCH, sha }) });
    if (!put.ok) return json({ error: "Could not save (" + put.status + ")" }, 502);
    return json({ ok: true });
  }
};
