// Shared state, messages, dialogs and page changes.
'use strict';
let user = null,
  profile = null,
  chan = null,
  live = null,
  slideTimer = null,
  ready = false,
  installEvt = null;
// '' means the whole country, which is what everybody sees first
let city = store.get('freelo-view') || '';
const formCity = () => {
  if (land !== 'PK') return city || (profile?.country === land && profile.city) || '';
  return CITIES.includes(profile?.city) ? profile.city : city || 'Islamabad';
};
const filters = { cat: '', q: '', area: '', sort: 'new', page: 0 };

function toast(msg) {
  $$('.toast').forEach(t => t.remove());
  const t = document.createElement('div');
  t.className = 'toast';
  t.setAttribute('role', 'status');
  t.textContent = msg;
  document.body.append(t);
  setTimeout(() => t.remove(), 3400);
}
function nice(m = '') {
  if (/rate limit|too many/i.test(m) && /email|sign/i.test(m))
    return 'Too many sign-in emails were sent. Please use Google sign-in or try again later.';
  if (/limit|too many/i.test(m)) return 'You are doing that too often. Please wait a little and try again.';
  if (/duplicate key.*requests/.test(m)) return 'You already asked for this item.';
  if (/no longer message/i.test(m)) return 'You can no longer message this person.';
  if (/row-level security|permission denied/.test(m))
    return 'This action is not allowed. If your account was blocked, contact us.';
  if (/push_host_ok/.test(m)) return 'This browser can not get alerts from Freelo.';
  if (/check constraint/i.test(m)) return 'Something in the form is not valid. Please check it and try again.';
  if (/Failed to fetch|NetworkError/i.test(m)) return 'No internet connection. Please try again.';
  if (/JWT|session/i.test(m)) return 'Your sign-in expired. Please sign in again.';
  return m.length > 160 ? 'Something went wrong. Please try again.' : m;
}
async function run(q) {
  const { data, error } = await q;
  if (error) {
    toast(nice(error.message));
    throw error;
  }
  return data;
}
function view(html, opt = {}) {
  if (chan) {
    db.removeChannel(chan);
    chan = null;
  }
  clearInterval(slideTimer);
  document.body.classList.toggle('focus-bar', !!opt.bar);
  app.innerHTML = html;
  if (!opt.keepScroll) window.scrollTo(0, 0);
}
function needLogin(why) {
  if (user) return true;
  login(why);
  return false;
}
function modal(html, sheet = false) {
  dlg.className = sheet ? 'sheet' : '';
  dlg.innerHTML = (sheet ? '<div class="grab" aria-hidden="true"></div>' : '') + html;
  if (!dlg.open) dlg.showModal();
}
const sheet = html => modal(html, true);
confirmBox.seq = 0;
function confirmBox(title, text, okText = 'Yes', danger = false) {
  return new Promise(res => {
    modal(
      `<h2>${esc(title)}</h2><p class="sub">${esc(text)}</p><div class="actions"><button class="btn ${danger ? 'danger' : ''}" data-v="1" type="button">${esc(okText)}</button><button class="btn line" data-v="0" type="button">Cancel</button></div>`,
    );
    const my = String(++confirmBox.seq);
    dlg.dataset.seq = my;
    $$('[data-v]', dlg).forEach(
      b =>
        (b.onclick = () => {
          res(b.dataset.v === '1');
          dlg.close();
        }),
    );
    // a menu that was just closed fires its own late close event: ignore it while this box is still open
    const onClose = () => {
      if (dlg.open && dlg.dataset.seq === my) return;
      dlg.removeEventListener('close', onClose);
      res(false);
    };
    dlg.addEventListener('close', onClose);
  });
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]');
  if (!a) return;
  if (a.dataset.act === 'close') dlg.close();
  if (a.dataset.act === 'login') login();
});
dlg.addEventListener('click', e => {
  if (e.target === dlg) dlg.close();
});
const emptyState = (title, text, btn = '') => `<div class="empty">${ART()}<h3>${title}</h3><p>${text}</p>${btn}</div>`;

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function celebrate() {
  if (calm()) return;
  const b = document.createElement('div');
  b.className = 'burst';
  b.setAttribute('aria-hidden', 'true');
  const cols = ['#E9B949', '#24503F', '#8DB39E', '#D9A441', '#336B55'];
  for (let k = 0; k < 18; k++) {
    const i = document.createElement('i'),
      a = (k / 18) * Math.PI * 2,
      d = 90 + Math.random() * 90;
    i.style.background = cols[k % cols.length];
    i.style.setProperty('--dx', Math.cos(a) * d + 'px');
    i.style.setProperty('--dy', Math.sin(a) * d - 40 + 'px');
    i.style.setProperty('--r', Math.random() * 540 - 270 + 'deg');
    i.style.animationDelay = Math.random() * 0.12 + 's';
    b.append(i);
  }
  document.body.append(b);
  setTimeout(() => b.remove(), 1500);
}
