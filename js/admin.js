// Admin dashboard. The database checks the admin again on every call, so hiding buttons here is only for looks.
'use strict';
const adminView = {
  tab: 'home',
  days: 7,
  kind: 'item',
  filter: 'all',
  q: '',
  off: 0,
  pf: 'all',
  pq: '',
  poff: 0,
  land: '',
  hf: 'way',
  hq: '',
  hoff: 0,
  done: false,
  dk: 'item',
  dq: '',
  doff: 0,
};
const WHY = [
  'Asking for money',
  'Banned item',
  'Scam or fake',
  'Rude or unsafe',
  'Wrong or unclear photo',
  'Duplicate post',
];
// typeWord: a word the admin must type first, so nothing big happens by a wrong tap
function askWhy(title, text, okText, danger = false, needText = false, typeWord = '') {
  return new Promise(res => {
    sheet(`<h2>${esc(title)}</h2><p class="sub">${esc(text)}</p><form id="wy">${needText ? '' : `<div class="seg" id="wc">${WHY.map(w => `<button type="button" data-k="${w}" aria-pressed="false">${w}</button>`).join('')}</div>`}
   <textarea id="wt" rows="3" maxlength="200" placeholder="${needText ? 'Write your message' : 'Reason (the person will see it)'}" style="margin-top:12px"${needText ? ' required' : ''}></textarea>
   ${typeWord ? `<label class="f" for="wtw">Type ${typeWord} to confirm</label><input id="wtw" autocomplete="off" autocapitalize="characters" spellcheck="false">` : ''}
   <div class="actions"><button class="btn ${danger ? 'danger' : ''}" id="wok"${typeWord ? ' disabled' : ''}>${esc(okText)}</button><button class="btn line" type="button" id="wx">Cancel</button></div></form>`);
    let done = false;
    const end = v => {
      if (done) return;
      done = true;
      dlg.close();
      res(v);
    };
    $$('#wc button', dlg).forEach(
      b =>
        (b.onclick = () => {
          $('#wt').value = b.dataset.k;
          $$('#wc button', dlg).forEach(x => x.setAttribute('aria-pressed', x === b));
        }),
    );
    $('#wtw')?.addEventListener('input', e => {
      $('#wok').disabled = e.target.value.trim().toUpperCase() !== typeWord;
    });
    $('#wy').onsubmit = e => {
      e.preventDefault();
      if ($('#wok').disabled) return;
      end($('#wt').value.trim());
    };
    $('#wx').onclick = () => end(null);
    const form = $('#wy'),
      onClose = () => {
        if (dlg.open && form.isConnected) return;
        dlg.removeEventListener('close', onClose);
        if (!done) {
          done = true;
          res(null);
        }
      };
    dlg.addEventListener('close', onClose);
  });
}
const ACT = {
  item_hide: ['Hide this post?', 'Nobody will see it, but it is not deleted. You can show it again.', 'Hide post'],
  item_delete: [
    'Delete this post?',
    'It is removed for everyone, with its chats. This can not be undone.',
    'Delete post',
    true,
    false,
    'DELETE',
  ],
  need_hide: ['Hide this need?', 'Nobody will see it. You can show it again.', 'Hide need'],
  need_delete: ['Delete this need?', 'This can not be undone.', 'Delete need', true, false, 'DELETE'],
  user_block: [
    'Block this person?',
    'All their posts are hidden, and they can not post, ask or chat.',
    'Block person',
    true,
    false,
    'BLOCK',
  ],
  user_warn: ['Send a message', 'The person sees it as a message from the Freelo team.', 'Send', false, true],
};
const DONE = {
  item_hide: 'Post hidden',
  item_show: 'Post is showing again',
  item_delete: 'Post deleted',
  need_hide: 'Need hidden',
  need_show: 'Need is showing again',
  need_delete: 'Need deleted',
  user_block: 'Person blocked',
  user_unblock: 'Person unblocked',
  user_warn: 'Message sent',
  report_done: 'Report closed',
};
async function adminAct(act, target, after, rep = null) {
  let why = null;
  if (ACT[act]) {
    why = await askWhy(...ACT[act]);
    if (why === null) return;
  }
  try {
    const r = await run(db.rpc('admin_act', { act, target: String(target), reason: why || null, report: rep }));
    if (act === 'item_delete' && r?.photos?.length)
      db.storage
        .from('photos')
        .remove(r.photos)
        .then(() => {});
    toast(DONE[act] || 'Done');
    badges();
    after(act);
  } catch {}
}
function adminBar(kind, x) {
  return `<div class="adminbar"><b>${icon('shield')}Admin</b><div class="acts">${x.hidden ? `<button type="button" class="btn sm soft" data-ab="${kind}_show" data-x="${+x.id}">Show again</button>` : `<button type="button" class="btn sm line" data-ab="${kind}_hide" data-x="${+x.id}">Hide</button>`}<button type="button" class="btn sm danger" data-ab="${kind}_delete" data-x="${+x.id}">Delete</button></div></div>`;
}
function wireAdminBar(again) {
  $$('[data-ab]').forEach(
    b =>
      (b.onclick = () =>
        adminAct(b.dataset.ab, b.dataset.x, act =>
          act.endsWith('_delete') ? (location.hash = act.startsWith('need') ? '#/needs' : '#/') : again(),
        )),
  );
}
// a team message from where you are; a report stays open, so you can write to both people
const MSGS = {
  giver: [
    'Is this item still available? Please reply in the chat within 24 hours.',
    'Please add a photo of the item next to a paper with today\u2019s date.',
  ],
  taker: [
    'Please do not travel or pay anything until the giver replies in the chat.',
    'Did you get the item? Please tap "I got it" in the chat.',
  ],
  any: ['Thank you for your report. We are checking it.', 'Please follow the Freelo rules. Keep the chat polite.'],
};
const msgBtn = (role, uid, name, about, mark = '') =>
  uid
    ? `<button type="button" class="btn sm soft" data-msg="${esc(uid)}" data-role="${esc(role)}" data-name="${esc(name)}" data-about="${esc(about || '')}">${icon('chat')}<span>Message ${esc(role)}: ${esc(name)}${mark}</span></button>`
    : '';
function msgSheet(d, after) {
  const about = d.about ? `About "${d.about.slice(0, 50)}": ` : '';
  sheet(`<h2>Message ${esc(d.role)}</h2><p class="sub">${esc(d.name)} sees it as a message from the Freelo team.</p>
  <div class="menu msgs">${[...(MSGS[d.role] || []), ...MSGS.any].map(t => `<button type="button" data-t>${esc(t)}</button>`).join('')}</div>
  <form id="mf"><textarea id="mt" rows="4" maxlength="200" required aria-label="Your message" placeholder="Write your message, or tap one above"></textarea>
  <div class="actions"><button class="btn">Send</button><button type="button" class="btn line" data-act="close">Cancel</button></div></form>`);
  $$('[data-t]', dlg).forEach(
    b =>
      (b.onclick = () => {
        $('#mt').value = (about + b.textContent).slice(0, 200);
        $('#mt').focus();
      }),
  );
  $('#mf').onsubmit = async e => {
    e.preventDefault();
    const why = $('#mt').value.trim(),
      b = $('.btn', e.target);
    if (!why) return;
    b.disabled = true;
    try {
      await run(db.rpc('admin_act', { act: 'user_warn', target: d.msg, reason: why, report: null }));
      dlg.close();
      toast('Message sent');
      after?.();
    } catch {
      b.disabled = false;
    }
  };
}
const wireMsgs = (el, after) =>
  $$('[data-msg]', el).forEach(b => (b.onclick = () => msgSheet({ ...b.dataset }, after)));
async function adminTag(kind, id, act, after) {
  try {
    await run(db.rpc('admin_tag', { kind, pid: +id, act }));
    toast('Saved');
    after();
  } catch {}
}
const wireActs = (el, again) =>
  $$('[data-do]', el).forEach(
    b => (b.onclick = () => adminAct(b.dataset.do, b.dataset.x, again, b.dataset.r ? +b.dataset.r : null)),
  );

// charts and extra tools are fetched the first time the admin page opens
let adminTools = null;
function loadAdminTools() {
  const add = name =>
    new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = `/js/${name}.js${APP_VERSION}`;
      s.onload = ok;
      s.onerror = no;
      document.head.append(s);
    });
  adminTools ||= add('charts')
    .then(() => add('admin-tools'))
    .catch(e => {
      adminTools = null;
      throw e;
    });
  return adminTools;
}
async function admin() {
  if (!profile?.is_admin) return view(emptyState('Admins only', 'This page is for the Freelo team.'));
  const T = [
    ['home', 'Overview'],
    ['hand', 'Handovers'],
    ['world', 'World'],
    ['traffic', 'Traffic'],
    ['reports', 'Reports'],
    ['posts', 'Posts'],
    ['people', 'People'],
    ['safety', 'Safety'],
    ['deleted', 'Deleted'],
    ['log', 'History'],
  ];
  view(
    `<h1 class="t-page">Admin dashboard</h1><div class="tabsw scroll" role="group" aria-label="Admin sections">${T.map(([k, n]) => `<button type="button" data-at="${k}" aria-pressed="${adminView.tab === k}">${n}${k === 'reports' && +badgeData.reports ? ` <span class="count">${+badgeData.reports}</span>` : ''}</button>`).join('')}</div><div id="ab"><div class="skel" style="aspect-ratio:4/1"></div></div>`,
    { keepScroll: admin.keep },
  );
  admin.keep = false;
  const tabs = $('.tabsw');
  const on = $('[data-at][aria-pressed=true]');
  tabs.scrollLeft = on.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - on.offsetWidth) / 2;
  $$('[data-at]').forEach(
    b =>
      (b.onclick = () => {
        adminView.tab = b.dataset.at;
        admin.keep = true;
        admin();
      }),
  );
  const el = $('#ab');
  try {
    await loadAdminTools();
    await {
      home: adHome,
      hand: adHand,
      world: adWorld,
      traffic: adTraffic,
      safety: adSafety,
      reports: adReports,
      posts: adPosts,
      deleted: adDeleted,
      people: adPeople,
      log: adLog,
    }[adminView.tab](el);
  } catch {
    if (el.isConnected)
      el.innerHTML = '<p class="sub">Could not load this section. Check your internet and open it again.</p>';
  }
}
const reAdmin = () => {
  admin.keep = true;
  admin();
};
async function adHome(el) {
  const o = await run(db.rpc('admin_overview'));
  if (!el.isConnected) return;
  const jump = (label, n, to, warn) =>
    `<button type="button" class="stat${warn && n ? ' warn' : ''}" data-j="${to}"><b>${+n}</b><span>${label}</span></button>`;
  const top = Math.max(1, ...o.days.map(d => Math.max(+d.users, +d.posts)));
  el.innerHTML = `<div class="stats">
   ${jump('Open reports', o.reports, 'reports', true)}${jump('Posts to check', o.check, 'posts:item:check', true)}${jump('High value to check', o.bigcheck || 0, 'posts:item:big', true)}
   ${jump('People', o.users, 'people:all')}${jump('Items available', o.available, 'posts:item:live')}
   ${jump('Open needs', o.needs, 'posts:need:live')}${jump('Items given', o.given, 'hand:given')}
   ${jump('Reserved now', o.reserved, 'hand:way')}${jump('Blocked people', o.blocked, 'people:blocked')}
   ${jump('Hidden posts', o.hidden, 'posts:item:hidden')}<button type="button" class="stat" data-j="traffic"><b id="vt">0</b><span>Visitors today</span></button></div><div id="ax"></div>
  <p class="sub">Last 7 days: ${plural(+o.users7, 'new person', 'new people')}, ${plural(+o.items7, 'new item', 'new items')}. In total: ${plural(+o.requests, 'request', 'requests')}, ${plural(+o.messages, 'chat message', 'chat messages')}, ${plural(+o.thanks, 'thank you', 'thank yous')}, ${plural(+o.met, 'need met', 'needs met')}.</p>
  <div class="settings pad"><h2 class="t-sec">Last 14 days</h2><div class="bars" role="img" aria-label="New people and new posts per day, last 14 days">${o.days.map(d => `<div class="bar" title="${esc(d.d)}: ${+d.users} new people, ${+d.posts} new posts"><i class="u" style="height:${(+d.users / top) * 100}%"></i><i class="p" style="height:${(+d.posts / top) * 100}%"></i></div>`).join('')}</div>
   <div class="small barfoot"><span>${esc(o.days[0].d)}</span><span class="key"><i class="u"></i>New people <i class="p"></i>New posts and needs</span><span>Today</span></div><p class="small" style="margin:6px 0 0">Highest day: ${top}</p></div>
  ${o.cities.length ? `<div class="settings pad"><h2 class="t-sec">Busiest cities</h2>${o.cities.map(c => `<div class="cityrow"><span>${esc(c.city)}</span><b>${+c.n}</b></div>`).join('')}</div>` : ''}
  <form class="settings pad" id="an"><h2 class="t-sec">Announcement for everyone</h2><p class="sub">Shows on the home page. ${o.site ? 'One is showing now until ' + esc(new Date(o.site.until).toLocaleDateString()) + '.' : 'Nothing is showing now.'}</p>
   <textarea id="ant" rows="2" maxlength="200" placeholder="For example: Winter drive this week. Please give one warm jacket." aria-label="Announcement">${esc(o.site?.body || '')}</textarea>
   <label class="f" for="and">Show for</label><select id="and"><option value="1">1 day</option><option value="3" selected>3 days</option><option value="7">7 days</option><option value="30">30 days</option></select>
   <div class="actions"><button class="btn">Show it</button>${o.site ? '<button class="btn line" type="button" id="anx">Remove it</button>' : ''}</div></form>`;
  $$('[data-j]', el).forEach(
    b =>
      (b.onclick = () => {
        const [t, a, c] = b.dataset.j.split(':');
        adminView.land = '';
        adminView.tab = t;
        if (t === 'posts') {
          adminView.kind = a;
          adminView.filter = c;
          adminView.q = '';
        }
        if (t === 'people') {
          adminView.pf = a;
          adminView.pq = '';
        }
        if (t === 'reports') adminView.done = false;
        if (t === 'hand') Object.assign(adminView, { hf: a, hq: '' });
        admin();
      }),
  );
  adExtra($('#ax')).catch(() => {});
  db.rpc('admin_traffic', { days: 1 }).then(({ data }) => {
    if (data && $('#vt')) $('#vt').textContent = +data.visitors;
  });
  const say = async body => {
    try {
      await run(db.rpc('admin_act', { act: 'announce', target: $('#and').value, reason: body }));
      toast(body ? 'Everyone can see it now' : 'Announcement removed');
      reAdmin();
    } catch {}
  };
  $('#an').onsubmit = e => {
    e.preventDefault();
    const v = $('#ant').value.trim();
    if (!v) return toast('Write the announcement first');
    say(v);
  };
  $('#anx')?.addEventListener('click', () => say(null));
}
async function adReports(el) {
  const list = await run(db.rpc('admin_reports', { done: adminView.done }));
  if (!el.isConnected) return;
  el.innerHTML =
    `<div class="chips"><button type="button" data-d="" aria-pressed="${!adminView.done}">Open</button><button type="button" data-d="1" aria-pressed="${adminView.done}">Closed</button></div>` +
    (list
      .map(r => {
        const kind = r.need_id ? 'need' : r.item_id ? 'item' : '',
          src = photoUrl(r.photo);
        return `<div class="row giverow"><div class="rhead">${src ? `<img class="thumb" alt="" src="${esc(src)}">` : `<span class="thumb">${icon(r.request_id ? 'chat' : 'flag')}</span>`}<div class="grow">
    ${kind ? `<a class="title" href="#/${kind}/${+(r.need_id || r.item_id)}">${esc(r.subject || 'Post')}</a>` : `<b>${esc(r.subject || 'Deleted post')}</b>`}
    <div class="msg">${esc(r.reason)}</div>
    <div class="small">About ${r.name ? `<b>${esc(r.name)}</b> (${esc(r.email)}), reported ${plural(+r.total, 'time', 'times')} in total${r.blocked ? ', blocked' : ''}` : r.who ? esc(r.who) + ', account deleted' : 'a deleted account'}</div>${r.copy_body ? `<div class="small"><b>Text of the deleted post:</b> ${esc(r.copy_body)}</div>` : ''}
    <div class="small">Sent by ${esc(r.by_name || 'a deleted account')}${r.by_email ? ` (${esc(r.by_email)})` : ''}, ${ago(r.created_at)}. ${r.by_total ? plural(+r.by_total, 'report', 'reports') + ' from them so far.' : ''}</div>
    ${r.outcome ? `<div class="small"><b>Result:</b> ${esc(r.outcome)}</div>` : ''}</div></div>
   <div class="acts msgrow">${(r.people || []).map(p => msgBtn(p.role, p.uid, p.name, r.subject?.replace(/^Chat: /, ''), p.sent ? ' (reported this)' : '')).join('')}</div>
   ${r.notes?.length ? `<details class="sentmsgs"><summary>${plural(r.notes.length, 'message', 'messages')} to them since this report</summary>${r.notes.map(n => `<div class="pnote"><b>To ${esc(n.name)}</b><br>${esc(n.body)}<div class="small">${ago(n.at)}, ${n.seen ? 'seen' : 'not seen yet'}</div></div>`).join('')}</details>` : ''}
   <div class="acts">${r.request_id ? `<button type="button" class="btn sm soft" data-chat="${+r.id}">Read chat</button>` : ''}
    ${!r.resolved && kind && !r.request_id ? `${r.hidden ? `<button type="button" class="btn sm line" data-do="${kind}_show" data-x="${+(r.need_id || r.item_id)}" data-r="${+r.id}">Post is fine, show again</button>` : `<button type="button" class="btn sm line" data-do="${kind}_hide" data-x="${+(r.need_id || r.item_id)}" data-r="${+r.id}">Hide post</button>`}<button type="button" class="btn sm danger" data-do="${kind}_delete" data-x="${+(r.need_id || r.item_id)}" data-r="${+r.id}">Delete post</button>` : ''}
    ${!r.resolved && r.uid ? `<button type="button" class="btn sm line" data-do="user_warn" data-x="${esc(r.uid)}" data-r="${+r.id}">Warn and close</button>${r.blocked || r.is_admin ? '' : `<button type="button" class="btn sm danger" data-do="user_block" data-x="${esc(r.uid)}" data-r="${+r.id}">Block person</button>`}` : ''}
    ${r.resolved ? '' : `<button type="button" class="linkbtn" data-do="report_done" data-x="${+r.id}">No action needed</button>`}</div></div>`;
      })
      .join('') ||
      emptyState(
        adminView.done ? 'No closed reports yet' : 'No open reports',
        adminView.done ? 'Reports you finish appear here.' : 'All clear.',
      ));
  $$('[data-d]', el).forEach(
    b =>
      (b.onclick = () => {
        adminView.done = !!b.dataset.d;
        reAdmin();
      }),
  );
  $$('[data-chat]', el).forEach(
    b =>
      (b.onclick = async () => {
        const m = await run(db.rpc('admin_chat', { report: +b.dataset.chat }));
        modal(
          `<h2>Reported chat</h2><p class="sub">Opening this is saved in History. Use it only to check the report.</p><div class="achat">${m.map(x => `<div class="${x.reported ? 'rep' : ''}"><b>${esc(x.name)}${x.reported ? ' (reported)' : ''}</b> <span class="small">${new Date(x.created_at).toLocaleString()}</span><br>${esc(x.body)}</div>`).join('') || '<p class="sub">No messages in this chat.</p>'}</div><div class="actions"><button class="btn wide" data-act="close" type="button">Close</button></div>`,
        );
      }),
  );
  wireMsgs(el, reAdmin);
  wireActs(el, reAdmin);
}
// one country or the whole world, for Posts and People
const landQ = q => (adminView.land ? `@${adminView.land} ${q}` : q);
const landPick = () =>
  `<select id="al" aria-label="Country"><option value="">Whole world</option>${LANDS.map(c => [landName(c), c])
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([n, c]) => `<option value="${c}"${adminView.land === c ? ' selected' : ''}>${esc(n)}</option>`)
    .join('')}<option value="?"${adminView.land === '?' ? ' selected' : ''}>Country not chosen yet</option></select>`;
const wireLand = again => {
  $('#al').onchange = e => {
    adminView.land = e.target.value;
    again();
  };
};
async function adPosts(el, more = false) {
  if (!more) adminView.off = 0;
  const list = await run(
    db.rpc('admin_posts', {
      kind: adminView.kind,
      q: landQ(adminView.q),
      filter: adminView.filter,
      off: adminView.off,
    }),
  );
  if (!el.isConnected) return;
  const F = [
      ['all', 'All'],
      ['live', 'Showing'],
      ['check', 'To check'],
      ['big', 'High value'],
      ['reported', 'Reported'],
      ['hidden', 'Hidden'],
      ['busy', 'Reserved'],
      ['done', 'Finished'],
    ],
    k = adminView.kind;
  const rows = list
    .map(i => {
      const src = photoUrl(i.photo);
      return `<div class="row giverow"><div class="rhead">${src ? `<img class="thumb" alt="" src="${esc(src)}">` : `<span class="thumb">${icon(i.category)}</span>`}<div class="grow"><a class="title" href="#/${k}/${+i.id}">${esc(i.title)}</a>
   ${i.body ? `<p class="snip">${esc(i.body)}</p>` : ''}
   <div class="pills"><span class="pill ${i.hidden ? 'no' : ['given', 'met', 'closed'].includes(i.status) ? 'done' : ''}">${i.hidden ? 'hidden' : i.expired && ['available', 'open'].includes(i.status) ? 'expired' : esc(i.status)}</span>${i.big ? `<span class="pill ${i.checked ? '' : 'wait'}">${i.checked ? 'Photo checked' : k === 'item' ? 'High value' : 'Big wish'}</span>` : ''}${i.flag ? '<span class="pill wait">Mentions money or a phone number</span>' : ''}${+i.reports ? `<span class="pill no">${plural(+i.reports, 'report', 'reports')}</span>` : ''}${i.blocked ? '<span class="pill no">person blocked</span>' : ''}</div>
   <div class="small">${esc(i.area)}, ${esc(i.city)}, ${esc(landName(i.country || 'PK'))}, ${ago(i.created_at)}</div><div class="small">By ${esc(i.name)} (${esc(i.email)})</div>${i.chosen ? `<div class="small"><b>${k === 'item' ? 'Owner chose' : 'Getting it from'}:</b> ${esc(i.chosen)}</div>` : ''}</div></div>
   <div class="acts msgrow">${msgBtn(k === 'item' ? 'giver' : 'person who needs it', i.uid, i.name, i.title)}${msgBtn(k === 'item' ? 'taker' : 'giver', i.chosen_uid, i.chosen, i.title)}</div>
   <div class="acts">${k === 'item' && i.big && !i.checked && i.status !== 'given' ? `<button type="button" class="btn sm" data-ok="${+i.id}">Photo is checked</button>` : ''}${whoBtn(k, i.id, i.asks, i.title)}${i.hidden ? `<button type="button" class="btn sm soft" data-do="${k}_show" data-x="${+i.id}">Show again</button>` : `<button type="button" class="btn sm line" data-do="${k}_hide" data-x="${+i.id}">Hide</button>`}<button type="button" class="btn sm danger" data-do="${k}_delete" data-x="${+i.id}">Delete</button><button type="button" class="btn sm line" data-more="${+i.id}">More</button></div></div>`;
    })
    .join('');
  if (more) $('#pl').insertAdjacentHTML('beforeend', rows);
  else {
    el.innerHTML = `<div class="chips"><button type="button" data-k="item" aria-pressed="${k === 'item'}">Items</button><button type="button" data-k="need" aria-pressed="${k === 'need'}">Needs</button></div>
   <form class="search" id="as">${icon('search')}<input id="aq" type="search" maxlength="60" placeholder="Title, name, email or city" value="${esc(adminView.q)}" aria-label="Search posts"><button class="btn sm">Search</button></form>${landPick()}
   <div class="chips">${F.map(([v, n]) => `<button type="button" data-f="${v}" aria-pressed="${adminView.filter === v}">${n}</button>`).join('')}</div><div id="pl">${rows || emptyState('Nothing here', 'Try another filter or search.')}</div><div class="more" id="pm"></div>`;
    $$('[data-k]', el).forEach(
      b =>
        (b.onclick = () => {
          adminView.kind = b.dataset.k;
          adPosts(el);
        }),
    );
    $$('[data-f]', el).forEach(
      b =>
        (b.onclick = () => {
          adminView.filter = b.dataset.f;
          adPosts(el);
        }),
    );
    wireLand(() => adPosts(el));
    $('#as').onsubmit = e => {
      e.preventDefault();
      adminView.q = $('#aq').value.trim();
      adPosts(el);
    };
  }
  $('#pm').innerHTML = list.length === 30 ? '<button type="button" class="btn line" id="pmb">Show more</button>' : '';
  $('#pmb')?.addEventListener('click', () => {
    adminView.off += 30;
    adPosts(el, true);
  });
  $$('[data-who]', el).forEach(
    b =>
      (b.onclick = () => {
        adminView.tab = 'people';
        adminView.pf = 'all';
        adminView.pq = b.dataset.who;
        adminView.land = '';
        admin();
      }),
  );
  const again = () => adPosts(el);
  adPosts.seen = more ? [...(adPosts.seen || []), ...list] : list;
  $$('[data-more]', el).forEach(
    b =>
      (b.onclick = () =>
        morePost(
          k,
          adPosts.seen.find(p => +p.id === +b.dataset.more),
          again,
        )),
  );
  wireHist(el);
  wireMsgs(el);
  $$('[data-ok]', el).forEach(
    b =>
      (b.onclick = async () => {
        if (
          await confirmBox(
            'Is the photo okay?',
            'You saw the item next to a paper with a new date. People will see "Photo checked" on this post.',
            'Yes, it is okay',
          )
        )
          adminTag('item', b.dataset.ok, 'check', again);
      }),
  );
  wireActs(el, again);
}
// who asked for an item, who offered for a need, and who was chosen
const whoBtn = (k, id, n, title) =>
  `<button type="button" class="btn sm soft" data-hist="${k}:${+id}" data-t="${esc(title)}">${k === 'item' ? plural(+n, 'request', 'requests') : plural(+n, 'offer', 'offers')}</button>`;
const wireHist = el =>
  $$('[data-hist]', el).forEach(
    b =>
      (b.onclick = () => {
        const [k, id] = b.dataset.hist.split(':');
        adHist(k, +id, b.dataset.t);
      }),
  );
const EV = {
  asked: 'Asked for it',
  chosen: 'Chosen by the owner',
  offered: 'Item was offered to them',
  offer_yes: 'Said yes to the offer',
  offer_no: 'Said no to the offer',
  offer_back: 'Owner took the offer back',
  offer_ended: 'Offer ended, the need was closed',
  declined: 'Not chosen by the owner',
  closed: 'Item went to someone else',
  withdrew: 'Took the request back',
  cancel_taker: 'Cancelled after being chosen',
  cancel_giver: 'Owner cancelled the handover',
};
const EVN = {
  asked: 'Asked for this item',
  chosen: 'Owner chose this person',
  offered: 'Offered',
  offer_yes: 'The person said yes to',
  offer_no: 'The person said no to',
  offer_back: 'Took back the offer of',
  offer_ended: 'Offer ended, the need was closed:',
  cancel_taker: 'The person cancelled',
  cancel_giver: 'Cancelled giving',
  declined: 'Not chosen',
  closed: 'Item was given to someone else:',
};
const when = t =>
  new Date(t).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
async function adHist(k, id, title) {
  let ev;
  try {
    ev = await run(db.rpc('admin_history', { kind: k, pid: id }));
  } catch {
    return;
  }
  const item = k === 'item',
    by = new Map();
  ev.forEach(e => {
    const u = item ? e.who : e.giver;
    if (!by.has(u))
      by.set(u, { name: item ? e.name : e.giver_name, email: item ? e.email : e.giver_email, on: false, ev: [] });
    const p = by.get(u);
    p.ev.push(e);
    if (['chosen', 'offer_yes'].includes(e.kind)) p.on = true;
    if (['cancel_taker', 'cancel_giver', 'withdrew', 'declined'].includes(e.kind)) p.on = false;
  });
  const people = [...by.values()].sort((a, b) => b.on - a.on);
  modal(
    `<h2>${item ? 'Who asked' : 'Who offered help'}</h2><p class="sub">${esc(title)}</p><div class="achat">${people.map(p => `<div class="${p.on ? 'pick' : ''}"><b>${esc(p.name)}</b>${p.on ? ` <span class="pill">${item ? 'Chosen' : 'Accepted'}</span>` : ''}<div class="small cut">${esc(p.email)}</div>${p.ev.map(e => `<div class="small">${item ? EV[e.kind] || esc(e.kind) : `${EVN[e.kind] || esc(e.kind)}${e.item_title && !['asked', 'chosen', 'declined'].includes(e.kind) ? ' "' + esc(e.item_title) + '"' : ''}`}: ${when(e.at)}</div>`).join('')}</div>`).join('') || `<p class="sub">${item ? 'Nobody has asked for this yet.' : 'Nobody has offered help yet.'}</p>`}</div><div class="actions"><button class="btn wide" data-act="close" type="button">Close</button></div>`,
  );
}
async function adDeleted(el, more = false) {
  if (!more) adminView.doff = 0;
  const k = adminView.dk,
    list = await run(db.rpc('admin_deleted', { kind: k, q: adminView.dq, off: adminView.doff }));
  if (!el.isConnected) return;
  const rows = list
    .map(
      i => `<div class="row giverow"><div class="rhead"><span class="thumb">${icon(i.category)}</span><div class="grow"><b>${esc(i.title)}</b>
   ${i.body ? `<p class="snip">${esc(i.body)}</p>` : ''}
   <div class="pills"><span class="pill no">${i.by_team ? 'Deleted by the Freelo team' : 'Deleted by the owner'}</span><span class="pill done">was ${esc(i.status)}</span></div>
   <div class="small">${esc(i.area)}, ${esc(i.city)}, ${esc(landName(i.country || 'PK'))}</div><div class="small">Posted: ${when(i.posted_at)}</div><div class="small">Deleted: ${when(i.deleted_at)}</div><div class="small">By ${esc(i.name)} (${esc(i.email)})</div></div></div>
   <div class="acts">${whoBtn(k, i.post_id, i.asks, i.title)}<button type="button" class="linkbtn" data-who="${esc(i.email)}">See this person</button></div></div>`,
    )
    .join('');
  if (more) $('#pl').insertAdjacentHTML('beforeend', rows);
  else {
    el.innerHTML = `<p class="sub">Posts deleted in the last 90 days. Photos are not kept.</p><div class="chips"><button type="button" data-k="item" aria-pressed="${k === 'item'}">Items</button><button type="button" data-k="need" aria-pressed="${k === 'need'}">Needs</button></div>
   <form class="search" id="as">${icon('search')}<input id="aq" type="search" maxlength="60" placeholder="Title, name, email or city" value="${esc(adminView.dq)}" aria-label="Search deleted posts"><button class="btn sm">Search</button></form>
   <div id="pl">${rows || emptyState('Nothing here', 'Posts deleted from now on will show here.')}</div><div class="more" id="pm"></div>`;
    $$('[data-k]', el).forEach(
      b =>
        (b.onclick = () => {
          adminView.dk = b.dataset.k;
          adDeleted(el);
        }),
    );
    $('#as').onsubmit = e => {
      e.preventDefault();
      adminView.dq = $('#aq').value.trim();
      adDeleted(el);
    };
  }
  $('#pm').innerHTML = list.length === 30 ? '<button type="button" class="btn line" id="pmb">Show more</button>' : '';
  $('#pmb')?.addEventListener('click', () => {
    adminView.doff += 30;
    adDeleted(el, true);
  });
  $$('[data-who]', el).forEach(
    b =>
      (b.onclick = () => {
        adminView.tab = 'people';
        adminView.pf = 'all';
        adminView.pq = b.dataset.who;
        adminView.land = '';
        admin();
      }),
  );
  wireHist(el);
}
async function adPeople(el, more = false) {
  if (!more) adminView.poff = 0;
  const list = await run(db.rpc('admin_people', { q: landQ(adminView.pq), filter: adminView.pf, off: adminView.poff }));
  if (!el.isConnected) return;
  const F = [
    ['all', 'All'],
    ['givers', 'Givers'],
    ['reported', 'Reported'],
    ['blocked', 'Blocked'],
  ];
  const rows = list
    .map(
      p => `<div class="row giverow"><div class="rhead"><span class="avatar" style="cursor:default">${initial(p.name)}</span><div class="grow"><b>${esc(p.name)}</b><div class="small cut">${esc(p.email)}</div>
   <div class="pills">${p.is_admin ? '<span class="pill">Admin</span>' : ''}${p.blocked ? '<span class="pill no">Blocked</span>' : ''}${+p.reports ? `<span class="pill no">Reported ${plural(+p.reports, 'time', 'times')}</span>` : ''}${+p.warned ? `<span class="pill wait">${plural(+p.warned, 'team message', 'team messages')}</span>` : ''}</div>
   <div class="small">${p.city ? esc(p.city) + ', ' : ''}${p.country ? esc(landName(p.country)) + ', ' : ''}joined ${ago(p.created_at)}${p.last_sign_in_at ? ', last sign-in ' + ago(p.last_sign_in_at) : ''}</div>
   <div class="small">${plural(+p.items, 'item posted', 'items posted')}, ${+p.given} given, ${+p.received} received, ${plural(+p.needs, 'need', 'needs')}</div></div></div>
   ${p.is_admin ? '' : `<div class="acts"><button type="button" class="btn sm line" data-do="user_warn" data-x="${esc(p.id)}">Message</button>${p.blocked ? `<button type="button" class="btn sm soft" data-do="user_unblock" data-x="${esc(p.id)}">Unblock</button>` : `<button type="button" class="btn sm danger" data-do="user_block" data-x="${esc(p.id)}">Block</button>`}<button type="button" class="btn sm soft" data-person="${esc(p.id)}">Details</button><button type="button" class="linkbtn" data-posts="${esc(p.email)}">See posts</button></div>`}</div>`,
    )
    .join('');
  if (more) $('#pl').insertAdjacentHTML('beforeend', rows);
  else {
    el.innerHTML = `<form class="search" id="as">${icon('search')}<input id="aq" type="search" maxlength="60" placeholder="Name, email or city" value="${esc(adminView.pq)}" aria-label="Search people"><button class="btn sm">Search</button></form>${landPick()}
   <div class="chips">${F.map(([v, n]) => `<button type="button" data-f="${v}" aria-pressed="${adminView.pf === v}">${n}</button>`).join('')}</div><div id="pl">${rows || emptyState('Nobody here', 'Try another filter or search.')}</div><div class="more" id="pm"></div>`;
    $$('[data-f]', el).forEach(
      b =>
        (b.onclick = () => {
          adminView.pf = b.dataset.f;
          adPeople(el);
        }),
    );
    wireLand(() => adPeople(el));
    $('#as').onsubmit = e => {
      e.preventDefault();
      adminView.pq = $('#aq').value.trim();
      adPeople(el);
    };
  }
  $('#pm').innerHTML = list.length === 30 ? '<button type="button" class="btn line" id="pmb">Show more</button>' : '';
  $('#pmb')?.addEventListener('click', () => {
    adminView.poff += 30;
    adPeople(el, true);
  });
  $$('[data-posts]', el).forEach(
    b =>
      (b.onclick = () => {
        adminView.tab = 'posts';
        adminView.kind = 'item';
        adminView.filter = 'all';
        adminView.q = b.dataset.posts;
        adminView.land = '';
        admin();
      }),
  );
  wirePeople(el);
  wireActs(el, () => adPeople(el));
}
async function adLog(el) {
  const list = await run(db.rpc('admin_log_list'));
  if (!el.isConnected) return;
  el.innerHTML =
    '<p class="sub">Everything admins do is saved here.</p>' +
    (list.length
      ? `<div class="settings">${list.map(l => `<div class="setrow"><div class="grow"><b>${esc(l.action)}</b>${l.target ? ': ' + esc(l.target) : ''}${l.detail ? `<small>${esc(l.detail)}</small>` : ''}<small>${esc(l.name || '')}, ${ago(l.at)}</small></div></div>`).join('')}</div>`
      : emptyState('No actions yet', 'When you hide, delete, warn or block, it shows here.'));
}
