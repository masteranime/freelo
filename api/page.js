// Own page for one need or one item: /need/12 and /item/12.
// It is the normal app, plus a title and picture for WhatsApp, Facebook and Google.
// Only posts that every visitor can see are read here (public key, same rules as the app).
const fs = require('fs');
const path = require('path');

const API = 'https://iretriyutxaddomhdjfn.supabase.co';
const KEY = 'sb_publishable_QuMgkiS06UlF7KL0JdUeMQ_Br7kTAKK';
const SITE = 'https://www.freeloglobal.com/';
const COLS = {
  need: 'id,title,city,country,status,expires_at',
  item: 'id,title,description,condition,city,country,photos,status,expires_at',
};
const PHOTO = /^[0-9a-f-]{36}\/[\w-]+\.(jpg|jpeg|png|webp)$/i;

const esc = s => String(s).replace(/[&<>"'`$]/g, c => '&#' + c.charCodeAt(0) + ';');
// no phone numbers, emails or web addresses in a preview
const clean = (s, max) => {
  const t = String(s || '')
    .replace(/[\u0000-\u001f\u007f\s]+/g, ' ')
    .replace(/\S+@\S+|https?:\/\/\S+|www\.\S+/gi, '')
    .replace(/\+?\d[\d\s-]{7,}\d|\[number hidden\]/g, '')
    .trim();
  return t.length > max ? t.slice(0, max - 1).trim() + '\u2026' : t;
};

async function read(kind, id) {
  const url = `${API}/rest/v1/${kind}s?select=${COLS[kind]}&id=eq.${id}&limit=1`;
  const r = await fetch(url, { headers: { apikey: KEY }, signal: AbortSignal.timeout(4000) });
  if (!r.ok) throw new Error('read ' + r.status);
  return (await r.json())[0] || null;
}

function words(kind, p) {
  const title = clean(p.title, 70),
    city = clean(p.city, 40);
  if (kind === 'need')
    return {
      // "Need books" reads better as "needs: books"
      title: `Someone in ${city} needs: ${title.replace(/^(i\s+)?(need|want)(\s+an?)?\s+(?=\S)/i, '')}`,
      about:
        'Do you have one at home that you don\u2019t use? Give it free on Freelo. Your phone number is never shown.',
      image: SITE + 'share-need.jpg',
    };
  const photo = (p.photos || []).find(x => PHOTO.test(x));
  return {
    title: `${title}, free in ${city}`,
    about: clean(p.description, 150) || 'Ask for it on Freelo. No money, no selling.',
    image: photo ? `${API}/storage/v1/object/public/photos/${photo}` : SITE + 'share-free.jpg',
  };
}

function build(shell, kind, id, p) {
  const w = words(kind, p),
    link = `${SITE}${kind}/${id}`;
  const head = `<title>${esc(w.title)}</title>
<meta name="description" content="${esc(w.about)}">
<link rel="canonical" href="${link}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Freelo">
<meta property="og:title" content="${esc(w.title)}">
<meta property="og:description" content="${esc(w.about)}">
<meta property="og:url" content="${link}">
<meta property="og:image" content="${esc(w.image)}">
<meta name="twitter:card" content="summary_large_image">`;
  return shell
    .replace(/<title>[^<]*<\/title>\s*/, '')
    .replace(/<meta (name="description"|name="twitter:card"|property="og:[^"]*")[^>]*>\s*/g, '')
    .replace('<meta name="theme-color"', () => head + '\n<meta name="theme-color"')
    .replace('tabindex="-1"></main>', () => `tabindex="-1"><h1>${esc(w.title)}</h1><p>${esc(w.about)}</p></main>`);
}

module.exports = async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(405).end();
  const kind = req.query.kind === 'item' ? 'item' : 'need',
    id = String(req.query.id || '');
  const shell = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8');
  const send = (status, html, cache) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', cache);
    if (html === shell) res.setHeader('X-Robots-Tag', 'noindex');
    res.status(status).send(html);
  };
  if (!/^\d{1,12}$/.test(id)) return send(404, shell, 'no-store');
  try {
    const p = await read(kind, id);
    // closed or removed: the app opens and says so, and Google forgets the page
    if (!p) return send(404, shell, 'public, max-age=0, s-maxage=60');
    send(200, build(shell, kind, id, p), 'public, max-age=0, s-maxage=60');
  } catch {
    send(200, shell, 'no-store');
  }
};
module.exports.build = build;
