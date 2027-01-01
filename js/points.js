// Points, invites and pickup times. The rules live in the database, this file only shows them.
'use strict';

// ---- invites: the code from ?by= waits on the phone until the person signs in
const invitedBy = (new URLSearchParams(location.search).get('by') || '').toLowerCase();
if (/^[a-f0-9]{10}$/.test(invitedBy)) store.set('freelo-by', invitedBy);
async function useInvite() {
  const code = store.get('freelo-by');
  if (!user || !code) return;
  store.set('freelo-by', '');
  await db.rpc('use_invite', { code });
}
const inviteLink = code => SHARE + '?by=' + encodeURIComponent(code);

const myPoints = async () => (user ? (await db.rpc('my_points')).data : null);
const POINT_WHY = {
  welcome: 'Welcome to Freelo',
  post: 'You posted an item',
  post_back: 'The post was removed',
  given: 'You gave an item, and they confirmed it',
  ask: 'You asked for an item',
  ask_done: 'You received an item',
  back: 'Point returned',
  free: 'Free weekly point',
  invite: 'A friend you invited posted an item',
};
const pointRules = () => `<div class="settings ptable">
  <div class="setrow"><span class="grow">Join Freelo</span><b>+3</b></div>
  <div class="setrow"><span class="grow">Post an item<small>For up to 3 posts a week</small></span><b>+1</b></div>
  <div class="setrow"><span class="grow">Give it, and the other person confirms</span><b>+2</b></div>
  <div class="setrow"><span class="grow">A friend you invited posts their first item</span><b>+1</b></div>
  <div class="setrow"><span class="grow">Ask for an item<small>It comes back if you are not chosen, or if you cancel</small></span><b>-1</b></div>
  <div class="setrow"><span class="grow">No points left<small>One free point every week, so nobody is left out</small></span><b>+1</b></div></div>`;

async function points() {
  if (!needLogin('Sign in to see your points'))
    return view(
      `<h1 class="t-page">Points</h1><p class="sub">Give things and get points. Use a point to ask for something.</p>${pointRules()}<p><button class="btn" data-act="login" type="button">Sign in</button></p>`,
    );
  const p = await myPoints();
  if (route().name !== 'points') return;
  store.set('freelo-pts', '1');
  if (!p) return view(emptyState('Points are not available now', 'Please try again later.', ''));
  view(`<h1 class="t-page">Points</h1>
  <div class="pbig"><b>${+p.balance}</b><span>${+p.balance === 1 ? 'point' : 'points'}</span></div>
  <p class="sub">Give things and get points. Use a point to ask for something. Points can not be bought or sold.</p>
  ${+p.balance < 1 ? `<div class="status">${p.free_at ? `Your next free point is ready on ${esc(new Date(p.free_at).toLocaleDateString())}.` : 'Your free weekly point is ready. Just ask for something.'}</div>` : ''}
  ${kindCard(p.kind)}
  ${p.missed.length ? `<h2 class="t-sec">Missed pickups</h2><p class="sub">One mistake is forgiven. From the second one, other people see it for 90 days.</p><div class="settings">${p.missed.map(m => `<div class="setrow"><span class="grow"><b class="title">${esc(m.title)}</b><small>${ago(m.at)}</small></span><button type="button" class="btn sm line" data-wrong="${+m.id}">This is not right</button></div>`).join('')}</div>` : ''}
  <div class="settings pad invite"><h2 class="t-sec">Invite a friend</h2><p class="sub">You get 1 point when they post their first item.</p><button type="button" class="btn" id="inv">${icon('share')}Share my link</button></div>
  <h2 class="t-sec">How points work</h2>${pointRules()}
  <h2 class="t-sec">Your history</h2><div class="settings">${p.log.map(l => `<div class="setrow"><span class="grow">${POINT_WHY[l.why] || 'Points'}${l.title ? `<small class="title">${esc(l.title)}</small>` : ''}<small>${ago(l.at)}</small></span><b>${+l.n > 0 ? '+' : ''}${+l.n}</b></div>`).join('')}</div>`);
  $('#inv').onclick = () =>
    shareIt(
      'Invite a friend',
      'Give away things you do not use, or find free things near you, on Freelo',
      inviteLink(p.code),
    );
  $$('[data-wrong]').forEach(
    b =>
      (b.onclick = async () => {
        if (
          !(await confirmBox(
            'Is this wrong?',
            'We remove it and return your point. You can do this once in 90 days.',
            'Yes, remove it',
          ))
        )
          return;
        try {
          await run(db.rpc('miss_wrong', { m: +b.dataset.wrong }));
          toast('Removed');
          points();
        } catch {}
      }),
  );
}
// the line in the "ask for this item" window
async function askCost() {
  const el = $('#cost');
  const p = await myPoints();
  if (!el?.isConnected || !p) return;
  const ready = +p.balance > 0 || !p.free_at;
  el.innerHTML = ready
    ? `<b>${+p.balance > 0 ? `Asking uses 1 of your ${plural(+p.balance, 'point', 'points')}.` : 'This uses your free weekly point.'}</b> It comes back if you are not chosen.`
    : `<b>You have no points left.</b> <span>Give something, invite a friend, or wait for your free point on ${esc(new Date(p.free_at).toLocaleDateString())}.</span> <a href="#/points" data-act="close">See points</a>`;
  if (!ready) $('#rf button').disabled = true;
}

// ---- pickup time
const pickupText = t =>
  new Date(t).toLocaleString([], {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
const PICKUP_RE = /^Pickup time: (\d{4}-\d\d-\d\dT\d\d:\d\dZ)$/;
const localStamp = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
function pickupSheet(id, now, after) {
  const start = now ? new Date(now) : new Date(Date.now() + 864e5);
  if (!now) start.setHours(17, 0, 0, 0);
  sheet(`<h2>Pickup time</h2><p class="sub">Agree on it in the chat first. We remind both of you about 2 hours before.</p><form id="pk"><label class="f" for="pkt">Day and time</label><input id="pkt" type="datetime-local" required value="${localStamp(start)}" min="${localStamp(new Date())}" max="${localStamp(new Date(Date.now() + 29 * 864e5))}">
  <div class="actions"><button class="btn wide">Save the time</button></div></form>`);
  $('#pk').onsubmit = async e => {
    e.preventDefault();
    const t = new Date($('#pkt').value);
    if (isNaN(t)) return;
    try {
      await run(db.rpc('set_pickup', { r: id, t: t.toISOString() }));
      dlg.close();
      toast('Pickup time saved');
      after();
    } catch {}
  };
}
async function reportMissed(id, giver) {
  if (
    !(await confirmBox(
      'They did not come?',
      giver
        ? 'The handover is cancelled and you can choose the next person. They are told, and can answer if it is a mistake.'
        : 'The handover is cancelled and your point comes back. They are told, and can answer if it is a mistake.',
      'Yes, they did not come',
      true,
    ))
  )
    return;
  try {
    const left = await run(db.rpc('pickup_missed', { r: id }));
    toast(
      giver && +left
        ? `${plural(+left, 'person is', 'people are')} still waiting. Choose the next one.`
        : 'Sorry about that. The handover is cancelled.',
    );
    if (giver) tab = 'giving';
    location.hash = giver ? '#/mine' : '#/';
  } catch {}
}
async function confirmGot(id) {
  if (
    !(await confirmBox(
      'Did you get the item?',
      'Say yes only after you have it. The giver gets 2 points.',
      'Yes, I got it',
    ))
  )
    return false;
  try {
    await run(db.rpc('confirm_got', { r: id }));
    toast('Thank you for confirming');
    celebrate();
    return true;
  } catch {
    return false;
  }
}

// shown on the home page until the person closes it or opens the points page
async function pointsCard() {
  if (store.get('freelo-pts')) return;
  const p = await myPoints();
  const el = $('#ptcard');
  if (!el || (user && !p)) return;
  el.innerHTML = `<div class="ptcard">${icon('star')}<div class="grow"><b>${p ? `You have ${plural(+p.balance, 'point', 'points')}` : 'New: points'}</b><small>Give and earn points. Asking uses 1, and it comes back if you are not chosen.</small><a href="#/points">How it works</a></div><button type="button" id="ptx" aria-label="Hide">${icon('x')}</button></div>`;
  $('#ptx').onclick = () => {
    store.set('freelo-pts', '1');
    el.innerHTML = '';
  };
}
