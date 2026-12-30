// Things that found someone: the count on the tab, and the "Found a home" tab.
// The database sends no names and no areas, so nobody can be recognised as a receiver.
'use strict';
const homeTabs = on =>
  `<nav class="segs" aria-label="Items"><a href="#/"${on === 'free' ? ' aria-current="page"' : ''}>Free items</a><a href="#/found"${on === 'found' ? ' aria-current="page"' : ''}><span>Found a home</span><small id="fcount"></small></a></nav>`;

const kindLine = k =>
  `${plural(+k.things, 'item', 'items')} found a home, ${plural(+k.people, 'neighbour', 'neighbours')} helped`;
// the small number on the "Found a home" tab
const showCount = k => {
  const el = $('#fcount');
  if (el && k && +k.things) el.textContent = +k.things;
};
const foundCount = async () => showCount((await db.rpc('kindness', { land })).data);

const foundCard = r => {
  const src = photoUrl(r.photo),
    given = r.status === 'given';
  const body = `<div class="ph">${src ? `<img loading="lazy" alt="" src="${esc(src)}">` : `<span class="noimg">${icon(r.category)}</span>`}<span class="state ${given ? 'home' : 'way'}">${given ? 'Given' : 'On its way'}</span></div>
  <div class="body"><h3>${esc(r.title)}</h3><div class="meta">${icon('pin')}<span>${esc(r.city)}, ${ago(r.at)}</span></div>${r.need ? `<div class="meta">${icon('heart')}<span>Answered a need</span></div>` : ''}</div>`;
  return given ? `<div class="card still">${body}</div>` : `<a class="card" href="#/item/${+r.id}">${body}</a>`;
};
function found() {
  view(`<div class="hometop"><h1>Found a home in ${esc(landThe())}</h1><p>Good things, passed on. We never show who gave or who received.</p></div>
 ${homeTabs('found')}<p class="fsum" id="fsum"></p>
  <div class="grid" id="flist">${'<div class="skel"></div>'.repeat(4)}</div>`);
  db.rpc('kindness', { land }).then(({ data: k }) => {
    const el = $('#flist');
    if (!el) return;
    showCount(k);
    if (k && +k.things) $('#fsum').textContent = kindLine(k);
    el.innerHTML =
      (k?.rows || []).map(foundCard).join('') ||
      `<div style="grid-column:1/-1">${emptyState('The first one is still waiting', 'When a giver chooses someone, the item shows here.', '')}</div>`;
  });
}
