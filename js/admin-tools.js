// More admin tools: traffic, safety, one person's page, corrections and backups. Loaded only for the admin.
'use strict';

const PROVINCES = {
  PB: 'Punjab',
  SD: 'Sindh',
  KP: 'Khyber Pakhtunkhwa',
  BA: 'Balochistan',
  IS: 'Islamabad',
  GB: 'Gilgit-Baltistan',
  JK: 'Azad Kashmir',
  TA: 'Tribal areas',
};
const SOURCES = {
  direct: 'Opened directly',
  whatsapp: 'WhatsApp',
  facebook: 'Facebook',
  instagram: 'Instagram',
  reddit: 'Reddit',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  twitter: 'X (Twitter)',
  google: 'Google search',
  bing: 'Bing search',
};
const PAGES = {
  home: 'Home',
  item: 'An item',
  needs: 'Needs list',
  need: 'A need',
  give: 'Give an item',
  ask: 'Ask for something',
  chats: 'Chats',
  chat: 'A chat',
  mine: 'My stuff',
  profile: 'Profile',
  rules: 'Rules',
  why: 'Why we give',
  other: 'Other',
};
const countryName = code => {
  if (!/^[A-Z]{2}$/.test(code)) return 'Not known';
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) || code;
  } catch {
    return code;
  }
};
const sourceName = s => (s.startsWith('link.') ? `Your link: ${s.slice(5)}` : SOURCES[s] || s);
const card = (title, body, note = '') =>
  `<section class="settings pad"><h2 class="t-sec">${title}</h2>${note ? `<p class="sub">${note}</p>` : ''}${body}</section>`;

// ---- handovers: who gives, who was chosen, and what happens next
const MAILS = {
  chosen: 'You were chosen',
  offer: 'Offer',
  yes: 'They said yes',
  reserved: 'Reserved',
  remind_giver: 'Reminder to giver',
  remind_taker: 'Reminder to receiver',
  done_giver: 'Thank you to giver',
  done_taker: 'Thank you to receiver',
};
const STEP = {
  way: ['', 'On its way'],
  late: ['no', 'Late, not marked as given'],
  offer: ['wait', 'Offer, waiting for a yes'],
  given: ['done', 'Given'],
};
const CWHY = {
  delivery: 'Delivery problem',
  noreply: 'The other person did not reply',
  mind: 'Changed their mind',
  unsafe: 'Felt unsafe',
  missed: 'The other person did not come',
  other: 'Something else',
  none: 'No reason given',
};
async function adHand(el, more = false) {
  if (!more) adminView.hoff = 0;
  if (adminView.hf === 'cancelled') return adCancels(el, more);
  const d = await run(db.rpc('admin_handovers', { filter: adminView.hf, q: adminView.hq, off: adminView.hoff }));
  if (!el.isConnected) return;
  const when = t =>
    new Date(t).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  const person = (role, name, email, city, alerts, id) =>
    `<div class="hperson"><small>${role}</small><b>${esc(name)}</b><span class="cut">${esc(email)}</span><small>${city ? esc(city) + ', ' : ''}alerts ${alerts ? 'on' : 'off'}</small><button type="button" class="linkbtn" data-person="${esc(id)}">Details</button></div>`;
  const rows = d.rows
    .map(h => {
      const src = photoUrl(h.photo),
        [cls, step] = STEP[h.step] || STEP.way;
      const steps = [
        h.step === 'offer' ? `Offered ${when(h.asked_at)}` : `Chosen ${when(h.accepted_at)}`,
        h.step === 'offer' ? '' : h.taker_seen_at ? 'Receiver opened the chat' : 'Receiver has not opened the chat yet',
        +h.messages ? plural(+h.messages, 'chat message', 'chat messages') : 'No chat messages yet',
        h.courier
          ? h.sent_at
            ? `Sent by courier ${when(h.sent_at)}`
            : 'By courier, not sent yet'
          : h.pickup_at
            ? `Pickup ${when(h.pickup_at)}`
            : h.step === 'given' || h.step === 'offer'
              ? ''
              : 'No pickup time set',
        h.given_at ? `Given ${when(h.given_at)}` : '',
        h.got_at ? 'Receiver confirmed' : h.step === 'given' ? 'Receiver has not confirmed yet' : '',
        +h.waiting ? `${plural(+h.waiting, 'more person', 'more people')} waiting` : '',
      ].filter(Boolean);
      return `<div class="row giverow hand"><div class="rhead">${src ? `<img class="thumb" alt="" src="${esc(src)}">` : `<span class="thumb">${icon(h.category)}</span>`}<div class="grow"><a class="title" href="#/item/${+h.item}">${esc(h.title)}</a><div class="pills"><span class="pill ${cls}">${step}</span>${h.need ? '<span class="pill">For a need</span>' : ''}</div><div class="small">${esc(h.area)}, ${esc(h.city)}, ${esc(landName(h.country))}</div></div></div>
   <div class="hpair">${person('Giver', h.giver, h.giver_email, h.giver_city, h.giver_alerts, h.giver_id)}<span class="harrow">${icon('next')}</span>${person(h.step === 'offer' ? 'Offered to' : 'Receiver', h.taker, h.taker_email, h.taker_city, h.taker_alerts, h.taker_id)}</div>
   <ul class="hsteps">${steps.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
   <div class="small"><b>Emails:</b> ${h.mails.length ? h.mails.map(m => `${MAILS[m.kind] || 'Email'} ${m.at ? '(sent ' + when(m.at) + ')' : '(waiting)'}`).join(', ') : 'none'}</div>
   <div class="acts"><button type="button" class="btn sm line" data-do="user_warn" data-x="${esc(h.giver_id)}">Message giver</button><button type="button" class="btn sm line" data-do="user_warn" data-x="${esc(h.taker_id)}">Message receiver</button><button type="button" class="btn sm soft" data-hist="item:${+h.item}" data-t="${esc(h.title)}">All requests</button>${h.item_status === 'reserved' ? `<button type="button" class="linkbtn" data-free="${+h.item}">Cancel handover</button>` : ''}</div></div>`;
    })
    .join('');
  if (more) $('#pl').insertAdjacentHTML('beforeend', rows);
  else {
    el.innerHTML = `<form class="search" id="as">${icon('search')}<input id="aq" type="search" maxlength="60" placeholder="Item, name, email or city" value="${esc(adminView.hq)}" aria-label="Search handovers"><button class="btn sm">Search</button></form>
   ${handChips(d.counts)}<div id="pl">${rows || emptyState('Nothing here', adminView.hf === 'late' ? 'Every handover is on time.' : 'When a giver chooses someone, you see both people here.')}</div><div class="more" id="pm"></div>`;
    $$('[data-f]', el).forEach(
      b =>
        (b.onclick = () => {
          adminView.hf = b.dataset.f;
          adHand(el);
        }),
    );
    $('#as').onsubmit = e => {
      e.preventDefault();
      adminView.hq = $('#aq').value.trim();
      adHand(el);
    };
  }
  $('#pm').innerHTML = d.rows.length === 30 ? '<button type="button" class="btn line" id="pmb">Show more</button>' : '';
  $('#pmb')?.addEventListener('click', () => {
    adminView.hoff += 30;
    adHand(el, true);
  });
  $$('[data-free]', el).forEach(b => (b.onclick = () => cancelHandover(+b.dataset.free, () => adHand(el))));
  wirePeople(el);
  wireHist(el);
  wireActs(el, () => adHand(el));
}
const handChips = counts =>
  `<div class="chips">${[
    ['way', 'On the way'],
    ['late', 'Late'],
    ['offer', 'Offers'],
    ['given', 'Given'],
    ['all', 'All'],
    ['cancelled', 'Cancelled'],
  ]
    .map(
      ([v, n]) =>
        `<button type="button" data-f="${v}" aria-pressed="${adminView.hf === v}">${n}${counts && v in counts ? ` <small>${+counts[v]}</small>` : ''}</button>`,
    )
    .join('')}</div>`;
// cancelled handovers and the reason people picked
async function adCancels(el, more) {
  const d = await run(db.rpc('admin_cancels', { q: adminView.hq, off: adminView.hoff }));
  if (!el.isConnected || adminView.hf !== 'cancelled') return;
  const side = (role, name, email, town, alerts, id) =>
    `<div class="hperson"><small>${role}</small><b>${esc(name)}</b><span class="cut">${esc(email)}</span><small>${town ? esc(town) + ', ' : ''}alerts ${alerts ? 'on' : 'off'}</small><button type="button" class="linkbtn" data-person="${esc(id)}">Details</button></div>`;
  const rows = d.rows
    .map(c => {
      const src = photoUrl(c.photo),
        when = new Date(c.at).toLocaleString([], {
          day: 'numeric',
          month: 'short',
          hour: 'numeric',
          minute: '2-digit',
        }),
        by = { giver: 'Giver', taker: 'Receiver', team: 'Freelo team' }[c.by_who];
      return `<div class="row giverow hand"><div class="rhead">${src ? `<img class="thumb" alt="" src="${esc(src)}">` : `<span class="thumb">${icon(c.category)}</span>`}<div class="grow">${c.city ? `<a class="title" href="#/item/${+c.item}">${esc(c.title)}</a>` : `<b class="title">${esc(c.title)} (deleted)</b>`}<div class="pills"><span class="pill no">${CWHY[c.why] || CWHY.none}</span>${c.courier ? '<span class="pill">By courier</span>' : ''}</div><div class="small">Cancelled by ${by}, ${when}</div></div></div>
   ${c.note ? `<div class="msg">${esc(c.note)}</div>` : ''}
   <div class="hpair">${side('Giver', c.giver, c.giver_email, c.giver_city, c.giver_alerts, c.giver_id)}<span class="harrow">${icon('next')}</span>${side('Receiver', c.taker, c.taker_email, c.taker_city, c.taker_alerts, c.taker_id)}</div>
   <div class="acts"><button type="button" class="btn sm line" data-do="user_warn" data-x="${esc(c.giver_id)}">Message giver</button><button type="button" class="btn sm line" data-do="user_warn" data-x="${esc(c.taker_id)}">Message receiver</button></div></div>`;
    })
    .join('');
  if (more) $('#pl').insertAdjacentHTML('beforeend', rows);
  else {
    const sums = Object.entries(d.why).sort((a, b) => b[1] - a[1]);
    el.innerHTML = `<form class="search" id="as">${icon('search')}<input id="aq" type="search" maxlength="60" placeholder="Item, name, email or city" value="${esc(adminView.hq)}" aria-label="Search handovers"><button class="btn sm">Search</button></form>
   ${handChips({ cancelled: d.total })}${sums.length ? `<ul class="hsteps">${sums.map(([k, n]) => `<li>${CWHY[k] || CWHY.none}: ${+n}</li>`).join('')}</ul>` : ''}<div id="pl">${rows || emptyState('Nothing here', 'When a handover is cancelled, you see the reason here.')}</div><div class="more" id="pm"></div>`;
    $$('[data-f]', el).forEach(
      b =>
        (b.onclick = () => {
          adminView.hf = b.dataset.f;
          adHand(el);
        }),
    );
    $('#as').onsubmit = e => {
      e.preventDefault();
      adminView.hq = $('#aq').value.trim();
      adHand(el);
    };
  }
  $('#pm').innerHTML = d.rows.length === 30 ? '<button type="button" class="btn line" id="pmb">Show more</button>' : '';
  $('#pmb')?.addEventListener('click', () => {
    adminView.hoff += 30;
    adHand(el, true);
  });
  wirePeople(el);
  wireActs(el, () => adHand(el));
}
async function cancelHandover(item, after) {
  const why = await askWhy(
    'Cancel this handover?',
    'The chat closes and the item shows to everyone again. Both people are told.',
    'Cancel handover',
    true,
    false,
    'CANCEL',
  );
  if (why !== null)
    adminFix({ act: 'item_release', target: String(item), reason: why || null }, 'Handover cancelled', after);
}

// ---- the whole world on one page
const FEED = {
  item: ['gift', 'posted'],
  need: ['hand', 'asks for'],
  person: ['user', 'joined Freelo'],
  asked: ['heart', 'asked to get'],
  chosen: ['check', 'was chosen for'],
};
async function adWorld(el) {
  const w = await run(db.rpc('admin_world'));
  if (!el.isConnected) return;
  const name = k => (k === '?' ? 'Country not chosen yet' : LANDS.includes(k) ? landName(k) : countryName(k));
  const sum = k => w.lands.reduce((n, l) => n + +l[k], 0);
  const lands = w.lands.filter(l => l.k !== '?').length;
  el.innerHTML = `<div class="stats"><div class="stat plain"><b>${lands}</b><span>${lands === 1 ? 'Country' : 'Countries'}</span></div><div class="stat plain"><b>${sum('people')}</b><span>People</span></div><div class="stat plain"><b>${sum('items')}</b><span>Items available</span></div><div class="stat plain"><b>${sum('needs')}</b><span>Open needs</span></div></div>
  ${card(
    'Countries',
    w.lands
      .map(
        l =>
          `<div class="worldrow"><div class="grow"><b>${esc(name(l.k))}</b><small>${plural(+l.people, 'person', 'people')}${+l.fresh ? ` (${+l.fresh} new this week)` : ''}, ${plural(+l.items, 'item', 'items')}, ${+l.reserved} reserved, ${+l.given} given, ${plural(+l.needs, 'need', 'needs')}</small></div><div class="acts">${l.k === '?' ? '' : `<button type="button" class="btn sm line" data-w="posts:item:${esc(l.k)}">Items</button><button type="button" class="btn sm line" data-w="posts:need:${esc(l.k)}">Needs</button>`}<button type="button" class="btn sm soft" data-w="people:all:${esc(l.k)}">People</button></div></div>`,
      )
      .join('') || '<p class="sub">Nobody yet.</p>',
  )}
  ${card(
    'What is happening now',
    w.feed
      .map(f => {
        const [ic, verb] = FEED[f.kind] || ['info', ''];
        return `<div class="feedrow">${icon(ic)}<div class="grow"><span><b>${esc(f.name)}</b> ${verb} ${f.id ? `<a href="#/${f.kind === 'need' ? 'need' : 'item'}/${+f.id}">${esc(f.title)}</a>` : ''}</span><small>${f.city ? esc(f.city) + ', ' : ''}${esc(name(f.country || '?'))}, ${ago(f.at)}</small></div></div>`;
      })
      .join('') || '<p class="sub">Nothing yet.</p>',
    'The last 40 things from every country.',
  )}`;
  $$('[data-w]', el).forEach(
    b =>
      (b.onclick = () => {
        const [t, a, c] = b.dataset.w.split(':');
        adminView.land = c;
        adminView.tab = t;
        if (t === 'posts') Object.assign(adminView, { kind: a, filter: 'all', q: '' });
        else Object.assign(adminView, { pf: 'all', pq: '' });
        admin();
      }),
  );
}

// ---- traffic
async function adTraffic(el) {
  const days = adminView.days;
  const t = await run(db.rpc('admin_traffic', { days }));
  if (!el.isConnected) return;
  const change = (now, before) => {
    if (!+before) return '';
    const p = Math.round(((now - before) / before) * 100);
    return `<small class="${p < 0 ? 'down' : 'up'}">${p < 0 ? 'Down' : 'Up'} ${Math.abs(p)}%</small>`;
  };
  const tile = (n, label, extra = '') => `<div class="stat plain"><b>${n}</b><span>${label}</span>${extra}</div>`;
  const list = (rows, name) => rows.map(r => ({ label: name(r), n: r.n }));
  const range = [
    [1, 'Today'],
    [7, '7 days'],
    [30, '30 days'],
    [90, '90 days'],
  ];
  const steps = [
    { label: 'Visitors', n: t.visitors },
    { label: 'Joined Freelo', n: t.joined },
    { label: 'Asked for an item', n: t.askers },
    { label: 'Were chosen', n: t.chosen },
    { label: 'Got the item', n: t.given },
  ];
  el.innerHTML = `<div class="chips">${range.map(([n, s]) => `<button type="button" data-days="${n}" aria-pressed="${n === days}">${s}</button>`).join('')}</div>
   ${t.since ? '' : `<div class="sitenote">${icon('info')}<span>Counting has just started. Numbers show here as people open Freelo.</span></div>`}
   <div class="stats">${tile(+t.now, 'Here now (last 5 minutes)')}${tile(+t.visitors, 'Visitors', change(+t.visitors, +t.visitors_before))}${tile(+t.views, 'Pages opened', change(+t.views, +t.views_before))}${tile(+t.joined, 'New people joined')}</div>
   ${
     days > 1
       ? card(
           'Visitors and pages opened',
           `${legend([
             { name: 'Visitors', color: INK.green },
             { name: 'Pages opened', color: INK.amber },
           ])}<div class="chart" id="tl"></div>${asTable(
             ['Day', 'Visitors', 'Pages opened', 'Joined'],
             [...t.series].reverse().map(s => [s.d, s.visitors, s.views, s.joined]),
           )}`,
         )
       : ''
   }
   <div class="twocol">
   ${card(
     'Countries',
     barList(
       list(t.countries, r => countryName(r.k)),
       { total: +t.visitors },
     ),
   )}
   ${card('Provinces of Pakistan', barList(list(t.regions, r => PROVINCES[r.k] || r.k)))}
   ${card('Cities', barList(t.cities.map(r => ({ label: r.k, n: r.n, note: r.c === 'PK' ? '' : countryName(r.c) }))), 'About right, not exact. Mobile internet often shows the city of the phone company.')}
   ${card(
     'Where people come from',
     barList(
       list(t.sources, r => sourceName(r.k)),
       { total: +t.visitors },
     ),
     'WhatsApp often hides itself, so it can count as opened directly.',
   )}
   ${card('Busy hours', '<div id="th"></div>', 'Pakistan time. Post and share when most people are here.')}
   ${card('How far people go', barList(steps), 'From opening Freelo to getting an item.')}
   ${card(
     'Most viewed items',
     barList(
       t.top.map(r => ({ label: r.k, n: r.n, href: '#/item/' + +r.id, note: plural(+r.asks, 'request', 'requests') })),
       { empty: 'No item was opened yet.' },
     ),
   )}
   ${card(
     'Pages',
     barList(
       list(t.pages, r => PAGES[r.k] || r.k),
       { total: +t.views },
     ),
   )}
   ${card(
     'Phones and computers',
     barList(
       list(t.devices, r => r.k),
       { total: +t.visitors },
     ),
   )}
   ${card(
     'Language',
     barList(
       list(t.langs, r => (r.k === 'ur' ? 'Urdu' : 'English')),
       { total: +t.visitors },
     ),
   )}
   </div>
   <form class="settings pad" id="lk"><h2 class="t-sec">Make a link you can count</h2><p class="sub">Give each group its own link, then see here which one brings people.</p>
    <label class="f" for="lkn">Name of the group or person</label><input id="lkn" maxlength="20" placeholder="For example: society-group" autocapitalize="off">
    <div class="actions"><button class="btn">Copy link</button></div></form>
   <p class="small">A person who comes on two days counts two times, because Freelo does not follow people. Your own visits and robots are not counted. Visits are deleted after 90 days.</p>`;
  $$('[data-days]', el).forEach(
    b =>
      (b.onclick = () => {
        adminView.days = +b.dataset.days;
        adTraffic(el).catch(() => {});
      }),
  );
  if (days > 1)
    lineChart(
      $('#tl'),
      t.series.map(s => s.d),
      [
        { name: 'Visitors', color: INK.green, values: t.series.map(s => +s.visitors) },
        { name: 'Pages opened', color: INK.amber, values: t.series.map(s => +s.views) },
      ],
    );
  hourChart($('#th'), t.hours.map(Number));
  $('#lk').onsubmit = async e => {
    e.preventDefault();
    const name = $('#lkn')
      .value.trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
    if (!name) return toast('Write a name with English letters');
    const url = SHARE + '?from=' + name;
    try {
      await navigator.clipboard.writeText(url);
      toast('Link copied: ' + url);
    } catch {
      toast(url);
    }
  };
}

// ---- overview extras
async function adExtra(el) {
  const s = await run(db.rpc('admin_insights'));
  if (!el.isConnected) return;
  const jobs = [
    ...s.waiting.map(
      w =>
        `<button type="button" class="setrow" data-hist="item:${+w.id}" data-t="${esc(w.title)}">${icon('clock')}<span class="grow"><b>${plural(+w.n, 'person is', 'people are')} waiting for ${esc(w.title)}</b><small>First request ${ago(w.since)}. The giver has not answered.</small></span>${icon('next')}</button>`,
    ),
    ...s.heavy.map(
      h =>
        `<button type="button" class="setrow" data-person="${esc(h.id)}">${icon('user')}<span class="grow"><b>${esc(h.name)} asks a lot</b><small>${plural(+h.asks, 'request', 'requests')} and ${+h.got} received in 30 days</small></span>${icon('next')}</button>`,
    ),
  ];
  const off = [
    ['posts_on', 'New posts'],
    ['asks_on', 'New requests'],
    ['chats_on', 'Chat'],
  ].filter(([k]) => !s.rules[k]);
  el.innerHTML = `${off.length ? `<div class="sitenote stop">${icon('info')}<span>${off.map(o => o[1]).join(', ')} paused by you. Turn on again in Safety.</span></div>` : ''}
   ${jobs.length ? `<h2 class="t-sec" style="margin-top:20px">Worth a look</h2><div class="settings">${jobs.join('')}</div>` : ''}
   <div class="twocol">${card('Given and needed, by type', pairList(s.cats), 'A long amber bar means people need this. Ask for these items when you share Freelo.')}
   ${card('Given and needed, by city', pairList(s.cities))}
   ${card('People by country', barList((s.lands || []).map(r => ({ label: r.k === '?' ? 'Not chosen yet' : landName(r.k), n: r.people, note: `${plural(+r.items, 'item', 'items')}, ${plural(+r.needs, 'need', 'needs')}` }))))}</div>`;
  wireHist(el);
  wirePeople(el);
}

// ---- safety
function toCsv(rows) {
  if (!rows.length) return '';
  const cols = Object.keys(rows[0]);
  const cell = v => {
    let s = v === null || v === undefined ? '' : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // a sheet must not run it as a formula
    return '"' + s.replace(/"/g, '""') + '"';
  };
  return '\ufeff' + [cols, ...rows.map(r => cols.map(c => r[c]))].map(r => r.map(cell).join(',')).join('\r\n');
}
async function adSafety(el) {
  const s = await run(db.rpc('admin_insights'));
  if (!el.isConnected) return;
  const r = s.rules;
  const h = s.health;
  const mb = n => (n / 1048576 < 10 ? (n / 1048576).toFixed(1) : Math.round(n / 1048576)) + ' MB';
  const SW = [
    ['posts_on', 'New posts', 'People can post items and needs'],
    ['asks_on', 'New requests', 'People can ask for items'],
    ['chats_on', 'Chat messages', 'People can write in chats'],
  ];
  el.innerHTML = `<h2 class="t-sec">Emergency switches</h2><p class="sub">Use these only in an attack or a big problem. Nothing is deleted, and people see a polite message.</p>
   <div class="settings">${SW.map(([k, n, d]) => `<div class="setrow"><div class="grow"><b>${n}</b><small>${d}${r[k] ? '' : '. Paused now'}</small></div><label class="switch"><input type="checkbox" data-sw="${k}" data-n="${n}"${r[k] ? ' checked' : ''} aria-label="${n}"><span></span></label></div>`).join('')}</div>
   <form class="settings pad" id="bw"><h2 class="t-sec">Blocked words</h2><p class="sub">A new post with one of these words is hidden first, and you get an alert. Then you can show it or delete it. Works in Urdu too.</p>
    <textarea id="bwt" rows="4" placeholder="One word on each line, or with commas. For example: easypaisa, pistol" aria-label="Blocked words">${esc((r.words || []).join(', '))}</textarea><div class="actions"><button class="btn">Save words</button></div></form>
   ${card('Free plan used', `<div class="barlist">${meter('Photos', +h.bytes, 1073741824, `${mb(+h.bytes)} of 1 GB`)}${meter('Database', +h.db, 524288000, `${mb(+h.db)} of 500 MB`)}${meter('Active people, 30 days', +h.active, 50000, `${+h.active} of 50,000`)}</div>`, 'Limits of the Supabase free plan. They can change.')}
   ${card('Is everything working?', `<div class="cityrow"><span>Photos saved</span><b>${+h.files}</b></div><div class="cityrow"><span>People with phone alerts on</span><b>${+h.alerts}</b></div><div class="cityrow"><span>Daily reminder, last run</span><b>${esc(h.reminder ? h.reminder.replace('succeeded', 'Worked') : 'Not yet')}</b></div>`)}
   ${card(
     'Download a backup',
     `<div class="acts">${[
       ['people', 'People'],
       ['items', 'Items'],
       ['needs', 'Needs'],
       ['requests', 'Requests'],
     ]
       .map(([k, n]) => `<button type="button" class="btn sm line" data-dl="${k}">${icon('download')}${n}</button>`)
       .join('')}</div>`,
     'Opens in Excel or Google Sheets. It has emails, so keep it private. Each download is saved in History. Photos and chats are not in it.',
   )}`;
  $$('[data-sw]', el).forEach(
    box =>
      (box.onchange = async () => {
        const on = box.checked;
        const name = box.dataset.n;
        const ok =
          on ||
          (await askWhy(
            `Pause ${name.toLowerCase()}?`,
            'It stops for everyone until you turn it on again.',
            'Pause it',
            true,
            false,
            'PAUSE',
          )) !== null;
        if (!ok) return (box.checked = true);
        try {
          await run(db.rpc('admin_fix', { act: box.dataset.sw, target: on ? 'on' : 'off' }));
          toast(on ? `${name}: on again` : `${name}: paused`);
        } catch {}
        reAdmin();
      }),
  );
  $('#bw').onsubmit = async e => {
    e.preventDefault();
    try {
      await run(db.rpc('admin_fix', { act: 'words', target: $('#bwt').value }));
      toast('Words saved');
      reAdmin();
    } catch {}
  };
  $$('[data-dl]', el).forEach(
    b =>
      (b.onclick = async () => {
        b.disabled = true;
        try {
          const rows = await run(db.rpc('admin_export', { kind: b.dataset.dl }));
          if (!rows?.length) return toast('Nothing to download yet');
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }));
          a.download = `freelo-${b.dataset.dl}-${new Date().toISOString().slice(0, 10)}.csv`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 4000);
          toast('Backup downloaded');
        } catch {
        } finally {
          b.disabled = false;
        }
      }),
  );
}

// ---- one person
const wirePeople = el => $$('[data-person]', el).forEach(b => (b.onclick = () => showPerson(b.dataset.person)));
async function showPerson(id) {
  let p;
  try {
    p = await run(db.rpc('admin_person', { uid: id }));
  } catch {
    return;
  }
  const group = (title, rows, row) =>
    rows.length
      ? `<details class="pgroup"><summary>${title} <b>${rows.length}</b></summary>${rows.map(row).join('')}</details>`
      : '';
  const post = kind => x =>
    `<div class="cityrow"><a href="#/${kind}/${+x.id}" data-act="close" class="cut">${esc(x.title)}</a><span class="small">${x.hidden ? 'hidden' : esc(x.status)}, ${ago(x.created_at)}</span></div>`;
  sheet(`<div class="me-head" style="margin:4px 0"><span class="avatar">${initial(p.name)}</span><div class="grow" style="min-width:0"><h2 style="margin:0">${esc(p.name)}</h2><div class="small cut">${esc(p.email)}</div></div></div>
   <div class="pills">${p.is_admin ? '<span class="pill">Admin</span>' : ''}${p.blocked ? '<span class="pill no">Blocked</span>' : ''}<span class="pill done">${p.google ? 'Google account' : 'Email sign-in'}</span>${p.alerts ? '<span class="pill done">Alerts on</span>' : ''}</div>
   <p class="small">${+p.points} points. ${+p.missed ? plural(+p.missed, 'missed pickup', 'missed pickups') + '. ' : ''}${p.city ? esc(p.city) + (p.country ? ', ' + esc(landName(p.country)) : '') + '. ' : ''}Joined ${ago(p.joined)}${p.seen ? ', last sign-in ' + ago(p.seen) : ''}.</p>
   <div class="stats mini">${[
     [p.got30, 'got in 30 days'],
     [p.got, 'got in total'],
     [p.thanks, 'thank yous'],
     [p.blocked_by, 'people blocked them'],
   ]
     .map(([n, t]) => `<div class="stat plain"><b>${+n}</b><span>${t}</span></div>`)
     .join('')}</div>
   ${group('Items posted', p.items, post('item'))}${group('Needs posted', p.needs, post('need'))}
   ${group('Items asked for', p.asks, x => `<div class="cityrow"><a href="#/item/${+x.id}" data-act="close" class="cut">${esc(x.title)}</a><span class="small">${esc(x.status)}, ${ago(x.created_at)}</span></div>`)}
   ${group('Reports about them', p.reports, x => `<div class="pnote"><b>${esc(x.subject || 'Report')}</b><br>${esc(x.reason)}<div class="small">${ago(x.created_at)}${x.outcome ? '. ' + esc(x.outcome) : ''}</div></div>`)}
   ${group('Messages from the team', p.notices, x => `<div class="pnote">${esc(x.body)}<div class="small">${ago(x.at)}</div></div>`)}
   ${p.is_admin ? '' : `<div class="actions"><button type="button" class="btn line" id="pm1">Message</button>${p.blocked ? '<button type="button" class="btn soft" id="pm2">Unblock</button>' : '<button type="button" class="btn danger" id="pm2">Block</button>'}</div>`}`);
  $('#pm1')?.addEventListener('click', () => adminAct('user_warn', p.id, reAdmin));
  $('#pm2')?.addEventListener('click', () => adminAct(p.blocked ? 'user_unblock' : 'user_block', p.id, reAdmin));
}

// ---- corrections
async function adminFix(args, done, after) {
  try {
    await run(db.rpc('admin_fix', args));
    toast(done);
    after();
  } catch {}
}
function morePost(kind, p, after) {
  const open = ['available', 'open'].includes(p.status);
  sheet(`<h2>${esc(p.title)}</h2><div class="menu">
   <button type="button" id="mp1">${icon('edit')}Correct this post</button>
   ${open ? `<button type="button" id="mp2">${icon('calendar')}Show for 30 more days</button>` : ''}
   ${kind === 'item' && p.status === 'reserved' ? `<button type="button" class="danger" id="mp3">${icon('x')}Cancel the handover</button>` : ''}
   <button type="button" id="mp5">${icon('tag')}${p.big ? 'Remove the' : 'Add the'} ${kind === 'item' ? 'high value' : 'big wish'} tag</button>
   ${p.checked ? `<button type="button" id="mp6">${icon('x')}Remove "Photo checked"</button>` : ''}
   <button type="button" id="mp4">${icon('user')}See the person who posted it</button></div>`);
  $('#mp1').onclick = () => editPost(kind, p, after);
  $('#mp2')?.addEventListener('click', () => {
    dlg.close();
    adminFix({ act: kind + '_renew', target: String(+p.id) }, 'Showing for 30 more days', after);
  });
  $('#mp3')?.addEventListener('click', () => cancelHandover(+p.id, after));
  $('#mp4').onclick = () => showPerson(p.uid);
  const tag = act => () => {
    dlg.close();
    adminTag(kind, p.id, act, after);
  };
  $('#mp5').onclick = tag(p.big ? 'small' : 'big');
  $('#mp6')?.addEventListener('click', tag('uncheck'));
}
async function editPost(kind, p, after) {
  await loadCities(p.country || 'PK');
  sheet(`<h2>Correct this post</h2><p class="sub">Fix a wrong category, city or spelling. The person is told.</p><form id="ep">
   <label class="f" for="e1">Title</label><input id="e1" required minlength="3" maxlength="80" value="${esc(p.title)}">
   <label class="f" for="e2">Details</label><textarea id="e2" rows="3" maxlength="800">${esc(p.body || '')}</textarea>
   <label class="f" for="e3">Category</label><select id="e3">${opts(CATS, p.category)}</select>
   <label class="f" for="e4">City</label>${cityField('e4', p.city, p.country || 'PK')}
   <label class="f" for="e5">Area</label><input id="e5" required minlength="2" maxlength="60" value="${esc(p.area)}">
   <label class="f" for="e6">Reason (optional, the person sees it)</label><input id="e6" maxlength="200">
   <div class="actions"><button class="btn">Save</button><button type="button" class="btn line" data-act="close">Cancel</button></div></form>`);
  $('#ep').onsubmit = e => {
    e.preventDefault();
    const v = n => $('#e' + n).value.trim();
    const args = {
      act: kind + '_edit',
      target: String(+p.id),
      title: v(1),
      body: v(2),
      category: v(3),
      city: townName(v(4), p.country || 'PK'),
      area: v(5),
      reason: v(6) || null,
    };
    adminFix(args, 'Post corrected', () => {
      dlg.close();
      after();
    });
  };
}
