// Things that found someone: one line on the home page, and the "Found a home" tab.
// The database sends no names and no areas, so nobody can be recognised as a receiver.
'use strict';
const homeTabs = on =>
  `<nav class="segs" aria-label="Items"><a href="#/"${on === 'free' ? ' aria-current="page"' : ''}>Free items</a><a href="#/found"${on === 'found' ? ' aria-current="page"' : ''}>Found a home</a></nav>`;

const kindLine = k =>
  `${plural(+k.things, 'item', 'items')} found a home, ${plural(+k.people, 'neighbour', 'neighbours')} helped`;
// one quiet line on the home page, hidden until the first item found someone
async function kindness() {
  const { data: k } = await db.rpc('kindness', { land });
  const el = $('#kind');
  if (el && k && +k.things)
    el.innerHTML = `<a class="kline" href="#/found">${icon('heart')}<span class="grow">${kindLine(k)}</span>${icon('next')}</a>`;
}

const foundCard = r => {
  const src = photoUrl(r.photo),
    given = r.status === 'given';
  const body = `<div class="ph">${src ? `<img loading="lazy" alt="" src="${esc(src)}">` : `<span class="noimg">${icon(r.category)}</span>`}<span class="state ${given ? 'home' : 'way'}">${given ? 'Given' : 'On its way'}</span></div>
  <div class="body"><h3>${esc(r.title)}</h3><div class="meta">${icon('pin')}<span>${esc(r.city)}, ${ago(r.at)}</span></div>${r.need ? `<div class="meta">${icon('heart')}<span>Answered a need</span></div>` : ''}</div>`;
  return given ? `<div class="card still">${body}</div>` : `<a class="card" href="#/item/${+r.id}">${body}</a>`;
};
function found() {
  view(`${homeTabs('found')}<div class="foundtop"><h1 class="t-page">Found a home in ${esc(landThe())}</h1>
  <p class="sub">Things neighbours passed on to each other. We never show who gave or who received, out of respect for both.</p><p class="fsum" id="fsum"></p></div>
  <div class="grid" id="flist">${'<div class="skel"></div>'.repeat(4)}</div>
  <section class="strip"><div class="txt"><strong>Have something you don't use?</strong><p class="sub">Give it to someone who needs it. It takes a minute.</p><a class="btn sm" href="#/give">${icon('plus')}Give an item</a></div></section>`);
  db.rpc('kindness', { land }).then(({ data: k }) => {
    const el = $('#flist');
    if (!el) return;
    if (k && +k.things) $('#fsum').textContent = kindLine(k);
    el.innerHTML =
      (k?.rows || []).map(foundCard).join('') ||
      `<div style="grid-column:1/-1">${emptyState('The first one is still waiting', 'When a giver chooses someone, the item shows here.', '')}</div>`;
  });
}
