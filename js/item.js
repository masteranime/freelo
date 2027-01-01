// One item: photos, details, asking for it, reporting it.
'use strict';
const REQ_TEXT = {
  pending: ['wait', 'Your request was sent. The giver will choose someone soon.'],
  accepted: ['', 'The giver chose you. Open the chat and agree on the details.'],
  declined: ['no', 'The giver chose someone else this time. New items come every day.'],
  closed: ['no', 'This item was given to someone else.'],
  offered: ['', 'A neighbour wants to give you this for your need. Your name is hidden until you say yes.'],
};
const trustHtml = (c, who) => {
  if (!c) return '';
  const bits = [`Joined ${esc(c.since)}`];
  if (who === 'giver') {
    bits.push(+c.given ? plural(+c.given, 'item given', 'items given') : 'new giver');
    if (+c.thanks) bits.push(plural(+c.thanks, 'thank you received', 'thank yous received'));
  } else {
    if (+c.given) bits.push(plural(+c.given, 'item given', 'items given'));
    bits.push(+c.received ? `received ${+c.received} before` : 'first request');
    if (+c.thanked) bits.push(`said thanks ${plural(+c.thanked, 'time', 'times')}`);
  }
  if (+c.score) bits.push(`Kindness score ${+c.score}`);
  if (+c.missed > 1) bits.push(`missed ${+c.missed} pickups`);
  if (c.google) bits.push('signed in with Google');
  return bits.join(', ');
};
const ITEM_COLS =
  'id,title,description,category,condition,country,city,area,photos,status,created_at,expires_at,hidden,hidden_note,behalf,rider,big,checked';
async function item(id) {
  view(
    '<div class="item"><div class="gal"><div class="skel" style="aspect-ratio:1/1;border-radius:0"></div></div></div>',
  );
  const left = () => route().name !== 'item' || +route().id !== id; // the person already opened another page
  const i = (await db.from('items').select(ITEM_COLS).eq('id', id).maybeSingle()).data;
  if (left()) return;
  if (!i)
    return view(
      emptyState(
        'This item is not available',
        'It was given away, removed, or the link is wrong.',
        '<a class="btn" href="#/">Browse other items</a>',
      ),
    );
  const [reqRes, cardRes] = await Promise.all([
    user
      ? db.from('requests').select('id,status,courier').eq('item_id', id).eq('user_id', user.id).maybeSingle()
      : { data: null },
    db.rpc('giver_card', { i: id }),
  ]);
  if (left()) return;
  const myReq = reqRes.data,
    giver = cardRes.data,
    mine = !!(user && giver?.mine);
  const pics = (i.photos || []).map(photoUrl).filter(Boolean);
  let action = '',
    status = '';
  if (mine) {
    action = `<a class="btn" href="#/mine">See requests</a><a class="btn line" href="#/edit/${+i.id}">${icon('edit')}Edit</a>`;
    status = i.hidden
      ? `<div class="status no">Hidden by the Freelo team. ${esc(i.hidden_note || '')}</div>`
      : `<div class="status">This is your item. ${i.status === 'available' ? 'People can ask for it now.' : 'Status: ' + esc(i.status) + '.'}</div>`;
  } else if (i.hidden) status = `<div class="status no">This post is hidden while the Freelo team checks it.</div>`;
  else if (myReq) {
    const [cls, text] =
      myReq.status === 'pending' && i.status === 'reserved'
        ? ['wait', 'The giver chose someone else for now. You stay on the list, in case the plan changes.']
        : REQ_TEXT[myReq.status] || REQ_TEXT.pending;
    status = `<div class="status ${cls}">${text}</div>`;
    if (myReq.status === 'accepted')
      action = `<a class="btn" href="#/chat/${+myReq.id}">${icon('chat')}Open chat with the giver</a>`;
    if (myReq.status === 'offered')
      action = `<button class="btn" type="button" data-yes="${+myReq.id}"${myReq.courier ? ' data-courier' : ''}>${icon('check')}Yes, I want it</button><button class="btn line" type="button" data-no="${+myReq.id}">No, thank you</button>`;
    if (myReq.status === 'pending')
      action = `<button class="btn line" id="cancel" type="button">Cancel my request</button>`;
  } else if (i.status === 'available' && !i.hidden)
    action = `<button class="btn" id="ask" type="button">${icon('heart')}Ask for this item</button>`;
  else
    status = `<div class="status ${i.status === 'given' ? 'no' : 'wait'}">${i.status === 'given' ? 'This item is already given to someone.' : 'This item is reserved for someone. If the plan changes, it will be free to ask for again.'}</div>`;
  const far = !mine && !myReq && !i.hidden && i.status === 'available' && sendable(i.category) && isFar(i);
  const shareBtn = `<button class="icon-btn" id="share" type="button" aria-label="Share this item">${icon('share')}</button>`;
  view(
    `<div class="item">
  <div class="gal"><div class="track" id="track">${pics.length ? pics.map((p, n) => `<img alt="${esc(i.title)}, photo ${n + 1}" src="${esc(p)}" role="button" tabindex="0" data-photo="${n}"${n ? ' loading="lazy"' : ''}>`).join('') : `<div class="noimg">${icon(i.category)}</div>`}</div>
   ${pics.length > 1 ? `<div class="gdots" aria-hidden="true">${pics.map((_, n) => `<i${n ? '' : ' class="on"'}></i>`).join('')}</div>` : ''}
   ${pics.length > 1 ? `<button class="garrow prev" type="button" aria-label="Previous" hidden>${icon('back')}</button><button class="garrow next" type="button" aria-label="Next">${icon('next')}</button>` : ''}
   ${pics.length ? `<button class="expand" type="button" aria-label="See the full photo">${icon('expand')}</button>` : ''}
   <button class="icon-btn back" type="button" id="bk" aria-label="Back">${icon('back')}</button></div>
  <div>
   ${itemTag(i, mine)}<h1>${esc(i.title)}</h1>
   <div class="where"><span>${icon('pin')}${esc(placeText(i))}</span><span>${icon('clock')}${ago(i.created_at)}</span></div>
   <div class="facts"><div class="fact">${icon(i.category)}<div><small>Category</small><b>${esc(i.category)}</b></div></div><div class="fact">${icon('star')}<div><small>Condition</small><b>${esc(i.condition)}</b></div></div></div>
   ${i.behalf ? `<p class="small behalf">${icon('user')}Posted for someone who does not use Freelo.</p>` : ''}
   ${i.rider && i.status === 'available' ? `<p class="small behalf">${icon('box')}${i.country === 'PK' ? 'Bykea pickup is fine.' : 'Courier pickup is fine.'} The receiver pays the rider.</p>` : ''}
   <h2 class="t-sec" style="margin:16px 0 0">Description</h2>
   ${i.description ? `<p class="desc">${postText(i.description)}</p>` : `<p class="desc sub">${mine ? 'You did not add a description. Tap Edit to tell people what is good and what is not.' : 'The giver did not add a description. If you are chosen, ask in the chat before you travel.'}</p>`}
   ${giver && !mine ? `<div class="trust"><span class="badge">${icon(giver.google ? 'verified' : 'user')}</span><div><div class="t1">About the giver${kindBadge(giver)}</div><div class="t2">${trustHtml(giver, 'giver')}</div></div></div>` : ''}
   ${status}
   ${far ? `<div class="status farnote">${icon('box')}<span>This is in ${esc(i.city)}, far from you. You can ask for it by courier and pay only the courier.</span></div>` : ''}
   <div class="actionbar">${action}${shareBtn}</div>
   <details class="safety"><summary>${icon('shield')}${faith() ? 'This is charity. Stay safe.' : 'Given freely. Stay safe.'}</summary><ul>
    <li>Items are given as they are, with no guarantee. Check the item before you take it.</li>
    <li>Check electronics, appliances, baby items and food carefully before using them.</li>
    <li>Meet in a public place in daylight and bring someone with you.</li>
    <li>The item is free. If you both choose delivery, the receiver pays only the courier, when the item arrives. Never send money in advance, and report anyone who asks.</li></ul></details>
   ${mine ? '' : `<button class="linkbtn" id="rep" type="button">Report this post</button>`}
   ${profile?.is_admin ? adminBar('item', i) : ''}
  </div></div>`,
    { bar: innerWidth < 900 },
  );
  $('#bk').onclick = () => (history.length > 1 ? history.back() : (location.hash = '#/'));
  const tr = $('#track');
  const shown = () => Math.round(tr.scrollLeft / tr.clientWidth);
  const slideTo = (n, smooth = true) =>
    tr.scrollTo({ left: n * tr.clientWidth, behavior: smooth && !calm() ? 'smooth' : 'instant' });
  if (pics.length > 1) {
    tr.addEventListener(
      'scroll',
      () => {
        const n = shown();
        $$('.gdots i').forEach((d, k) => d.classList.toggle('on', k === n));
        $('.garrow.prev').hidden = n === 0;
        $('.garrow.next').hidden = n === pics.length - 1;
      },
      { passive: true },
    );
    $('.garrow.prev').onclick = () => slideTo(shown() - 1);
    $('.garrow.next').onclick = () => slideTo(shown() + 1);
  }
  const openAt = n => openPhotos(pics, n, i.title, last => slideTo(last, false));
  $$('[data-photo]').forEach(p => {
    p.onclick = () => openAt(+p.dataset.photo);
    p.onkeydown = e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      openAt(+p.dataset.photo);
    };
  });
  $('.expand')?.addEventListener('click', () => openAt(shown()));
  $('#share').onclick = async () => {
    const url = postLink('item', i.id),
      text = `${i.title} is free on Freelo (${placeText(i)})`;
    shareIt('Share this item', text, url);
  };
  $('#ask')?.addEventListener('click', () => {
    if (!needLogin('Sign in to ask for this item')) return;
    sheet(`<h2>Ask for ${esc(i.title)}</h2><p class="sub">Your name is not shown. The giver sees this note, when you joined and how many items you gave and received before. They see your first name only if they choose you.</p>
   <form id="rf">${
     sendable(i.category)
       ? `<label class="f">How will you get it?</label><div class="seg how" id="how"><button type="button" data-h="meet" aria-pressed="${!far}">I will pick it up</button><button type="button" data-h="courier" aria-pressed="false">By courier, I pay the courier</button></div>`
       : ''
   }<textarea id="note" rows="3" maxlength="300" placeholder="Optional: when you can pick it up, for example 'I can come to ${esc(i.area)} after 5 pm'"></textarea>
   <label class="check"><input type="checkbox" required> <span id="agree">I will check the item myself and meet in a public place.</span></label>
   <p class="status" id="cost">Asking uses 1 point. It comes back if you are not chosen.</p>
   <div class="actions"><button class="btn wide">Send request</button></div></form>`);
    askCost();
    numberHint($('#note'), 'We will hide your number. If you are chosen, you can share it in the chat.');
    let how = far ? '' : 'meet';
    $$('#how button').forEach(
      b =>
        (b.onclick = () => {
          how = b.dataset.h;
          $$('#how button').forEach(x => x.setAttribute('aria-pressed', x === b));
          $('#rf input[type=checkbox]').checked = false;
          $('#agree').textContent =
            how === 'courier'
              ? 'I will pay the courier when it arrives, and never send money to the giver.'
              : 'I will check the item myself and meet in a public place.';
          $('#note').placeholder =
            how === 'courier'
              ? 'Optional: write your city, but not your home address'
              : `Optional: when you can pick it up, for example 'I can come to ${i.area} after 5 pm'`;
        }),
    );
    $('#rf').onsubmit = async e => {
      e.preventDefault();
      if (!how) return toast('Please choose how you will get it');
      const b = $('.actions button', e.target),
        number = hasNumber($('#note').value);
      b.disabled = true;
      try {
        await run(
          db
            .from('requests')
            .insert({ item_id: i.id, note: $('#note').value.trim() || null, courier: how === 'courier' }),
        );
        dlg.close();
        toast('Request sent. If you are chosen, we email you too. Please check Spam.');
        celebrate();
        if (number) teamNotices();
        else askAlerts();
        item(id);
      } catch {
        b.disabled = false;
      }
    };
  });
  $('#cancel')?.addEventListener('click', async () => {
    if (
      await confirmBox('Cancel your request?', 'The giver will no longer see your request.', 'Cancel request', true)
    ) {
      await run(db.from('requests').delete().eq('id', myReq.id));
      toast('Request cancelled');
      item(id);
    }
  });
  $('#rep')?.addEventListener('click', () => report({ item_id: i.id }, 'post'));
  wireOffers(app, () => {
    location.hash = '#/offers';
  });
  wireAdminBar(() => item(id));
}
// a link with its own preview; ?from tells the admin how many people came from shared posts
const postLink = (kind, id, from = 'share') => `${SHARE}${kind}/${+id}?from=${from}`;
function toWhatsApp(text, url) {
  text = window.freeloUrdu?.say(text) || text;
  open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
}
async function shareIt(title, text, url) {
  text = window.freeloUrdu?.say(text) || text;
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Freelo', text, url });
    } catch {}
    return;
  }
  sheet(
    `<h2>${title}</h2><div class="menu"><a href="${esc('https://wa.me/?text=' + encodeURIComponent(text + ': ' + url))}" target="_blank" rel="noopener noreferrer">${icon('chat')}Share on WhatsApp</a><button type="button" id="cp">${icon('share')}Copy link</button></div>`,
  );
  $('#cp').onclick = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast('Link copied');
    } catch {
      toast(url);
    }
    dlg.close();
  };
}
function report(target, what) {
  if (!needLogin('Sign in to report')) return;
  sheet(`<h2>Report this ${what}</h2><form id="pf"><div class="seg" id="why">${['Asking for money', 'Banned item', 'Scam or fake', 'Rude or unsafe', 'Other'].map(r => `<button type="button" data-k="${r}" aria-pressed="false">${r}</button>`).join('')}</div>
  <textarea id="more" rows="2" maxlength="200" placeholder="Anything else (optional)" style="margin-top:12px"></textarea>
  ${target.request_id ? '<p class="small" style="margin-top:10px">To check your report, the Freelo team will be able to read this chat.</p>' : ''}
  <div class="actions"><button class="btn wide">Send report</button></div></form>`);
  let why = '';
  $$('#why button', dlg).forEach(
    b =>
      (b.onclick = () => {
        why = b.dataset.k;
        $$('#why button', dlg).forEach(x => x.setAttribute('aria-pressed', x === b));
      }),
  );
  $('#pf').onsubmit = async e => {
    e.preventDefault();
    if (!why) return toast('Pick a reason');
    try {
      await run(
        db.from('reports').insert({ ...target, reason: (why + '. ' + $('#more').value.trim()).trim().slice(0, 300) }),
      );
      dlg.close();
      toast('Report sent. Thank you for keeping Freelo safe.');
    } catch {}
  };
}
async function askAlerts() {
  if (!pushOk() || Notification.permission !== 'default' || store.get('freelo-ask-push')) return;
  store.set('freelo-ask-push', '1');
  setTimeout(async () => {
    if (
      await confirmBox(
        'Get an alert when something happens?',
        'We will tell you when a giver chooses you or sends a message. Nothing else.',
        'Turn on alerts',
      )
    )
      pushOn();
  }, 900);
}
