// My stuff: items I give, items I asked for, needs I posted.
'use strict';
let tab = 'giving';
const PILL = {
  pending: '<span class="pill wait">Waiting for the giver</span>',
  accepted: '<span class="pill">The giver chose you</span>',
  declined: '<span class="pill no">Went to someone else</span>',
  closed: '<span class="pill no">Went to someone else</span>',
};
async function mine() {
  if (!needLogin('Sign in to see your items'))
    return view(
      emptyState(
        'Your items and requests live here',
        'Sign in to give things away or ask for them.',
        '<button class="btn" data-act="login" type="button">Sign in</button>',
      ),
    );
  view(
    `<div class="minehead"><h1 class="t-page">My stuff</h1><a class="ptchip" href="#/points">${icon('star')}<span id="ptn">Points</span></a></div><div class="tabsw" role="group" aria-label="Show"><button type="button" data-t="giving" aria-pressed="${tab === 'giving'}">I'm giving</button><button type="button" data-t="getting" aria-pressed="${tab === 'getting'}">I asked for</button><button type="button" data-t="needs" aria-pressed="${tab === 'needs'}">I need</button></div><div id="ml"><div class="skel" style="aspect-ratio:5/1"></div></div>`,
    { keepScroll: mine.keep },
  );
  mine.keep = false;
  $$('[data-t]').forEach(
    b =>
      (b.onclick = () => {
        tab = b.dataset.t;
        mine();
      }),
  );
  myPoints().then(p => p && $('#ptn') && ($('#ptn').textContent = plural(+p.balance, 'point', 'points')));
  const el = $('#ml');
  const fits = tab === 'getting' ? null : await myMatches();
  if (!el.isConnected) return;
  if (tab === 'giving') {
    const items = (await run(db.rpc('my_items'))) || [];
    el.innerHTML =
      matchBox(fits.for_them.slice(0, 5), false) +
      (items
        .map(i => {
          const expired = new Date(i.expires_at) < new Date() && i.status === 'available';
          const rq = (i.requests || []).sort(
            (a, b) =>
              (b.status !== 'pending') - (a.status !== 'pending') || new Date(a.created_at) - new Date(b.created_at),
          );
          const src = photoUrl(i.photos?.[0]);
          const pill = i.hidden
            ? '<span class="pill no">Hidden by the Freelo team</span>'
            : i.status === 'given'
              ? '<span class="pill done">Given</span>'
              : i.status === 'reserved'
                ? `<span class="pill wait">${rq.some(r => r.status === 'offered') ? 'Offered, waiting for their answer' : 'Reserved'}</span>`
                : expired
                  ? '<span class="pill no">Hidden, 30 days passed</span>'
                  : '<span class="pill">Available</span>';
          const primary =
            i.status === 'reserved' && rq.some(r => r.status === 'accepted')
              ? `<button type="button" class="btn sm" data-given="${+i.id}">${icon('check')}Mark as given</button>`
              : expired
                ? `<button type="button" class="btn sm" data-renew="${+i.id}">Show again</button>`
                : '';
          return `<div class="row giverow"><div class="rhead">${src ? `<img class="thumb" alt="" src="${esc(src)}">` : `<span class="thumb">${icon(i.category)}</span>`}
    <div class="grow"><a class="title" href="#/item/${+i.id}">${esc(i.title)}</a><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:3px">${pill}${i.status === 'available' && !expired ? `<span class="small">${rq.length ? plural(rq.length, 'person asked', 'people asked') : 'No requests yet'}</span>` : ''}</div>${i.hidden && i.hidden_note ? `<div class="small" style="margin-top:4px">Reason: ${esc(i.hidden_note)}</div>` : ''}${primary ? `<div class="acts">${primary}</div>` : ''}</div>
    ${i.status !== 'given' ? `<button type="button" class="icon-btn" style="box-shadow:none" data-menu="${+i.id}" aria-label="More options for ${esc(i.title)}">${icon('more')}</button>` : ''}</div>
     ${rq
       .map(r => {
         const chosen = r.status === 'accepted',
           no = [...rq].sort((a, b) => a.id - b.id).indexOf(r) + 1,
           name = esc(
             chosen ? r.name || 'Neighbour' : r.status === 'offered' ? 'A neighbour who needs this' : 'Neighbour ' + no,
           );
         return `<div class="ask"><span class="avatar" style="width:36px;height:36px;cursor:default">${chosen ? avatarHtml(r.name, r.avatar) : icon('user')}</span><div class="grow"><div class="who">${name} <span class="small">${r.status === 'offered' ? 'offered' : 'asked'} ${ago(r.created_at)}</span></div>
      ${r.card ? `<div class="trustline">${icon(r.card.google ? 'verified' : 'user')}<span>${trustHtml(r.card, 'asker')}</span></div>` : ''}${r.courier ? `<div class="far">${icon('box')}<span>${r.to ? `By courier to ${esc(r.to)}. They pay the courier.` : 'By courier. They pay the courier.'}</span></div>` : ''}${r.note ? `<div class="msg">${postText(r.note)}</div>` : ''}
      <div class="acts">${r.status === 'accepted' ? `<a class="btn sm" href="#/chat/${+r.id}">${icon('chat')}Open chat</a><button type="button" class="linkbtn" data-stop="${+r.id}">Cancel handover</button>` : r.status === 'offered' ? `<button type="button" class="linkbtn" data-cancel="${+r.id}">Take back my offer</button>` : i.status === 'available' ? `<button type="button" class="btn sm" data-acc="${+r.id}" data-name="${name}"${r.courier ? ' data-courier' : ''}>Give to ${name}</button><button type="button" class="linkbtn" data-dec="${+r.id}">Not this time</button>` : ''}</div></div></div>`;
       })
       .join('')}
    </div>`;
        })
        .join('') ||
        emptyState(
          'You haven\u2019t given anything yet',
          'That old bicycle could make someone\u2019s day.',
          '<a class="btn" href="#/give">Give an item</a>',
        ));
    const byId = Object.fromEntries(items.map(i => [i.id, i]));
    $$('[data-menu]', el).forEach(
      b =>
        (b.onclick = () => {
          const i = byId[b.dataset.menu],
            expired = new Date(i.expires_at) < new Date();
          sheet(`<h2>${esc(i.title)}</h2><div class="menu">
    <a href="#/edit/${+i.id}" data-act="close">${icon('edit')}Edit post</a>
    ${i.status === 'available' ? `<button type="button" id="m-out">${icon('gift')}I gave it outside Freelo</button>` : ''}
    ${i.status === 'reserved' && (i.requests || []).some(r => r.status === 'accepted') ? `<button type="button" id="m-given">${icon('check')}Mark as given</button>` : ''}
    ${i.status === 'available' && expired ? `<button type="button" id="m-renew">${icon('eye')}Show again for 30 days</button>` : ''}
    <a href="#/item/${+i.id}" data-act="close">${icon('eye')}View post</a>
    <button type="button" class="danger" id="m-del">${icon('trash')}Delete post</button></div>`);
          $('#m-out')?.addEventListener('click', async () => {
            dlg.close();
            if (
              !(await confirmBox(
                'Given outside Freelo?',
                'The post will close and anyone who asked will be told it is gone.',
                'Yes, it is given',
              ))
            )
              return;
            await run(db.from('items').update({ status: 'given' }).eq('id', i.id));
            toast('Thank you for giving');
            celebrate();
            again();
          });
          $('#m-given')?.addEventListener('click', () => {
            dlg.close();
            markGiven(i.id);
          });
          $('#m-renew')?.addEventListener('click', () => {
            dlg.close();
            renew(i.id);
          });
          $('#m-del').onclick = async () => {
            dlg.close();
            if (
              !(await confirmBox(
                'Delete this post?',
                'This can not be undone. Anyone who asked for it will see it is gone.',
                'Delete',
                true,
              ))
            )
              return;
            await run(db.from('items').delete().eq('id', i.id));
            if (i.photos?.length) db.storage.from('photos').remove(i.photos);
            again();
          };
        }),
    );
  } else if (tab === 'needs') {
    const list = (await run(db.rpc('my_needs'))) || [];
    el.innerHTML =
      (list.length
        ? `<p style="margin:0 0 12px"><a class="btn sm" href="#/ask">${icon('plus')}Ask for something</a></p>`
        : '') +
        matchBox(fits.for_me.slice(0, 5), true) +
        list
          .map(n => {
            const expired = n.status === 'open' && new Date(n.expires_at) < new Date();
            const pill = n.hidden
              ? '<span class="pill no">Hidden by the Freelo team</span>'
              : expired
                ? '<span class="pill no">Hidden, 30 days passed</span>'
                : {
                    open: n.offers?.length
                      ? `<span class="pill">${plural(n.offers.length, 'offer', 'offers')} for you</span>`
                      : '<span class="pill wait">Waiting for a giver</span>',
                    matched: '<span class="pill">Someone has it for you</span>',
                    met: '<span class="pill done">Received</span>',
                    closed: '<span class="pill done">Closed</span>',
                  }[n.status];
            return `<div class="row"><span class="thumb">${icon(n.category)}</span><div class="grow"><a class="title" href="#/need/${+n.id}">${esc(n.title)}</a><div style="margin-top:4px">${pill}</div>${n.hidden && n.hidden_note ? `<div class="small" style="margin-top:4px">Reason: ${esc(n.hidden_note)}</div>` : ''}
    ${(n.offers || [])
      .map(o => {
        const src = photoUrl(o.photo);
        return `<div class="offer"><div class="rhead">${src ? `<img class="thumb" alt="" src="${esc(src)}">` : `<span class="thumb">${icon(o.category)}</span>`}<div class="grow"><div class="small">Someone can give you</div><a class="title" href="#/item/${+o.item_id}">${esc(o.title)}</a><div class="small">${esc(o.condition)}, ${esc(o.area)}${o.courier ? ', ' + esc(o.city) : ''}</div></div></div>${o.courier ? `<div class="far">${icon('box')}<span>It comes by courier. You pay only the courier, when it arrives.</span></div>` : ''}${o.description ? `<p class="snip">${postText(o.description)}</p>` : ''}
     <div class="trustline">${icon(o.card?.google ? 'verified' : 'user')}<span>${trustHtml(o.card, 'giver')}</span></div><div class="acts"><button type="button" class="btn sm" data-yes="${+o.id}"${o.courier ? ' data-courier' : ''}>Yes, I want it</button><button type="button" class="btn sm line" data-no="${+o.id}">No, thank you</button></div></div>`;
      })
      .join('')}
    <div class="acts">${n.chat ? `<a class="btn sm" href="#/chat/${+n.chat}">${icon('chat')}Open chat</a>` : ''}${expired ? `<button type="button" class="btn sm" data-nrenew="${+n.id}">Show again</button>` : ''}${n.status === 'open' && !n.hidden ? `<a class="btn sm line" href="#/ask/${+n.id}">Edit</a><button type="button" class="linkbtn" data-nclose="${+n.id}">I don't need it now</button>` : ''}${n.status !== 'matched' ? `<button type="button" class="linkbtn" data-ndel="${+n.id}">Delete</button>` : ''}</div></div></div>`;
          })
          .join('') ||
      emptyState(
        'You haven\u2019t asked for anything',
        'Need a heater, books or a cot? Tell your neighbours. Nobody has to know why.',
        '<a class="btn" href="#/ask">Ask for something</a>',
      );
  } else {
    // someone else got it: help this person ask for the same thing
    const lost = r =>
      !!r.items?.title && r.status !== 'accepted' && (r.status !== 'pending' || r.items.status === 'reserved');
    const reqs = await run(
      db
        .from('requests')
        .select('id,item_id,status,created_at, items(id,title,photos,status,area,city,category)')
        .eq('user_id', user.id)
        .neq('status', 'offered')
        .order('created_at', { ascending: false }),
    );
    el.innerHTML =
      reqs
        .map(r => {
          const src = photoUrl(r.items?.photos?.[0]);
          return `<div class="row">${src ? `<img class="thumb" alt="" src="${esc(src)}">` : `<span class="thumb">${icon(r.items?.category)}</span>`}
   <div class="grow"><a class="title" href="#/item/${+r.item_id}">${esc(r.items?.title || 'Item')}</a><div class="small">${icon('pin')} ${esc(r.items?.area || '')}</div><div style="margin-top:4px">${r.status === 'pending' && r.items?.status === 'reserved' ? '<span class="pill wait">Reserved for someone else</span>' : PILL[r.status] || ''}</div>
    ${lost(r) ? '<p class="small stilln">Still need one? Ask for it, and we tell you when someone has it.</p>' : ''}
    <div class="acts">${r.status === 'accepted' ? `<a class="btn sm" href="#/chat/${+r.id}">${icon('chat')}Open chat</a>` : ''}${lost(r) ? `<button type="button" class="btn sm" data-want="${esc(r.items.title)}">Ask for one</button>` : ''}${r.status === 'pending' ? `<button type="button" class="linkbtn" data-cancel="${+r.id}">Cancel request</button>` : ''}</div></div></div>`;
        })
        .join('') ||
      emptyState(
        'You haven\u2019t asked for anything yet',
        'Browse free items near you and ask for what you need.',
        '<a class="btn" href="#/">Browse free items</a>',
      );
  }
  $$('[data-want]', el).forEach(
    b =>
      (b.onclick = () => {
        keepAsk(b.dataset.want);
        location.hash = '#/ask';
      }),
  );
  const again = () => {
    mine.keep = true;
    mine();
    badges();
  };
  const markGiven = async id => {
    if (!(await confirmBox('Mark as given?', 'Only do this after the item was picked up.', 'Yes, it was picked up')))
      return;
    await run(db.from('items').update({ status: 'given' }).eq('id', id));
    toast(givenWords());
    celebrate();
    again();
  };
  const renew = async id => {
    await run(
      db
        .from('items')
        .update({ expires_at: new Date(Date.now() + 29.9 * 864e5).toISOString() })
        .eq('id', id),
    );
    toast('Your item is showing again');
    again();
  };
  $$('[data-acc]', el).forEach(
    b =>
      (b.onclick = async () => {
        if (
          !(await confirmBox(
            `Give this to ${b.dataset.name}?`,
            'courier' in b.dataset
              ? 'They live far from you. You give the item to a courier, and they pay the courier. You pay nothing. A chat will open.'
              : 'They will be told, and a chat will open. Meet in a public place in daylight, and keep your home address private.',
            'Yes, give it',
          ))
        )
          return;
        try {
          await run(db.rpc('accept_request', { r: +b.dataset.acc }));
          toast(
            'courier' in b.dataset
              ? 'Done. Now agree on the courier in the chat.'
              : 'Done. Now agree on a pickup in the chat.',
          );
          celebrate();
          location.hash = '#/chat/' + b.dataset.acc;
        } catch {
          again();
        }
      }),
  );
  $$('[data-dec]', el).forEach(
    b =>
      (b.onclick = async () => {
        if (
          !(await confirmBox(
            'Not this time?',
            'They will see that the item went to someone else. No reason is shown.',
            'Yes',
          ))
        )
          return;
        await run(db.rpc('decline_request', { r: +b.dataset.dec }));
        again();
      }),
  );
  $$('[data-cancel]', el).forEach(
    b =>
      (b.onclick = async () => {
        if (
          !(await confirmBox(
            'Are you sure?',
            'This cancels it, and closes the chat if one is open.',
            'Yes, cancel',
            true,
          ))
        )
          return;
        await run(db.from('requests').delete().eq('id', +b.dataset.cancel));
        again();
      }),
  );
  $$('[data-stop]', el).forEach(b => (b.onclick = () => cancelSheet(+b.dataset.stop, true, again)));
  $$('[data-given]', el).forEach(b => (b.onclick = () => markGiven(+b.dataset.given)));
  wireOffers(el, () => again());
  $$('[data-nrenew]', el).forEach(
    b =>
      (b.onclick = async () => {
        await run(
          db
            .from('needs')
            .update({ expires_at: new Date(Date.now() + 29.9 * 864e5).toISOString() })
            .eq('id', +b.dataset.nrenew),
        );
        toast('Your need is showing again');
        again();
      }),
  );
  $$('[data-nclose]', el).forEach(
    b =>
      (b.onclick = async () => {
        if (!(await confirmBox('Close this need?', 'Neighbours will not see it any more.', 'Yes, close it'))) return;
        await run(db.from('needs').update({ status: 'closed' }).eq('id', +b.dataset.nclose));
        again();
      }),
  );
  $$('[data-ndel]', el).forEach(
    b =>
      (b.onclick = async () => {
        if (!(await confirmBox('Delete this need?', 'This can not be undone.', 'Delete', true))) return;
        await run(db.from('needs').delete().eq('id', +b.dataset.ndel));
        again();
      }),
  );
  $$('[data-renew]', el).forEach(b => (b.onclick = () => renew(+b.dataset.renew)));
}
