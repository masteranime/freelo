// Small helpers. Anything typed by a person must go through esc() before it reaches the page.
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const app = $('#app'),
  dlg = $('#dlg');
const esc = s => String(s ?? '').replace(/[&<>"'`]/g, c => '&#' + c.charCodeAt(0) + ';');
const opts = (a, sel) =>
  a.map(x => `<option value="${esc(x)}"${x === sel ? ' selected' : ''}>${esc(x)}</option>`).join('');
const PHOTO_RE = /^[0-9a-f-]{36}\/[0-9]{10,16}-[a-z0-9]{1,8}\.jpg$/;
const CHAT_RE = /^[0-9]{1,12}\/[0-9a-f-]{36}\/[0-9]{10,16}-[a-z0-9]{1,8}\.jpg$/;
const photoUrl = p => (PHOTO_RE.test(p || '') ? db.storage.from('photos').getPublicUrl(p).data.publicUrl : '');
const safeImg = u => (/^https:\/\/([a-z0-9-]+\.)*(googleusercontent\.com|supabase\.co)\//.test(u || '') ? u : '');
const MAP_RE = /^https:\/\/(www\.)?google\.com\/maps\?q=-?\d{1,2}\.\d{1,7},-?\d{1,3}\.\d{1,7}$/;
const ago = t => {
  const s = (Date.now() - new Date(t)) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return ((s / 60) | 0) + ' min ago';
  if (s < 86400) return ((s / 3600) | 0) + ' h ago';
  const d = (s / 86400) | 0;
  return d === 1 ? 'yesterday' : d < 30 ? d + ' days ago' : new Date(t).toLocaleDateString();
};
const clock = t => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const initial = n => esc((String(n || '?').trim()[0] || '?').toUpperCase());
const avatarHtml = (name, url) =>
  safeImg(url) ? `<img alt="" src="${esc(safeImg(url))}" referrerpolicy="no-referrer">` : initial(name);
const rnd = () =>
  Math.random()
    .toString(36)
    .slice(2, 8)
    .replace(/[^a-z0-9]/g, 'x') || 'p';
const store = {
  get(k) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch {}
  },
};
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
