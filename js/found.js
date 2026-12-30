// Things that found someone: the live counter on the home page, and the "Found a home" tab.
// The database sends no names and no areas, so nobody can be recognised as a receiver.
'use strict';
const homeTabs = on =>
  `<nav class="segs" aria-label="Items"><a href="#/"${on === 'free' ? ' aria-current="page"' : ''}>Free items</a><a href="#/found"${on === 'found' ? ' aria-current="page"' : ''}>Found a home</a></nav>`;

let kindClock = null;
const kindHtml = k => `<div class="kbox">
  <div class="knums">
   <div><b id="k-things">${+k.things}</b><span>${+k.things === 1 ? 'thing found its person' : 'things found their people'}</span></div>
   <div><b id="k-people">${+k.people}</b><span>${+k.people === 1 ? 'neighbour being helped' : 'neighbours being helped'}</span></div>
  </div>
  <div class="ktime"><span>Since the last act of kindness</span>
   <div class="kclock" role="timer" id="k-clock"><span id="k-dbox"><b id="k-d"></b> <i>days</i></span><span><b id="k-h"></b> <i>hours</i></span><span><b id="k-m"></b> <i>min</i></span><span><b id="k-s"></b> <i>sec</i></span></div></div></div>`;

// shows the counter, keeps the clock moving, and asks for new numbers once a minute while the page is open
async function kindness(onRows) {
  clearInterval(kindClock);
  const here = land;
  let last = 0,
    skew = 0,
    seen = '',
    beat = 0;
  const pad = n => String(n).padStart(2, '0');
  const tick = () => {
    if (!$('#k-clock')) return;
    const s = Math.max(0, Math.floor((Date.now() + skew - last) / 1000));
    $('#k-dbox').hidden = s < 86400;
    $('#k-d').textContent = Math.floor(s / 86400);
    $('#k-h').textContent = pad(Math.floor(s / 3600) % 24);
    $('#k-m').textContent = pad(Math.floor(s / 60) % 60);
    $('#k-s').textContent = pad(s % 60);
  };
  const refresh = async () => {
    const { data: k } = await db.rpc('kindness', { land: here });
    const el = $('#kind');
    if (!el || here !== land) return;
    if (!k) return onRows && !seen && onRows([]);
    const now = JSON.stringify([k.things, k.people, k.last, k.rows]);
    if (now === seen) return;
    seen = now;
    last = +new Date(k.last);
    skew = new Date(k.now) - Date.now();
    el.hidden = !+k.things;
    el.innerHTML = +k.things ? kindHtml(k) : '';
    tick();
    onRows?.(k.rows || []);
  };
  await refresh();
  const box = $('#kind');
  if (!box || here !== land) return;
  clearInterval(kindClock);
  const mine = (kindClock = setInterval(() => {
    if (!box.isConnected) return clearInterval(mine);
    if (document.hidden) return;
    tick();
    if (++beat % 60 === 0) refresh();
  }, 1000));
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
  <p class="sub">Things neighbours passed on to each other. We never show who gave or who received, out of respect for both.</p></div>
  <section id="kind" hidden></section>
  <div class="grid" id="flist">${'<div class="skel"></div>'.repeat(4)}</div>
  <section class="strip"><div class="txt"><strong>Have something you don't use?</strong><p class="sub">Give it to someone who needs it. It takes a minute.</p><a class="btn sm" href="#/give">${icon('plus')}Give an item</a></div></section>`);
  kindness(rows => {
    const el = $('#flist');
    if (el)
      el.innerHTML =
        rows.map(foundCard).join('') ||
        `<div style="grid-column:1/-1">${emptyState('The first one is still waiting', 'When a giver chooses someone, the item shows here.', '')}</div>`;
  });
}
