// The list of open needs and free items, so search engines can find them.
const API = 'https://iretriyutxaddomhdjfn.supabase.co';
const KEY = 'sb_publishable_QuMgkiS06UlF7KL0JdUeMQ_Br7kTAKK';
const SITE = 'https://www.freeloglobal.com/';

async function list(kind, status) {
  const url = `${API}/rest/v1/${kind}s?select=id,created_at&status=eq.${status}&order=id.desc&limit=1000`;
  const r = await fetch(url, { headers: { apikey: KEY }, signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error('list ' + r.status);
  return (await r.json()).map(
    p => `<url><loc>${SITE}${kind}/${+p.id}</loc><lastmod>${String(p.created_at).slice(0, 10)}</lastmod></url>`,
  );
}

module.exports = async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(405).end();
  try {
    const rows = (await Promise.all([list('need', 'open'), list('item', 'available')])).flat();
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600');
    res
      .status(200)
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${SITE}</loc></url>\n${rows.join('\n')}\n</urlset>\n`,
      );
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.status(503).end();
  }
};
