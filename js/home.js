// Welcome screens, the Quran and Hadith slider, and the home page.
'use strict';
function onboarding() {
  if (store.get('freelo-onb')) return;
  if (user) {
    store.set('freelo-onb', '1');
    return;
  }
  const pages = [
    [
      PEOPLE(),
      'Give what you don\u2019t use',
      `Neighbours across ${esc(landThe())} pass on things they no longer need. Everything is free.`,
    ],
    [
      CHAT_SCENE(),
      'Ask, chat, pick up',
      'Ask for an item. When the giver chooses you, a private chat opens to plan the pickup. You start with 3 points. Asking uses one, and giving earns more.',
    ],
    [
      SAFE_SCENE(),
      'Safe and respectful',
      'Meet in a public place, never send money, and check items yourself. Nobody has to explain why they need something.',
    ],
  ];
  const o = document.createElement('div');
  o.className = 'onb';
  o.setAttribute('role', 'dialog');
  o.setAttribute('aria-modal', 'true');
  o.setAttribute('aria-label', 'Welcome to Freelo');
  o.innerHTML = `<button class="lang-onb" data-lang type="button"><span class="l-ur" lang="ur">اردو</span><span class="l-en" lang="en">English</span></button><button class="skip-onb" type="button">Skip</button><div class="pages">${pages.map((p, n) => `<section class="pg"${n ? ' aria-hidden="true"' : ''}>${p[0]}<h2>${p[1]}</h2><p>${p[2]}</p></section>`).join('')}</div>
  <div class="bottom"><div class="odots">${pages.map((_, n) => `<i${n ? '' : ' class="on"'}></i>`).join('')}</div><button class="btn" id="onx" type="button">Next</button></div>`;
  document.body.append(o);
  document.body.style.overflow = 'hidden';
  let i = 0;
  const done = () => {
    store.set('freelo-onb', '1');
    o.remove();
    document.body.style.overflow = '';
  };
  const show = n => {
    i = n;
    $$('.pg', o).forEach((p, k) => {
      p.style.transform = `translateX(-${i * 100}%)`;
      p.setAttribute('aria-hidden', k !== i);
    });
    $$('.odots i', o).forEach((d, k) => d.classList.toggle('on', k === i));
    $('#onx').textContent = i === pages.length - 1 ? 'Start' : 'Next';
  };
  $('#onx').onclick = () => (i < pages.length - 1 ? show(i + 1) : done());
  $('.skip-onb', o).onclick = done;
  let x0 = null;
  o.addEventListener(
    'touchstart',
    e => {
      x0 = e.touches[0].clientX;
    },
    { passive: true },
  );
  o.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (dx < -40 && i < pages.length - 1) show(i + 1);
    if (dx > 40 && i) show(i - 1);
    x0 = null;
  });
  $('#onx').focus();
}

// Quran and Hadith slider (kept quiet: nothing animates above or around it)
function sliderHtml() {
  const words = givingWords();
  return `<section class="slider${faith() ? '' : ' plain'}" aria-roledescription="carousel" aria-label="Words about giving" id="slider">
  <div class="slides" id="slides">${words
    .map(
      (
        s,
        n,
      ) => `<div class="slide" role="group" aria-roledescription="slide" aria-label="${n + 1} of ${words.length}"${n ? ' aria-hidden="true"' : ''}>
   ${s.kind ? `<div class="kind">${s.kind === 'Quran' ? 'From the Holy Quran' : 'From the Hadith'}</div>` : ''}
   ${s.ar ? `<div class="ar" lang="ar">${s.ar}</div>` : ''}<p class="mean">${esc(s.mean)}</p>${s.ref ? `<div class="ref">${esc(s.ref)}</div>` : ''}</div>`,
    )
    .join('')}</div>
  <div class="ctl"><div class="dots">${words.map((_, n) => `<button type="button" data-go="${n}" aria-label="Show ${n + 1}"${n ? '' : ' aria-current="true"'}></button>`).join('')}</div>
   <button class="arrow" type="button" data-step="-1" aria-label="Previous">${icon('back')}</button><button class="arrow" type="button" data-step="1" aria-label="Next">${icon('next')}</button></div></section>`;
}
function startSlider() {
  const box = $('#slider');
  if (!box) return;
  const total = givingWords().length;
  let i = Math.floor(Date.now() / 864e5) % total,
    paused = false;
  const show = n => {
    if (!box.isConnected) return;
    i = (n + total) % total;
    $('#slides').style.transform = `translateX(-${i * 100}%)`;
    const cur = $$('.slide', box)[i];
    if (cur) $('#slides').style.height = cur.offsetHeight + 'px';
    $$('.slide', box).forEach((s, k) => s.setAttribute('aria-hidden', k !== i));
    $$('[data-go]', box).forEach((d, k) => d.toggleAttribute('aria-current', k === i));
  };
  show(i);
  addEventListener('resize', () => show(i), { passive: true });
  document.fonts?.ready.then(() => show(i));
  $$('[data-go]', box).forEach(d => (d.onclick = () => show(+d.dataset.go)));
  $$('[data-step]', box).forEach(d => (d.onclick = () => show(i + +d.dataset.step)));
  box.onmouseenter = box.onfocusin = () => (paused = true);
  box.onmouseleave = box.onfocusout = () => (paused = false);
  let x0 = null;
  box.addEventListener(
    'touchstart',
    e => {
      x0 = e.touches[0].clientX;
      paused = true;
    },
    { passive: true },
  );
  box.addEventListener('touchend', e => {
    if (x0 !== null) {
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1));
    }
    x0 = null;
    paused = false;
  });
  if (!calm())
    slideTimer = setInterval(() => {
      if (!paused && !document.hidden) show(i + 1);
    }, 9000);
}

// Browse
const PAGE = 24;
function browse() {
  view(`<section id="asks" class="asks">${asksHtml('<div class="askcard wait"></div>'.repeat(3))}</section>
 <div id="sitenote"></div>
 ${backLand()}
 <div id="nudge"></div>
 <div id="alertask"></div>
 <div class="cats" role="group" aria-label="Category">${['', ...CATS].map(c => `<button type="button" class="cat" data-cat="${esc(c)}" aria-pressed="${filters.cat === c}"><span class="ci">${icon(c || 'all')}</span>${c || 'Everything'}</button>`).join('')}</div>
 ${homeTabs('free')}
 <div class="listhead"><h1>Free in ${esc(city || landThe())}</h1><div class="ctl">
  ${city && areasOf(city).length ? `<select id="ar" aria-label="Area"><option value="">All areas</option>${opts(areasOf(city), filters.area)}</select>` : ''}
  <button type="button" class="icon-btn sbtn" id="sb" aria-label="Search items" aria-expanded="${!!filters.q}" aria-controls="sf">${icon('search')}</button>
  <select id="so" aria-label="Sort"><option value="new"${filters.sort === 'new' ? ' selected' : ''}>Newest</option><option value="soon"${filters.sort === 'soon' ? ' selected' : ''}>Leaving soon</option></select></div></div>
 <form class="search" id="sf" role="search" hidden>${icon('search')}<input id="q" type="search" maxlength="60" placeholder="Search free items" value="${esc(filters.q)}" aria-label="Search items" enterkeyhint="search"></form>
 <div class="chips citychips" id="cc" role="group" aria-label="City"></div>
 <div class="grid" id="list">${'<div class="skel"></div>'.repeat(4)}</div><div class="more" id="more"></div><div id="near"></div>
 <section class="strip" aria-label="Give an item"><div class="mini">${PEOPLE()}</div><div class="txt"><strong>Have something you don't use?</strong><p class="sub">${city ? `Give it to a neighbour in ${esc(city)}. It takes a minute.` : 'Give it to someone who needs it. It takes a minute.'}</p><a class="btn sm" href="#/give">${icon('plus')}Give an item</a></div></section>
 <div id="ptcard"></div>
 <div id="instslot"></div>
 <section class="words"><h2 class="t-sec">Words about giving</h2>${sliderHtml()}</section>
 ${contactCard()}
 <section class="how"><h2 class="t-sec">How Freelo works</h2><ol>
  <li><b>Post a photo</b><small>Takes a minute and costs nothing</small></li>
  <li><b>Neighbours ask</b><small>You choose who gets it, no reasons needed</small></li>
  <li><b>Chat and meet</b><small>Agree a public place and hand it over</small></li></ol>
  <p class="safeline">${icon('shield')}<span>Names stay hidden until someone is chosen. Meet in public, in daylight, and never send money in advance.</span></p></section>`);
  startSlider();
  paintInstall();
  siteNote();
  cityChips('items');
  homeNeeds();
  pointsCard();
  foundCount();
  // one reminder at a time: something to do comes before turning on alerts
  nudges().then(any => any || alertLine());
  const form = $('#sf');
  form.hidden = !filters.q;
  // the search box stays closed until someone taps the small search icon
  $('#sb').onclick = () => {
    form.hidden = !form.hidden;
    $('#sb').setAttribute('aria-expanded', !form.hidden);
    if (!form.hidden) return $('#q').focus();
    if (!filters.q) return;
    filters.q = $('#q').value = '';
    load();
  };
  $('#q').addEventListener('search', () => {
    if ($('#q').value || !filters.q) return;
    filters.q = '';
    load();
  });
  $('#golandb')?.addEventListener('click', () => chooseLand(homeLand()));
  form.onsubmit = e => {
    e.preventDefault();
    filters.q = $('#q').value.trim().slice(0, 60);
    $('#q').blur();
    load();
  };
  for (const [id, key] of [
    ['ar', 'area'],
    ['so', 'sort'],
  ])
    $('#' + id)?.addEventListener('change', e => {
      filters[key] = e.target.value;
      load();
    });
  $$('[data-cat]').forEach(
    b =>
      (b.onclick = () => {
        filters.cat = b.dataset.cat;
        $$('[data-cat]').forEach(x => x.setAttribute('aria-pressed', x === b));
        load();
      }),
  );
  load();
  onboarding();
}
const inLand = q => q.eq('country', land);
const inCity = q => (city ? inLand(q).eq('city', city) : inLand(q));
// what people are asking for: the first thing on the home page
const asksHtml = cards =>
  `<div class="askhead"><div><h2>People are asking for</h2><p>Do you have one of these at home?</p></div><a href="#/needs">See all</a></div><div class="askrow">${cards}</div>`;
async function homeNeeds() {
  const cols = 'id,title,category,city,area,created_at,need_by,big',
    base = () =>
      db
        .from('needs')
        .select(cols)
        .eq('status', 'open')
        .gt('expires_at', new Date().toISOString())
        .order('big') // everyday needs first
        .order('created_at', { ascending: false })
        .limit(10);
  const near = city ? nearTo(city) : [];
  const { data } = await (city ? inLand(base()).in('city', [city, ...near]) : inLand(base()));
  const el = $('#asks');
  if (!el) return;
  if (!data?.length) return (el.hidden = true);
  el.innerHTML = asksHtml(
    data
      .map(
        n =>
          `<a class="askcard" href="#/need/${+n.id}"><span class="ci">${icon(n.category)}</span><b class="title">${esc(n.title)}</b><small class="ameta">${esc(n.area)}, ${esc(n.city)}</small>${byLabel(n)}<span class="have">I have this</span></a>`,
      )
      .join(''),
  );
}
// gentle reminders for the signed-in person: people waiting for an answer, and items that fit their needs
async function nudges() {
  if (!user) return false;
  const { data } = await db.rpc('my_nudges');
  const el = $('#nudge');
  if (!el || !data) return false;
  const rows = [
    ...(data.got || []).map(
      g =>
        `<a class="needline nudge" href="#/chat/${+g.id}">${icon('check')}<span class="grow"><b>Did you get it? Please confirm</b><small class="title">${esc(g.title)}</small></span>${icon('next')}</a>`,
    ),
    ...(data.waiting || []).map(
      w =>
        `<a class="needline nudge" href="#/mine">${icon('clock')}<span class="grow"><b>${plural(+w.n, 'person is', 'people are')} waiting for your answer</b><small class="title">${esc(w.title)}</small></span>${icon('next')}</a>`,
    ),
    ...(data.matches || []).map(
      m =>
        `<a class="needline nudge" href="#/item/${+m.id}">${icon('heart')}<span class="grow"><b>Someone posted what you may need</b><small class="title">${esc(m.title)}</small><small class="ameta">${esc(m.area)}, ${esc(m.city)}</small></span>${icon('next')}</a>`,
    ),
  ];
  if (!rows.length) {
    // nothing urgent: is there a match in another city, or someone who needs what I posted?
    const m = await myMatches();
    if (!el.isConnected) return true;
    if (m.for_me[0]) rows.push(matchLine(m.for_me[0], true));
    else if (m.for_them[0]) rows.push(matchLine(m.for_them[0], false));
  }
  el.innerHTML = rows[0] || '';
  return !!rows[0];
}
async function siteNote() {
  const { data } = await db.rpc('site_notice');
  const el = $('#sitenote');
  if (!el) return;
  const paused = profile?.blocked
    ? `<div class="sitenote stop">${icon('info')}<span>Your account is paused, so you can not post, ask or chat. Email <a href="mailto:freeloglobal@gmail.com">the Freelo team</a> if this is a mistake.</span></div>`
    : '';
  el.innerHTML =
    paused +
    (data && store.get('freelo-note') !== data
      ? `<div class="sitenote">${icon('bell')}<span>${esc(data)}</span><button type="button" id="snx" aria-label="Hide">${icon('x')}</button></div>`
      : '');
  $('#snx')?.addEventListener('click', e => {
    store.set('freelo-note', data);
    e.target.closest('.sitenote').remove();
  });
}
async function load(more = false) {
  filters.page = more ? filters.page + 1 : 0;
  const base = () =>
    db
      .from('items')
      .select('id,title,description,category,area,city,photos,condition,created_at,status,big,checked')
      .in('status', ['available', 'reserved'])
      .eq('hidden', false)
      .gt('expires_at', new Date().toISOString())
      .order('status') // free things first, then the reserved ones
      .order(filters.sort === 'soon' ? 'expires_at' : 'created_at', { ascending: filters.sort === 'soon' });
  const term = cleanTerm(filters.q);
  const pick = q => {
    if (filters.cat) q = q.eq('category', filters.cat);
    if (term) q = q.or(searchFilter(term, 'description'));
    return q;
  };
  let q = pick(inCity(base())).range(filters.page * PAGE, filters.page * PAGE + PAGE - 1);
  if (filters.area) q = q.eq('area', filters.area);
  const here = city,
    near = !more && city && !filters.area ? nearTo(city) : [];
  if (!more && $('#near')) $('#near').innerHTML = '';
  if (near.length)
    pick(inLand(base()))
      .in('city', near)
      .limit(12)
      .then(({ data }) => {
        const n = $('#near');
        if (n && city === here && data?.length)
          n.innerHTML = `<div class="listhead"><h2>Near ${esc(here)}</h2></div><div class="grid">${data.map(i => cardHtml(i, true)).join('')}</div>`;
      });
  let rows;
  try {
    rows = await run(q);
  } catch {
    rows = [];
  }
  const el = $('#list');
  if (!el) return;
  if (term) rows = closest(rows, term, 'description');
  const html = rows.map(i => cardHtml(i, !city)).join('');
  if (more) el.insertAdjacentHTML('beforeend', html);
  else {
    el.innerHTML =
      html ||
      `<div style="grid-column:1/-1">${term ? emptyState('Nobody has posted this yet', 'Ask for it, and we tell you when someone has it. Your name is not shown.', askButton(filters.q)) : emptyState('Nothing here yet', filters.cat || filters.area ? 'Try another category or area.' : 'Be the first in ' + esc(city || landThe()) + ' to give something away.', '<a class="btn" href="#/give">Give an item</a>')}<div id="lands"></div><div id="like"></div></div>`;
    if (!html && term) {
      wireAsk(filters.q);
      const cat = lookFor(term).cat;
      if (cat && !filters.cat)
        inCity(base())
          .eq('category', cat)
          .limit(4)
          .then(({ data }) => {
            const l = $('#like');
            if (l && data?.length)
              l.innerHTML = `<div class="listhead"><h2>Also in ${esc(cat)}</h2></div><div class="grid">${data.map(i => cardHtml(i, !city)).join('')}</div>`;
          });
    }
    if (!html && !city && !term && !filters.cat) busyLands();
  }
  $('#more').innerHTML =
    rows.length === PAGE ? '<button class="btn line" type="button" id="mb">Show more</button>' : '';
  $('#mb')?.addEventListener('click', () => load(true));
}
function cardHtml(i, showCity) {
  const src = photoUrl(i.photos?.[0]);
  return `<a class="card${i.status === 'reserved' ? ' held' : ''}" href="#/item/${+i.id}"><div class="ph">${src ? `<img loading="lazy" alt="" src="${esc(src)}">` : `<span class="noimg">${icon(i.category)}</span>`}${i.status && i.status !== 'available' ? `<span class="state">${i.status === 'reserved' ? 'Reserved' : 'Given'}</span>` : ''}${cardTag(i)}</div>
  <div class="body"><h3>${esc(i.title)}</h3><div class="meta">${icon('pin')}<span>${esc(i.area)}${showCity ? ', ' + esc(i.city) : ''}</span></div><div class="meta">${icon('clock')}<span>${ago(i.created_at)}</span></div></div></a>`;
}
