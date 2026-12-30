// Chats between a giver and the person they chose.
'use strict';
async function chats() {
  if (!needLogin('Sign in to see your chats'))
    return view(
      emptyState(
        'Your chats live here',
        'When a giver chooses you, or you choose someone, a chat opens here.',
        '<button class="btn" data-act="login" type="button">Sign in</button>',
      ),
    );
  const first = !$('#chatlist');
  if (first)
    view(
      `<h1 class="t-page">Chats</h1><p class="sub">A chat opens when a giver chooses someone for an item.</p><div id="chatlist"><div class="skel" style="aspect-ratio:5/1"></div></div>`,
    );
  let rows;
  try {
    rows = await run(db.rpc('my_chats'));
  } catch {
    rows = [];
  }
  const el = $('#chatlist');
  if (!el) return;
  if (first)
    el.innerHTML =
      rows
        .map(c => {
          const last = c.last_at
            ? (c.last_mine ? 'You: ' : '') +
              (c.last_image
                ? 'Sent a photo'
                : esc(PICKUP_RE.test(c.last_body || '') ? 'Pickup: ' + pickupText(c.last_body.slice(13)) : c.last_body))
            : c.i_am_giver
              ? 'Say salam and suggest a public place.'
              : 'The giver chose you. Say salam!';
          return `<a class="row chatrow" href="#/chat/${+c.request_id}"><span class="avatar">${avatarHtml(c.other_name, c.other_avatar)}</span>
   <div class="grow"><b>${esc(c.other_name)}</b><div class="line2">${c.i_am_giver ? 'Giving' : 'Receiving'}: ${esc(c.item_title)}</div><div class="last ${+c.unread ? 'new' : ''}">${last}</div></div>
   <div class="side"><span class="small">${c.last_at ? ago(c.last_at) : ''}</span>${+c.unread ? `<span class="unread">${+c.unread}</span>` : ''}${c.item_status === 'given' ? '<span class="pill done">Given</span>' : ''}</div></a>`;
        })
        .join('') ||
      emptyState(
        'No chats yet',
        'Ask for an item you need, or give something away. When someone is chosen, the chat appears here.',
        '<a class="btn" href="#/">Browse free items</a>',
      );
}
const signed = {};
async function chatImg(path) {
  if (!CHAT_RE.test(path || '')) return '';
  if (signed[path]) return signed[path];
  const { data } = await db.storage.from('chat').createSignedUrl(path, 3600);
  return (signed[path] = data?.signedUrl || '');
}
async function chat(id) {
  if (!needLogin('Sign in to open your chats')) return;
  const r = (
    await db
      .from('requests')
      .select('id,status,accepted_at,pickup_at,got_at,courier,sent_at, items(id,title,photos,status,area,city)')
      .eq('id', id)
      .maybeSingle()
  ).data;
  if (!r || r.status !== 'accepted')
    return view(
      emptyState(
        'This chat is closed',
        'The handover was cancelled or the item went to someone else.',
        '<a class="btn" href="#/chats">Back to chats</a>',
      ),
    );
  const [person, thanks] = await Promise.all([
    db.rpc('chat_peer', { r: id }),
    db.from('thanks').select('request_id').eq('request_id', id),
  ]);
  const other = person.data || { name: 'Neighbour' },
    giver = !!other.giver,
    otherId = other.id;
  const given = r.items.status === 'given',
    thanked = (thanks.data || []).length > 0,
    sent = r.courier && !!r.sent_at;
  const noteOff = store.get('freelo-chatnote');
  view(`<div class="chat"><header><a href="#/chats" class="icon-btn" aria-label="Back to chats">${icon('back')}</a>
   <span class="avatar">${avatarHtml(other.name, other.avatar)}</span>
   <div class="who"><b>${esc(other.name)}</b><a href="#/item/${+r.items.id}">${giver ? 'Giving' : 'Receiving'}: ${esc(r.items.title)}</a></div>
   <button type="button" class="icon-btn" id="menu" aria-label="Chat options">${icon('more')}</button></header>
  ${given ? '' : noteOff ? '' : `<div class="cnote" id="cnote">${icon('shield')}${r.courier ? 'Pay only the courier. Never send money to anyone here.' : 'Meet in public, in daylight. Never send money.'}<button type="button" id="cnx" aria-label="Hide tip">${icon('x')}</button></div>`}
  ${given || !r.courier ? '' : `<div class="cnote pick">${icon('box')}<span class="grow">${sent ? `Sent by courier ${ago(r.sent_at)}` : giver ? 'Send it by courier. They pay the courier.' : 'It comes by courier. You pay the courier.'}</span><button type="button" class="btn sm line" id="chow">How it works</button>${giver ? (sent ? '' : '<button type="button" class="btn sm" id="sentb">I sent it</button>') : '<button type="button" class="btn sm" id="gotb">I got it</button>'}</div>`}
  ${given || r.courier ? '' : `<div class="cnote pick">${icon('clock')}<span class="grow">${r.pickup_at ? `Pickup: ${esc(pickupText(r.pickup_at))}` : 'No pickup time yet'}</span><button type="button" class="btn sm line" id="pkb">${r.pickup_at ? 'Change' : 'Set time'}</button>${giver ? '<button type="button" class="btn sm" id="givb">Mark as given</button>' : '<button type="button" class="btn sm" id="gotb">I got it</button>'}</div>`}
  ${given && !giver && !r.got_at && !thanked ? `<div class="thanksbar">${icon('check')}<span>Did you get the item? Please confirm.</span><button class="btn sm" id="gotb" type="button">I got it</button></div>` : ''}
  ${given && !giver && !thanked && r.got_at ? `<div class="thanksbar" id="tb">${icon('heart')}<span>Got the item? Say thank you to ${esc(other.name)}.</span><button class="btn sm honey" id="ty" type="button">Say thanks</button></div>` : ''}
  ${given && (giver || thanked) ? `<div class="cnote">${icon('check')}This item was handed over. Thank you for sharing.</div>` : ''}
  <div class="msgs" id="msgs" aria-live="polite"></div>
  <div class="quick" id="quick">${(r.courier ? (giver ? [hello(), 'Which courier is easy for you?', 'Which courier office is near you?', 'I can send it tomorrow'] : [hello(), 'I will pay the courier', 'Can you send it to the courier office near me?', 'When can you send it?']) : giver ? [hello(), `Can you come to ${r.items.area}?`, 'What time suits you?', 'I am here now'] : [hello(), 'When can I pick it up?', 'Where should we meet?', thanksWord() + ', I am on my way']).map(t => `<button type="button">${esc(t)}</button>`).join('')}</div>
  <form class="composer" id="cf"><button type="button" class="icon-btn" id="pic" aria-label="Send a photo">${icon('camera')}</button><button type="button" class="icon-btn" id="loc" aria-label="Share a meeting point">${icon('pin')}</button>
   <input id="m" maxlength="500" placeholder="Write a message" aria-label="Message" autocomplete="off"><button class="icon-btn send" aria-label="Send">${icon('send')}</button>
   <input type="file" id="cfile" accept="image/*" class="sr"></form></div>`);
  const markGiven = async () => {
    await run(db.from('items').update({ status: 'given' }).eq('id', r.items.id));
    toast(givenWords());
    celebrate();
    chat(id);
  };
  $('#givb')?.addEventListener('click', async () => {
    if (await confirmBox('Did you give it?', 'Tap yes only after they have the item.', 'Yes, mark as given'))
      markGiven().catch(() => {});
  });
  const box = $('#msgs');
  let last = '',
    loaded = false;
  const bodyHtml = m => {
    const t = String(m.body || '');
    const mm = t.match(/^Meeting point: (https:\/\/\S+)$/);
    if (mm && MAP_RE.test(mm[1]))
      return `<a class="map" href="${esc(mm[1])}" target="_blank" rel="noopener noreferrer">${icon('pin')}Meeting point, open in Maps</a>`;
    const pk = PICKUP_RE.exec(t);
    if (pk) return `<b class="pkmsg">${icon('clock')}Pickup: ${esc(pickupText(pk[1]))}</b>`;
    return esc(t);
  };
  const add = m => {
    if (box.querySelector(`[data-id="${+m.id}"]`)) return;
    $('.empty-chat', box)?.remove();
    const day = new Date(m.created_at).toDateString();
    if (day !== last) {
      last = day;
      box.insertAdjacentHTML(
        'beforeend',
        `<div class="day">${esc(day === new Date().toDateString() ? 'Today' : new Date(m.created_at).toLocaleDateString())}</div>`,
      );
    }
    box.insertAdjacentHTML(
      'beforeend',
      `<div class="bubble ${m.sender === user.id ? 'me' : ''}${loaded ? ' new' : ''}" data-id="${+m.id}">${m.image ? `<img alt="Photo in chat" data-img="${esc(m.image)}">` : bodyHtml(m)}<time>${clock(m.created_at)}</time></div>`,
    );
    if (m.image)
      chatImg(m.image).then(u => {
        const im = box.querySelector(`[data-id="${+m.id}"] img`);
        if (im && u) {
          im.src = u;
          im.onload = () => (box.scrollTop = box.scrollHeight);
          im.onclick = () => openPhotos([u], 0, 'Photo in chat');
        }
      });
    box.scrollTop = box.scrollHeight;
  };
  const rows = await run(db.from('messages').select('*').eq('request_id', id).order('id'));
  if (!rows.length)
    box.innerHTML = `<p class="sub empty-chat" style="text-align:center;margin:auto;max-width:30ch">${r.courier ? 'Say salam and agree on the courier. Tap "How it works" to see the steps.' : giver ? 'You chose ' + esc(other.name) + '. Say salam and suggest a public pickup place.' : esc(other.name) + ' chose you. Say salam and agree on a public place and time.'}</p>`;
  rows.forEach(add);
  loaded = true;
  db.rpc('mark_seen', { r: id }).then(badges);
  chan = db
    .channel('c' + id)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages', filter: `request_id=eq.${+id}` },
      p => {
        add(p.new);
        db.rpc('mark_seen', { r: id });
        if (
          (PICKUP_RE.test(p.new.body || '') || (r.courier && /^Sent by courier/.test(p.new.body || ''))) &&
          p.new.sender !== user.id
        )
          chat(id);
      },
    )
    .subscribe();
  const send = async (body, image = null) => {
    body = body.trim().slice(0, 500);
    if (!body) return;
    const m = await run(db.from('messages').insert({ request_id: id, body, image }).select().single());
    add(m);
  };
  $('#cf').onsubmit = async e => {
    e.preventDefault();
    const v = $('#m').value;
    $('#m').value = '';
    try {
      await send(v);
    } catch {
      $('#m').value = v;
    }
  };
  $$('#quick button').forEach(
    b =>
      (b.onclick = () => {
        $('#m').value = b.textContent;
        $('#m').focus();
      }),
  );
  $('#chow')?.addEventListener('click', () => courierHelp(giver));
  $('#sentb')?.addEventListener('click', () => sentSheet(id, () => chat(id)));
  $('#pkb')?.addEventListener('click', () => pickupSheet(id, r.pickup_at, () => chat(id)));
  $('#gotb')?.addEventListener('click', async () => {
    if (await confirmGot(id)) chat(id);
  });
  const late = r.courier
    ? false
    : r.pickup_at
      ? Date.now() - new Date(r.pickup_at) > 18e5
      : Date.now() - new Date(r.accepted_at) > 864e5;
  $('#cnx')?.addEventListener('click', () => {
    store.set('freelo-chatnote', '1');
    $('#cnote').remove();
  });
  $('#pic').onclick = () => $('#cfile').click();
  $('#cfile').onchange = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const blob = await squash(file),
        path = `${+id}/${user.id}/${Date.now()}-${rnd()}.jpg`;
      toast('Sending photo...');
      await run(db.storage.from('chat').upload(path, blob, { contentType: 'image/jpeg' }));
      await send('Photo', path);
    } catch (err) {
      if (err?.message && !err.status) toast(nice(err.message));
    }
  };
  $('#loc').onclick = async () => {
    if (
      !(await confirmBox(
        'Share a meeting point?',
        `Use this when you are standing at the public place where you want to meet, like a market or ${faith() ? 'a mosque gate' : 'a station'}. Don\u2019t share your home.`,
        'Share where I am now',
      ))
    )
      return;
    if (!navigator.geolocation) return toast('Location is not available on this device');
    navigator.geolocation.getCurrentPosition(
      async p => {
        const url = `https://www.google.com/maps?q=${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}`;
        try {
          await send('Meeting point: ' + url);
        } catch {}
      },
      () => toast('Could not get your location. Please allow location and try again.'),
      { enableHighAccuracy: true, timeout: 12000 },
    );
  };
  $('#ty')?.addEventListener('click', () => {
    sheet(`<h2>Say thank you</h2><p class="sub">A short thank you means a lot. ${esc(other.name)} will see it, and it adds to their giver card.</p>
   <form id="tf"><textarea id="tn" rows="2" maxlength="200" placeholder="Optional: ${thanksWord()}, my son loves the bicycle"></textarea><div class="actions"><button class="btn honey wide">${icon('heart')}Send thanks</button></div></form>`);
    $('#tf').onsubmit = async e => {
      e.preventDefault();
      try {
        await run(db.rpc('say_thanks', { r: id, note: $('#tn').value.trim() || null }));
        dlg.close();
        celebrate();
        toast('Thank you sent');
        $('#tb')?.remove();
      } catch {}
    };
  });
  $('#menu').onclick = () => {
    sheet(`<h2>${esc(other.name)}</h2><div class="menu">
   ${giver && r.items.status === 'reserved' ? `<button type="button" id="o-given">${icon('check')}Mark as given (picked up)</button>` : ''}
   <a href="#/item/${+r.items.id}" data-act="close">${icon('eye')}View the item</a>
   ${!given && late ? `<button type="button" id="o-miss" class="danger">${icon('clock')}They did not come</button>` : ''}
   ${!given ? `<button type="button" id="o-cancel" class="danger">${icon('x')}${giver ? 'Cancel handover' : 'I no longer need it'}</button>` : ''}
   <button type="button" id="o-block" class="danger">${icon('block')}Block ${esc(other.name)}</button>
   <button type="button" id="o-report">${icon('flag')}Report this person</button></div>`);
    $('#o-miss')?.addEventListener('click', () => {
      dlg.close();
      reportMissed(id, giver);
    });
    $('#o-given')?.addEventListener('click', async () => {
      dlg.close();
      markGiven().catch(() => {});
    });
    $('#o-cancel')?.addEventListener('click', async () => {
      dlg.close();
      if (
        !(await confirmBox(
          'Cancel this handover?',
          giver ? 'The item will be available for others again.' : 'The giver will be able to choose someone else.',
          'Yes, cancel',
          true,
        ))
      )
        return;
      await run(db.from('requests').delete().eq('id', id));
      toast('Cancelled');
      location.hash = '#/chats';
    });
    $('#o-block').onclick = async () => {
      dlg.close();
      if (
        !(await confirmBox(
          `Block ${other.name}?`,
          'You will not see each other\u2019s items and can not message each other. You can unblock from your profile.',
          'Block',
          true,
        ))
      )
        return;
      try {
        await run(db.from('blocks').insert({ blocker: user.id, blocked: otherId }));
        toast('Blocked');
        location.hash = '#/chats';
      } catch {}
    };
    $('#o-report').onclick = () => report({ request_id: +id }, 'person');
  };
}
