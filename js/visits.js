// Counts page views for the admin's traffic page. No cookies, and no name, email or account is sent.
'use strict';

const visitSource = (() => {
  const keep = v => {
    try {
      if (v) sessionStorage.setItem('freelo-src', v);
      return v || sessionStorage.getItem('freelo-src') || 'direct';
    } catch {
      return v || 'direct';
    }
  };
  const asked = new URLSearchParams(location.search).get('from') || '';
  const tag = asked
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .slice(0, 20);
  if (tag) return keep('link.' + tag);
  let host = '';
  try {
    host = new URL(document.referrer).hostname.replace(/^www\./, '');
  } catch {}
  if (!host || host === location.hostname || /(^|\.)(accounts\.google\.com|supabase\.co)$/.test(host)) return keep('');
  const known = {
    whatsapp: /whatsapp|^wa\.me$|(^|\.)wl\.co$/,
    facebook: /facebook|^fb\.|^m\.me$/,
    instagram: /instagram/,
    reddit: /reddit/,
    linkedin: /linkedin|^lnkd\.in$/,
    youtube: /youtu/,
    tiktok: /tiktok/,
    twitter: /^t\.co$|twitter|^x\.com$/,
    google: /google|googlequicksearchbox/,
    bing: /bing/,
  };
  return keep(Object.keys(known).find(k => known[k].test(host)) || host.toLowerCase().slice(0, 30));
})();

let visitPlace = null;
function whereAmI() {
  visitPlace ||=
    window.freeloWhere ||
    fetch('/api/where')
      .then(r => (r.ok ? r.json() : {}))
      .catch(() => ({}));
  return visitPlace;
}

let lastVisit = '';
async function countVisit(name, id) {
  const page = { browse: 'home', edit: 'give', offers: 'mine', asked: 'mine' }[name] || name;
  const key = page + '/' + id;
  if (page === 'admin' || profile?.is_admin || key === lastVisit) return;
  lastVisit = key;
  const place = await whereAmI();
  db.rpc('log_visit', {
    page,
    ref: id ? +id : null,
    src: visitSource,
    country: place.country || null,
    region: place.region || null,
    city: place.city || null,
    lang: document.documentElement.lang === 'ur' ? 'ur' : 'en',
  }).then(() => {});
}
