// Needs: people ask for something, and someone who has it can offer it.
'use strict';
const needFilters = { cat: '', q: '', page: 0 };
function needRow(n) {
  return `<a class="row need" href="#/need/${+n.id}"><span class="thumb">${icon(n.category)}</span><div class="grow">${wishChip(n)}<b class="title">${esc(n.title)}</b>${n.details ? `<p class="snip">${postText(n.details)}</p>` : ''}<div class="small">${icon('pin')} ${esc(placeText(n))}, ${ago(n.created_at)}</div>${byLabel(n)}</div>${icon('next')}</a>`;
}
function needs() {
  view(`<div class="needtop"><div><h1 class="t-page">Needed in ${esc(city || landThe())}</h1><p class="sub">Neighbours are asking for these. If you have one at home, you can make their day.</p></div>
  <a class="btn" href="#/ask">${icon('plus')}Ask for something</a></div>
 <form class="search" id="nf" role="search">${icon('search')}<input id="nq" type="search" maxlength="60" placeholder="Search needs" value="${esc(needFilters.q)}" aria-label="Search needs" enterkeyhint="search"><button class="btn sm">Search</button></form>
 <div class="chips citychips" id="cc" role="group" aria-label="City"></div>
 <div class="listhead" style="margin-top:12px"><select id="nc" aria-label="Category"><option value="">All categories</option>${opts(CATS, needFilters.cat)}</select></div>
 <div id="nl2">${'<div class="skel" style="aspect-ratio:5/1;margin-bottom:10px"></div>'.repeat(3)}</div><div class="more" id="nm"></div><div id="near"></div>`);
  $('#nf').onsubmit = e => {
    e.preventDefault();
    needFilters.q = $('#nq').value.trim().slice(0, 60);
    $('#nq').blur();
    loadNeeds();
  };
  $('#nc').onchange = e => {
    needFilters.cat = e.target.value;
    loadNeeds();
  };
  cityChips('needs');
  loadNeeds();
}
async function loadNeeds(more = false) {
  needFilters.page = more ? needFilters.page + 1 : 0;
  const base = () =>
    db
      .from('needs')
      .select(NEED_COLS)
      .eq('status', 'open')
      .gt('expires_at', new Date().toISOString())
      .order('big') // everyday needs first
      .order('created_at', { ascending: false });
  const term = cleanTerm(needFilters.q);
  const pick = q => {
    if (needFilters.cat) q = q.eq('category', needFilters.cat);
    if (term) q = q.or(searchFilter(term, 'details'));
    return q;
  };
  const q = pick(inCity(base())).range(needFilters.page * PAGE, needFilters.page * PAGE + PAGE - 1);
  const here = city,
    near = !more && city ? nearTo(city) : [];
  if (!more && $('#near')) $('#near').innerHTML = '';
  if (near.length)
    pick(inLand(base()))
      .in('city', near)
      .limit(12)
      .then(({ data }) => {
        const n = $('#near');
        if (n && city === here && data?.length)
          n.innerHTML = `<div class="listhead"><h2>Near ${esc(here)}</h2></div>${data.map(needRow).join('')}`;
      });
  let rows;
  try {
    rows = await run(q);
  } catch {
    rows = [];
  }
  const el = $('#nl2');
  if (!el) return;
  if (term) rows = closest(rows, term, 'details');
  const html = rows.map(needRow).join('');
  if (more) el.insertAdjacentHTML('beforeend', html);
  else {
    el.innerHTML =
      html ||
      emptyState(
        term || needFilters.cat ? 'No needs found' : 'Nobody has asked yet',
        term || needFilters.cat
          ? 'Try another word or category.'
          : 'Need a heater, school books or a cot? Ask here. Your name is not shown.',
        term ? askButton(needFilters.q) : '<a class="btn" href="#/ask">Ask for something</a>',
      );
    if (term && !html) wireAsk(needFilters.q);
  }
  $('#nm').innerHTML = rows.length === PAGE ? '<button class="btn line" type="button" id="nmb">Show more</button>' : '';
  $('#nmb')?.addEventListener('click', () => loadNeeds(true));
}
async function need(id) {
  view('<div class="form"><div class="skel" style="aspect-ratio:3/1;margin-top:20px"></div></div>');
  const [nr, cr] = await Promise.all([
    db.from('needs').select(NEED_COLS).eq('id', id).maybeSingle(),
    db.rpc('need_card', { n: id }),
  ]);
  if (route().name !== 'need' || +route().id !== id) return;
  const n = nr.data,
    card = cr.data;
  if (!n)
    return view(
      emptyState(
        'This need is closed',
        'Someone already helped, or it was removed.',
        '<a class="btn" href="#/needs">See other needs</a>',
      ),
    );
  const mine = !!card?.mine,
    open = n.status === 'open' && new Date(n.expires_at) > new Date();
  const ST = {
    matched: 'Someone already has this and is giving it.',
    met: faith() ? 'This need was met. Alhamdulillah.' : 'This need was met. Thank you.',
    closed: 'This need is closed.',
  };
  const action = mine
    ? `<a class="btn" href="#/mine" id="tomine">Manage my need</a>${open ? `<a class="btn line" href="#/ask/${+n.id}">${icon('edit')}Edit</a>` : ''}`
    : open
      ? `<button class="btn" id="have" type="button">${icon('gift')}I have this</button>`
      : '';
  view(
    `<div class="form needpage"><a class="linkbtn backlink" href="#/needs">${icon('back')}All needs</a>
  ${needTag(n, mine)}<div class="needhead"><span class="ci">${icon(n.category)}</span><div><div class="small">Someone needs</div><h1>${esc(n.title)}</h1></div></div>
  <div class="where"><span>${icon('pin')}${esc(placeText(n))}</span><span>${icon('clock')}${ago(n.created_at)}</span><span>${icon('tag')}${esc(n.category)}</span>${open ? byLabel(n) : ''}</div>
  ${n.details ? `<h2 class="t-sec" style="margin:16px 0 0">Details</h2><p class="desc">${postText(n.details)}</p>` : ''}
  ${n.pickup && open ? `<p class="small behalf">${icon('box')}Can collect it, or pay for delivery.</p>` : ''}
  ${card && !mine ? `<div class="trust"><span class="badge">${icon(card.google ? 'verified' : 'user')}</span><div><div class="t1">About this person${kindBadge(card)}</div><div class="t2">${trustHtml(card, 'asker')}</div></div></div>` : ''}
  ${mine ? `<div class="status">This is your need. ${open ? 'We will tell you when someone has it.' : ST[n.status] || 'It is hidden because 30 days passed.'}</div>` : open ? '' : `<div class="status no">${ST[n.status] || 'This need has expired.'}</div>`}
  ${!mine && open && sendable(n.category) && isFar(n) ? `<div class="status farnote">${icon('box')}<span>This person is in ${esc(n.city)}. You can still help: give the item to a courier, and they pay the courier.</span></div>` : ''}
  <div class="actionbar">${action}<button class="icon-btn" id="share" type="button" aria-label="Share this need">${icon('share')}</button></div>
  ${open ? `<div class="pass"><p><b>${mine ? 'Tell more people' : 'Not in your home?'}</b> <span>${mine ? 'Your name is not in the message.' : 'Maybe someone you know has it.'}</span></p><button class="btn line" id="wa" type="button">${icon('chat')}Send to a WhatsApp group</button></div>` : ''}
  <details class="safety"><summary>${icon('shield')}Give safely</summary><ul><li>Give only things that are safe to use, and be honest about any problem.</li><li>Meet in a public place in daylight.</li><li>The item is free. If you both choose delivery, the receiver pays only the courier, when the item arrives. Never send money in advance, and report anyone who asks.</li></ul></details>
  ${mine ? '' : '<button class="linkbtn" id="rep" type="button">Report this need</button>'}
  ${profile?.is_admin ? adminBar('need', n) : ''}</div>`,
    { bar: innerWidth < 900 },
  );
  $('#tomine')?.addEventListener('click', () => {
    tab = 'needs';
  });
  const askText = `Someone in ${placeText(n)} needs: ${n.title}. Do you have one at home?`;
  $('#share').onclick = () => shareIt('Share this need', askText, postLink('need', n.id));
  $('#wa')?.addEventListener('click', () => toWhatsApp(askText, postLink('need', n.id, 'whatsapp')));
  $('#rep')?.addEventListener('click', () => report({ need_id: n.id }, 'need'));
  $('#have')?.addEventListener('click', () => haveIt(n));
  wireAdminBar(() => need(id));
}
async function haveIt(n) {
  if (!needLogin('Sign in to help this neighbour')) return;
  const { data: all } = await db.rpc('my_items');
  const own = (all || [])
    .filter(i => i.status === 'available' && !i.hidden && new Date(i.expires_at) > new Date())
    .slice(0, 20);
  if (!own?.length) {
    location.hash = '#/give/' + n.id;
    return;
  }
  sheet(`<h2>What are you giving?</h2><p class="sub">Choose an item you already posted, or add a new one. The person sees it first and says yes or no.</p>
  <div class="menu"><a href="#/give/${+n.id}" data-act="close">${icon('camera')}Add a new item</a>${own
    .map(i => {
      const src = photoUrl(i.photos?.[0]);
      return `<button type="button" data-own="${+i.id}">${src ? `<img alt="" src="${esc(src)}" class="mthumb">` : icon(i.category)}<span class="cut">${esc(i.title)}</span></button>`;
    })
    .join('')}</div>`);
  $$('[data-own]', dlg).forEach(
    b =>
      (b.onclick = async () => {
        const it = own.find(x => x.id === +b.dataset.own);
        dlg.close();
        if (
          !(await confirmBox(
            'Give this item?',
            `"${it.title}" will be kept for this person until they say yes or no. If they say yes, a chat opens.`,
            'Yes, offer it',
          ))
        )
          return;
        try {
          await run(db.rpc('offer_need', { n: n.id, i: it.id }));
          offerSent(it.title);
        } catch {
          need(n.id);
        }
      }),
  );
}
async function ask(id) {
  if (!needLogin('Sign in to ask for something'))
    return view(
      emptyState(
        'Ask for what you need',
        'Sign in and tell your neighbours. Your name is not shown.',
        '<button class="btn" data-act="login" type="button">Sign in</button>',
      ),
    );
  let old = null;
  if (id) {
    const [a, b] = await Promise.all([
      db.from('needs').select(NEED_COLS).eq('id', id).maybeSingle(),
      db.rpc('need_card', { n: id }),
    ]);
    old = b.data?.mine ? a.data : null;
    if (!old || old.status !== 'open')
      return view(
        emptyState(
          'You can not edit this need',
          'It is closed, or it is not yours.',
          '<a class="btn" href="#/needs">See all needs</a>',
        ),
      );
  }
  const draft = old ? null : takeAsk();
  if (draft) dropAsk();
  const f = old
    ? {
        title: old.title,
        desc: old.details || '',
        cat: old.category,
        country: old.country,
        city: old.city,
        area: old.area,
        by: old.need_by || '',
        pickup: !!old.pickup,
      }
    : {
        title: draft?.title || '',
        desc: '',
        cat: draft?.cat || '',
        country: homeLand(),
        city: homeCity(homeLand()),
        area: '',
        by: '',
        pickup: false,
      };
  await loadCities(f.country);
  const paint = keep => {
    const list = areasOf(f.city, f.country),
      other = f.area && !list.includes(f.area);
    view(
      `<div class="form"><h1 class="t-page">${old ? 'Edit your need' : 'What do you need?'}</h1><p class="sub">Your name is not shown. You don't have to say why you need it.</p>
   <label class="f" for="t">I need</label><input id="t" maxlength="80" placeholder="For example: room heater" value="${esc(f.title)}"><div id="bw"></div>
   <label class="f" for="d">Details (optional)</label><textarea id="d" rows="3" maxlength="800" placeholder="For example: size 10, blue or black">${esc(f.desc)}</textarea><p class="small" id="dh" style="margin:6px 0 0">${ASK_HINT[f.cat] || 'Write the size, type or colour.'}</p><p class="small" style="margin:2px 0 0">Everyone can read this. Do not write private problems, your address or your number.</p>
   <label class="f">Category</label><div class="catgrid" id="cg">${CATS.map(c => `<button type="button" data-c="${esc(c)}" aria-pressed="${f.cat === c}">${icon(c)}${esc(c)}</button>`).join('')}</div>
   ${old ? '' : landSwitch(f)}<label class="f" for="ci">City</label>${cityField('ci', f.city, f.country)}
   <label class="f" for="a">Area or sector</label>${list.length ? `<select id="a"><option value="">Choose your area</option>${opts(list, other ? '' : f.area)}<option value="__other"${other ? ' selected' : ''}>Other area</option></select>` : ''}
   <input id="ao" maxlength="60" placeholder="Type your area" value="${esc(other || !list.length ? f.area : '')}"${list.length && !other ? ' hidden' : ''} style="margin-top:8px" aria-label="Your area">
   <label class="f" for="by">I need it before (optional)</label><input id="by" type="date" min="${isoDay(0)}" max="${isoDay(180)}" value="${esc(f.by)}">
   <label class="check"><input type="checkbox" id="pk"${f.pickup ? ' checked' : ''}> ${f.country === 'PK' ? 'I can collect it, or pay for Bykea.' : 'I can collect it, or pay for delivery.'}</label>
   <div class="note"><b>Please remember:</b> ask for things, not money. No medicines, weapons, SIMs or documents. You can have 5 open needs at one time.</div></div>
   <div class="footbar"><div class="in"><a class="btn line" href="${old ? '#/mine' : '#/needs'}">Cancel</a><button class="btn" id="nx" type="button">${old ? 'Save changes' : 'Ask neighbours'}</button></div></div>`,
      { bar: true, keepScroll: keep },
    );
    if (!old) wireLandSwitch(f, paint);
    $('#t').oninput = e => (f.title = e.target.value);
    $('#d').oninput = e => (f.desc = e.target.value);
    numberHint($('#d'), 'We will hide your number. You can share it in the chat when someone has it.');
    watchBig(
      $('#t'),
      $('#bw'),
      tagBox(
        false,
        'This is a big wish',
        'Write in the details what you will use it for. Would an older one or some parts also help? Write that too, so more people can say yes. You can have one big wish at a time.',
      ),
    );
    $('#by').onchange = e => (f.by = e.target.value);
    $('#pk').onchange = e => (f.pickup = e.target.checked);
    $$('#cg button').forEach(
      b =>
        (b.onclick = () => {
          f.cat = b.dataset.c;
          $('#dh').textContent = ASK_HINT[f.cat] || 'Write the size, type or colour.';
          $$('#cg button').forEach(x => x.setAttribute('aria-pressed', x === b));
        }),
    );
    if (f.country !== 'PK') $('#ci').oninput = e => (f.city = e.target.value);
    else
      $('#ci').onchange = e => {
        f.city = e.target.value;
        f.area = '';
        paint(true);
      };
    $('#a')?.addEventListener('change', e => {
      const v = e.target.value;
      $('#ao').hidden = v !== '__other';
      f.area = v === '__other' ? $('#ao').value.trim() : v;
      if (v === '__other') $('#ao').focus();
    });
    $('#ao').oninput = e => (f.area = e.target.value.trim());
    $('#nx').onclick = async e => {
      const b = e.target.closest('button'),
        title = f.title.trim();
      if (title.length < 3) {
        $('#t').focus();
        return toast('Please write what you need');
      }
      if ($('#bw').firstChild && f.desc.replace(/\s/g, '').length < 20) {
        $('#d').focus();
        return toast('Please write what you will use it for');
      }
      if (!f.cat) return toast('Please choose a category');
      if (f.country !== 'PK') f.city = townName(f.city, f.country);
      if (f.city.length < 2) return toast('Please write your city or town');
      if (!f.area || f.area.length < 2) return toast('Please choose or type your area');
      b.disabled = true;
      const row = {
        title,
        details: f.desc.trim() || null,
        category: f.cat,
        city: f.city,
        area: f.area.slice(0, 60),
        ...spotRow(f.city, f.country),
        need_by: f.by || null,
        pickup: f.pickup,
      };
      try {
        if (old) {
          await run(db.from('needs').update(row).eq('id', old.id));
          toast('Changes saved');
          location.hash = '#/need/' + old.id;
          return;
        }
        const r = await run(db.from('needs').insert(row).select('id').single());
        view(`<div class="success"><svg class="flybox" viewBox="0 0 240 200" aria-hidden="true">${ART().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><h1>Your neighbours can see it now</h1><p class="sub">When someone has ${esc(title)}, we will tell you. You look at it first and say yes or no. Your name stays hidden until you say yes.</p>
     <div class="actions" style="justify-content:center"><a class="btn" href="#/need/${+r.id}">View my need</a><a class="btn line" href="#/needs">See all needs</a></div><div id="fits"></div></div>`);
        myMatches().then(m => {
          const el = $('#fits');
          if (el) el.innerHTML = matchBox(m.for_me.filter(x => +x.need === +r.id).slice(0, 3), true);
        });
        celebrate();
        if (hasNumber(title + ' ' + f.desc + ' ' + f.area)) teamNotices();
        else askAlerts();
      } catch {
        b.disabled = false;
      }
    };
  };
  paint();
}
