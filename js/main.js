// Page routing and start-up. Loaded last.
'use strict';
function route() {
  const h = (location.hash.split('#')[1] || '').split('?')[0];
  const [, name = '', id = ''] = h.split('/');
  return { name: name || 'browse', id: id.replace(/\D/g, '') };
}
function go() {
  const { name, id } = route();
  const nav =
    name === 'item' || name === 'edit'
      ? ''
      : name === 'found'
        ? 'browse'
        : name === 'need' || name === 'ask'
          ? 'needs'
          : name === 'offers' || name === 'asked'
            ? 'mine'
            : name;
  $$('[data-nav]').forEach(a => {
    a.classList.toggle('on', a.dataset.nav === nav);
    if (a.dataset.nav === nav) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.body.classList.toggle('in-chat', name === 'chat');
  if (dlg.open) dlg.close();
  const pages = {
    browse,
    item: () => item(+id),
    give: () => give(+id),
    needs,
    need: () => need(+id),
    ask: () => ask(+id),
    edit: () => edit(+id),
    mine,
    offers: () => {
      tab = 'needs';
      mine();
    },
    asked: () => {
      tab = 'getting';
      mine();
    },
    chats,
    chat: () => chat(+id),
    profile: prof,
    admin,
    rules,
    why,
    points,
    found,
  };
  (pages[name] || browse)();
  app.focus({ preventScroll: true });
  countVisit(name, id);
}
addEventListener('hashchange', go);
async function afterAuth() {
  let back = '';
  try {
    back = sessionStorage.getItem('freelo-back') || '';
    if (user) sessionStorage.removeItem('freelo-back');
  } catch {}
  // the home page does not have to wait for the profile
  const early = !!user && !profile && !back && route().name === 'browse',
    was = land;
  if (early) go();
  await loadProfile();
  if (early && profile && land === was && homeLand() === land) {
    if (profile.blocked && $('#sitenote')) siteNote();
    return;
  }
  if (user && back && back !== location.hash) {
    location.hash = back;
    return;
  }
  go();
}
if ((store.get('freelo-land') || store.get('freelo-land-guess') || 'PK') !== 'PK') $('#cityName').textContent = '';
else paintCity();
paintMe();
const landReady = firstLand().then(useLand);
db.auth.getSession().then(async ({ data }) => {
  await landReady;
  user = data.session?.user || null;
  ready = true;
  if (location.search) history.replaceState(null, '', location.pathname + location.hash);
  await afterAuth();
});
db.auth.onAuthStateChange((ev, s) => {
  if (!ready || ev === 'INITIAL_SESSION') return;
  const was = user?.id;
  user = s?.user || null;
  if (user && dlg.open) dlg.close();
  if (was !== user?.id) {
    if (live && !user) {
      db.removeChannel(live);
      live = null;
    }
    setTimeout(afterAuth);
  }
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && user) badges();
});
// after the page has loaded, so saving files for later does not slow down the first visit
const startWorker = () => navigator.serviceWorker.register('/sw.js').catch(() => {});
if ('serviceWorker' in navigator)
  document.readyState === 'complete' ? startWorker() : addEventListener('load', startWorker);
