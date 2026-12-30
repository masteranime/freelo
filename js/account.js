// Sign-in, badges, live updates, phone alerts, installing the app and choosing a city.
'use strict';
const rememberPage = () => {
  try {
    const h = location.hash.split('#')[1];
    sessionStorage.setItem('freelo-back', h ? '#' + h : '');
  } catch {}
};
const GICON =
  '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
function login(why = 'Sign in to Freelo') {
  modal(`<h2>${esc(why)}</h2><p class="sub">Freelo is free. Your email is never shown to other users, and your photo stays hidden unless you turn it on.</p>
  <button class="btn wide line" id="g" type="button">${GICON}Continue with Google</button>
  <p class="small" style="text-align:center;margin:14px 0 6px">or get a sign-in link by email</p>
  <form id="ef"><input type="email" required maxlength="120" placeholder="you@gmail.com" autocomplete="email" aria-label="Email"><button class="btn soft wide" style="margin-top:8px">Send sign-in link</button></form>
  <p class="small" style="margin-top:12px">By signing in you agree to the <a href="#/rules" data-act="close">rules</a> and <a href="/privacy.html">privacy policy</a>.</p>
  <button class="linkbtn" data-act="close" type="button">Not now</button>`);
  $('#g', dlg).onclick = () => {
    rememberPage();
    db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: HOME } });
  };
  $('#ef', dlg).onsubmit = async e => {
    e.preventDefault();
    const b = $('button', e.target);
    b.disabled = true;
    rememberPage();
    const { error } = await db.auth.signInWithOtp({
      email: $('input', e.target).value.trim(),
      options: { emailRedirectTo: HOME },
    });
    b.disabled = false;
    if (error) return toast(nice(error.message));
    modal(
      `<h2>Check your email</h2><p class="sub">We sent you a sign-in link. Open it on this phone or computer.</p><button class="btn" data-act="close" type="button">OK</button>`,
    );
  };
}
$('#me').onclick = () => (user ? (location.hash = '#/profile') : login());
async function loadProfile() {
  if (!user) {
    profile = null;
    paintMe();
    badges();
    return;
  }
  profile = (await db.rpc('my_profile')).data || null;
  await followProfile();
  useInvite();
  paintMe();
  badges();
  listen();
  if (profile && !profile.onboarded) setTimeout(welcomeName, 300);
  else setTimeout(teamNotices, 600);
}
function paintMe() {
  const b = $('#me');
  if (!user) {
    b.innerHTML = icon('user');
    b.setAttribute('aria-label', 'Sign in');
    return;
  }
  b.innerHTML = avatarHtml(profile?.name, profile?.avatar);
  b.setAttribute('aria-label', 'Your profile');
}
async function teamNotices() {
  if (!user || dlg.open || $('.onb')) return;
  const { data } = await db.rpc('my_notices');
  if (!data?.length || dlg.open) return;
  modal(
    `<h2>Message from the Freelo team</h2>${data.map(n => `<div class="note" style="margin-top:10px;color:var(--ink)">${esc(n.body)}<div class="small" style="margin-top:4px">${ago(n.at)}</div></div>`).join('')}<div class="actions"><button class="btn wide" data-act="close" type="button">OK</button></div>`,
  );
  dlg.addEventListener(
    'close',
    () => {
      db.rpc('seen_notices').then(() => {});
    },
    { once: true },
  );
}
// when the country changes, the city box changes with it
function cityFollowsLand(landId, cityId) {
  $('#' + landId).onchange = async e => {
    const c = e.target.value;
    await loadCities(c);
    const box = $('#' + cityId + 'b');
    if (box && $('#' + landId).value === c) box.innerHTML = cityField(cityId, c === land ? formCity() : '', c);
  };
}
function welcomeName() {
  if (!user || !profile || profile.onboarded) return;
  const guess = String(user.user_metadata?.given_name || user.user_metadata?.name || '')
    .trim()
    .split(/\s+/)[0]
    .slice(0, 30);
  modal(`<h2>Welcome to Freelo</h2><p class="sub">What should neighbours call you? Only people you share an item with see this name.</p>
  <form id="wf"><label class="f" for="wn">First name</label><input id="wn" required maxlength="30" value="${esc(profile.name && profile.name !== 'Giver' ? profile.name : guess)}" autocomplete="given-name">
  <label class="f" for="wl">Country</label>${landField('wl', land)}
  <label class="f" for="wc">Your city</label><div id="wcb">${cityField('wc', formCity())}</div>
  <div class="actions"><button class="btn wide">Continue</button></div></form>`);
  cityFollowsLand('wl', 'wc');
  $('#wf').onsubmit = async e => {
    e.preventDefault();
    const name = $('#wn').value.trim().slice(0, 30),
      country = $('#wl').value,
      town = townName($('#wc').value, country);
    if (!name) return;
    if (town.length < 2) return toast('Please write your city or town');
    try {
      await run(db.from('profiles').update({ name, country, city: town, onboarded: true }).eq('id', user.id));
      dlg.close();
      await loadProfile();
      await chooseLand(country);
      toast('Welcome, ' + name);
    } catch {}
  };
}

// Badges, live updates, push
let badgeData = { requests: 0, chosen: 0, unread: 0 };
async function badges() {
  if (!user) badgeData = { requests: 0, chosen: 0, unread: 0 };
  else {
    const { data } = await db.rpc('my_badges');
    if (data) badgeData = data;
  }
  const chats = (+badgeData.unread || 0) + (+badgeData.chosen || 0),
    mine = (+badgeData.requests || 0) + (+badgeData.offers || 0);
  const prev = badges.last || [0, 0];
  badges.last = [chats, mine];
  const ping = (sel, up) => {
    if (up && !calm())
      $$(sel).forEach(el => {
        el.classList.remove('ping');
        void el.offsetWidth;
        el.classList.add('ping');
      });
  };
  $$('[data-badge=chats]').forEach(el => {
    el.textContent = chats || '';
    if (el.classList.contains('count')) el.hidden = !chats;
  });
  $$('[data-badge=mine]').forEach(el => {
    el.textContent = mine || '';
    if (el.classList.contains('count')) el.hidden = !mine;
  });
  setTimeout(() => {
    ping('[data-badge=chats]', chats > prev[0]);
    ping('[data-badge=mine]', mine > prev[1]);
  });
  const reps = profile?.is_admin ? +badgeData.reports || 0 : 0;
  $('#me').classList.toggle('alert', reps > 0);
  if (reps) $('#me').setAttribute('aria-label', `Your profile, ${plural(reps, 'open report', 'open reports')}`);
  if (+badgeData.notices) teamNotices();
  if (user) bigNews(chats + mine);
  document.title = (chats + mine ? `(${chats + mine}) ` : '') + homeTitle();
}
function listen() {
  if (live) db.removeChannel(live);
  live = db
    .channel('me-' + user.id)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'requests' }, p => {
      if (p.new.user_id !== user.id) {
        if (p.new.status === 'pending') {
          toast('Someone asked for one of your items');
          chime();
        }
        badges();
        if (route().name === 'mine') mine();
      } else if (p.new.status === 'offered') {
        toast('Someone has what you need. Open My stuff to say yes or no.');
        badges();
        if (['mine', 'offers'].includes(route().name)) go();
      }
    })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'requests' }, p => {
      if (p.new.user_id === user.id && p.new.status === 'accepted' && p.old?.status !== 'accepted' && !p.new.need_id)
        toast('Good news: a giver chose you. Open Chats to plan the pickup.');
      if (p.new.user_id !== user.id && p.new.status === 'accepted' && p.new.need_id)
        toast('They said yes to your item. Open Chats to plan the pickup.');
      badges();
      const r = route().name;
      if (r === 'mine' || r === 'offers' || r === 'chats') go();
    })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, p => {
      if (p.new.sender === user.id) return;
      const r = route();
      if (r.name === 'chat' && +r.id === p.new.request_id) return;
      toast('New message');
      badges();
      if (r.name === 'chats') chats();
    })
    .subscribe();
}
setInterval(() => {
  if (user && !document.hidden) badges();
}, 45000);
const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const b64 = s => {
  const p = '='.repeat((4 - (s.length % 4)) % 4),
    r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(r, c => c.charCodeAt(0));
};
const bufB64 = b =>
  btoa(String.fromCharCode(...new Uint8Array(b)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
async function pushState() {
  if (!pushOk()) return 'no';
  try {
    // some browsers never get the worker ready, so do not wait for ever
    const r = await Promise.race([navigator.serviceWorker.ready, new Promise(ok => setTimeout(ok, 1500))]);
    if (!r) return 'off';
    return (await r.pushManager.getSubscription()) && Notification.permission === 'granted' ? 'on' : 'off';
  } catch {
    return 'off';
  }
}
async function pushOn() {
  if (!pushOk()) {
    toast('This browser can not show alerts. On iPhone, add Freelo to your Home Screen first.');
    return false;
  }
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') {
    toast('Alerts are blocked. You can allow them in your browser settings.');
    return false;
  }
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub =
      (await reg.pushManager.getSubscription()) ||
      (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(VAPID) }));
    const k = sub.toJSON().keys || {};
    await db.from('push_subs').delete().eq('endpoint', sub.endpoint);
    await run(
      db.from('push_subs').insert({
        endpoint: sub.endpoint,
        p256dh: k.p256dh || bufB64(sub.getKey('p256dh')),
        auth: k.auth || bufB64(sub.getKey('auth')),
      }),
    );
    toast('Alerts are on. We will tell you about requests and messages.');
    return true;
  } catch {
    toast('Could not turn on alerts. Please try again.');
    return false;
  }
}
async function pushOff() {
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      await db.from('push_subs').delete().eq('endpoint', sub.endpoint);
      await sub.unsubscribe();
    }
    toast('Alerts are off');
  } catch {}
}

// Big news: a window the person can not miss, once for each piece of news on this phone
const NEWS = {
  chosen: [
    'You were chosen',
    'The giver picked you for this item. Open the chat and agree on a public place and time.',
    'Open the chat',
  ],
  yes: [
    'They said yes to your item',
    'It is reserved for them now. Open the chat and agree on a public place and time.',
    'Open the chat',
  ],
  offer: [
    'Someone has what you need',
    'Look at the item and say yes or no. Your name is hidden until you say yes.',
    'See the offer',
  ],
};
const safeList = () => `<ul class="safelist">
  <li>${icon('shield')}<span>Meet in a public place, in daylight, and take someone with you.</span></li>
  <li>${icon('user')}<span>Keep your home address and bank details private.</span></li>
  <li>${icon('gift')}<span>The item is free. For delivery, the receiver pays only the courier, when it arrives.</span></li></ul>`;
async function bigNews(count) {
  if (dlg.open || $('.onb') || route().name === 'chat' || bigNews.count === count) return;
  bigNews.count = count;
  const { data } = await db.rpc('my_news');
  const told = (store.get('freelo-told') || '').split(',');
  const n = (data?.news || []).find(x => NEWS[x.kind] && !told.includes(x.kind[0] + x.id));
  if (!n || dlg.open || route().name === 'chat') return;
  store.set('freelo-told', [...told.slice(-40), n.kind[0] + n.id].join(','));
  const [title, text, go] = NEWS[n.kind];
  modal(`<div class="news"><div class="newspic">${PEOPLE()}</div><h2>${title}</h2><b class="title" data-raw>${esc(n.title)}</b><p class="sub">${text}</p></div>${n.kind === 'offer' ? '' : safeList()}
   <div class="actions"><a class="btn wide" data-act="close" href="${n.kind === 'offer' ? '#/offers' : '#/chat/' + +n.id}">${go}</a><button class="linkbtn" data-act="close" type="button">Later</button></div>`);
  chime();
  bigNews.count = null;
}
// two soft notes and a short buzz while the app is open. Phones only allow it after the first tap.
function chime() {
  try {
    navigator.vibrate?.([200, 100, 200]);
    const c = (chime.ctx ||= new (window.AudioContext || window.webkitAudioContext)());
    if (c.state !== 'running') return;
    [659, 880].forEach((hz, k) => {
      const o = c.createOscillator(),
        g = c.createGain(),
        t = c.currentTime + k * 0.18;
      o.frequency.value = hz;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.connect(g).connect(c.destination);
      o.start(t);
      o.stop(t + 0.55);
    });
  } catch {}
}
addEventListener(
  'pointerup',
  () => {
    if (!user) return;
    try {
      (chime.ctx ||= new (window.AudioContext || window.webkitAudioContext)()).resume();
    } catch {}
  },
  { passive: true },
);
// one line on the home page for people who wait for something but have alerts off
async function alertLine() {
  if (
    !user ||
    !pushOk() ||
    Notification.permission === 'denied' ||
    Date.now() < +(store.get('freelo-alert-later') || 0)
  )
    return;
  if ((await pushState()) === 'on') return;
  const { data } = await db.rpc('my_news');
  const el = $('#alertask');
  if (!el || !data?.active) return;
  el.innerHTML = `<div class="needline nudge alertline">${icon('bell')}<span class="grow"><b>Turn on alerts</b><small>Know at once when you are chosen</small></span><button type="button" class="btn sm" id="al-on">Turn on</button><button type="button" class="icon-btn" id="al-x" aria-label="Hide">${icon('x')}</button></div>`;
  $('#al-on').onclick = async () => {
    if (await pushOn()) el.innerHTML = '';
  };
  $('#al-x').onclick = () => {
    store.set('freelo-alert-later', String(Date.now() + 7 * 864e5));
    el.innerHTML = '';
  };
}

// Install
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installEvt = e;
  if (route().name === 'browse') paintInstall();
});
const canInstall = () => !standalone() && (installEvt || isIOS);
async function install() {
  if (installEvt) {
    installEvt.prompt();
    const r = await installEvt.userChoice;
    installEvt = null;
    $('#inst')?.remove();
    if (r.outcome === 'accepted') toast('Freelo was added to your phone');
    return;
  }
  if (isIOS)
    modal(
      `<h2>Add Freelo to your Home Screen</h2><p class="sub">In Safari, tap the Share button at the bottom, then choose Add to Home Screen. Freelo will open like an app and can show alerts.</p><button class="btn" data-act="close" type="button">Got it</button>`,
    );
}
function paintInstall() {
  const slot = $('#instslot');
  if (!slot || !canInstall() || store.get('freelo-inst-no')) return;
  slot.innerHTML = `<div class="install" id="inst"><img src="/icon-192.png" alt=""><div class="grow"><b>Get the Freelo app</b><br><span class="sub">Free, small, and opens from your Home Screen.</span></div><button class="btn sm" id="ib" type="button">Add</button><button class="icon-btn" id="ix" type="button" aria-label="Hide">${icon('x')}</button></div>`;
  $('#ib').onclick = install;
  $('#ix').onclick = () => {
    store.set('freelo-inst-no', '1');
    $('#inst').remove();
  };
}

// City
function paintCity() {
  $('#cityName').textContent = city || (land === 'PK' ? ALL : landName(land));
}
function setCity(c) {
  if (c && (land === 'PK' ? !CITIES.includes(c) : townName(c) !== c)) return;
  city = c;
  store.set('freelo-view', c);
  filters.area = '';
  paintCity();
  if (route().name === 'browse') browse();
  if (route().name === 'needs') needs();
}
// quick buttons: the whole country, then the cities that have posts now
async function cityChips(kind) {
  const { data } = await db.rpc('city_counts_in', { c: land });
  const el = $('#cc');
  if (!el) return;
  const list = (Array.isArray(data) ? data : [])
    .filter(c => +c[kind] > 0 && (land !== 'PK' || CITIES.includes(c.city)))
    .sort((a, b) => +b[kind] - +a[kind])
    .slice(0, 8);
  if (city && !list.some(c => c.city === city)) list.unshift({ city, [kind]: 0 });
  el.innerHTML =
    `<button type="button" data-cy="" aria-pressed="${!city}">${esc(allName())}</button>` +
    list
      .map(
        c =>
          `<button type="button" data-cy="${esc(c.city)}" aria-pressed="${c.city === city}"><span>${esc(c.city)}</span> <small>${+c[kind]}</small></button>`,
      )
      .join('') +
    `<button type="button" id="cmore">More cities</button>`;
  $$('[data-cy]', el).forEach(b => (b.onclick = () => setCity(b.dataset.cy)));
  $('#cmore').onclick = () => $('#cityBtn').click();
}
$('#cityBtn').onclick = () => {
  if (land !== 'PK') return worldCitySheet();
  sheet(`<h2>Choose your city</h2><p class="sub">See posts from all Pakistan, or only one city and places near it.</p>${landRow()}<input id="cs" type="search" placeholder="Search cities" aria-label="Search cities" maxlength="30" style="margin-top:6px">
  <div class="citylist" id="cl"><button type="button" class="allpk" data-c="" aria-pressed="${!city}">${ALL}</button>${CITIES.map(c => `<button type="button" data-c="${esc(c)}" aria-pressed="${c === city}">${esc(c)}</button>`).join('')}</div><p class="sub" id="cno" role="status" hidden>We could not find that name. Try another spelling, or choose the nearest city.</p>`);
  $$('[data-c]', dlg).forEach(
    b =>
      (b.onclick = () => {
        dlg.close();
        setCity(b.dataset.c);
      }),
  );
  $('#landrow').onclick = landSheet;
  $('#cs').oninput = e => {
    const raw = e.target.value.trim(),
      v = cityKey(raw);
    let n = 0;
    $$('[data-c]', dlg).forEach(b => {
      const c = b.dataset.c;
      b.hidden =
        !!raw &&
        !b.textContent.includes(raw) &&
        !(
          v &&
          (cityKey(c).includes(v) ||
            (CITY_AKA[c] || '')
              .split(' ')
              .concat(CITY_AKA[c] || '')
              .some(a => cityKey(a).startsWith(v)))
        );
      if (!b.hidden) n++;
    });
    $('#cno').hidden = n > 0;
  };
};
