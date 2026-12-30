// Profile and settings.
'use strict';
async function prof() {
  if (!needLogin())
    return view(
      emptyState(
        'Sign in to see your profile',
        'Your name, city and settings live here.',
        '<button class="btn" data-act="login" type="button">Sign in</button>',
      ),
    );
  const p = profile || {},
    gPhoto = safeImg(user.user_metadata?.avatar_url || user.user_metadata?.picture);
  const own = isLand(p.country) ? p.country : land;
  await loadCities(own);
  const ps = await pushState();
  if (route().name !== 'profile') return; // the person already opened another page
  view(`<div class="me-head"><span class="avatar">${avatarHtml(p.name, p.avatar)}</span><div><h1 class="t-page" style="margin:0">${esc(p.name || 'You')}</h1><div class="sub">${esc(user.email || '')}</div></div></div>
  <form class="settings" id="pf" style="padding:4px 16px 16px"><label class="f" for="n">First name</label><input id="n" maxlength="30" required value="${esc(p.name)}">
   <label class="f" for="pl">Country</label>${landField('pl', own)}
   <label class="f" for="pc">Your city</label><div id="pcb">${cityField('pc', own === land ? (p.country === land && p.city) || formCity() : p.city || '', own)}</div>
   <div class="actions"><button class="btn">Save</button></div></form>
  <div class="settings">
   ${gPhoto ? `<div class="setrow">${icon('user')}<div class="grow"><b>Show my Google photo</b><small>Off by default. Only people you share an item with see it.</small></div><label class="switch"><input type="checkbox" id="sp"${p.show_photo ? ' checked' : ''} aria-label="Show my Google photo"><span></span></label></div>` : ''}
   ${ps !== 'no' ? `<div class="setrow">${icon('bell')}<div class="grow"><b>Alerts</b><small>When someone asks, chooses you, or sends a message</small></div><label class="switch"><input type="checkbox" id="pu"${ps === 'on' ? ' checked' : ''} aria-label="Alerts"><span></span></label></div>` : ''}
   ${canInstall() ? `<button type="button" class="setrow" id="in" style="width:100%;border:0;background:none;text-align:left;cursor:pointer;font:inherit">${icon('download')}<div class="grow"><b>Add Freelo to your phone</b><small>Opens like an app from your Home Screen</small></div>${icon('next')}</button>` : ''}
   <div class="setrow">${icon('book')}<div class="grow"><b>Show Quran and Hadith</b><small>Words about giving on the home page. On this phone only.</small></div><label class="switch"><input type="checkbox" id="fa"${faith() ? ' checked' : ''} aria-label="Show Quran and Hadith"><span></span></label></div>
   <button type="button" class="setrow" id="bl" style="width:100%;border:0;background:none;text-align:left;cursor:pointer;font:inherit">${icon('block')}<div class="grow"><b>Blocked people</b><small>See or unblock</small></div>${icon('next')}</button>
   ${p.is_admin ? `<a class="setrow" href="#/admin">${icon('shield')}<div class="grow"><b>Admin dashboard</b><small>Posts, needs, people and reports</small></div>${+badgeData.reports ? `<span class="count">${+badgeData.reports}</span>` : ''}${icon('next')}</a>` : ''}
  </div>
  <div class="settings">
   <a class="setrow" href="#/points">${icon('star')}<div class="grow"><b>Points</b><small>See your points and invite a friend</small></div>${icon('next')}</a>
   <a class="setrow" href="#/why">${icon('book')}<div class="grow"><b>Why we give</b></div>${icon('next')}</a>
   <a class="setrow" href="#/rules">${icon('shield')}<div class="grow"><b>Rules and safety</b></div>${icon('next')}</a>
   <a class="setrow" href="mailto:${MAIL}">${icon('send')}<div class="grow"><b>Email Freelo</b><small dir="ltr">${MAIL}</small></div>${icon('next')}</a>
   <a class="setrow" href="${LINKEDIN}" target="_blank" rel="noopener noreferrer">${icon('linkedin')}<div class="grow"><b>Freelo on LinkedIn</b><small>News, ideas and working together</small></div>${icon('next')}</a>
   <a class="setrow" href="/privacy.html">${icon('info')}<div class="grow"><b>Privacy policy</b></div>${icon('next')}</a>
   <button type="button" class="setrow" id="out" style="width:100%;border:0;background:none;text-align:left;cursor:pointer;font:inherit">${icon('logout')}<div class="grow"><b>Sign out</b></div></button>
  </div>
  <p style="margin:20px 0 30px"><button type="button" class="linkbtn" id="del" style="color:var(--red)">Delete my account</button></p>`);
  cityFollowsLand('pl', 'pc');
  $('#fa').onchange = e => {
    store.set('freelo-faith', e.target.checked ? 'on' : 'off');
    toast('Saved');
  };
  $('#pf').onsubmit = async e => {
    e.preventDefault();
    const name = $('#n').value.trim().slice(0, 30),
      country = $('#pl').value,
      town = townName($('#pc').value, country);
    if (!name) return;
    if (town.length < 2) return toast('Please write your city or town');
    await run(db.from('profiles').update({ name, country, city: town, onboarded: true }).eq('id', user.id));
    await loadProfile();
    toast('Saved');
    if (country !== own) await chooseLand(country);
    prof();
  };
  $('#sp')?.addEventListener('change', async e => {
    const on = e.target.checked;
    try {
      await run(
        db
          .from('profiles')
          .update({ show_photo: on, avatar: on ? gPhoto : null })
          .eq('id', user.id),
      );
      await loadProfile();
      toast(on ? 'Your photo is shown to people you share with' : 'Your photo is hidden');
      prof();
    } catch {
      e.target.checked = !on;
    }
  });
  $('#pu')?.addEventListener('change', async e => {
    if (e.target.checked) {
      if (!(await pushOn())) e.target.checked = false;
    } else pushOff();
  });
  $('#in')?.addEventListener('click', install);
  $('#bl').onclick = async () => {
    const rows = (await db.from('blocks').select('blocked,created_at').eq('blocker', user.id)).data || [];
    sheet(
      `<h2>Blocked people</h2>${rows.length ? `<div class="menu">${rows.map((b, n) => `<button type="button" data-ub="${esc(b.blocked)}">${icon('block')}Person ${n + 1}, blocked ${ago(b.created_at)}<span style="margin-left:auto" class="small">Unblock</span></button>`).join('')}</div>` : '<p class="sub">You haven\u2019t blocked anyone.</p>'}`,
    );
    $$('[data-ub]', dlg).forEach(
      b =>
        (b.onclick = async () => {
          await run(db.from('blocks').delete().eq('blocker', user.id).eq('blocked', b.dataset.ub));
          dlg.close();
          toast('Unblocked');
        }),
    );
  };
  $('#out').onclick = async () => {
    await pushOff().catch(() => {});
    await db.auth.signOut();
    toast('Signed out');
    location.hash = '#/';
  };
  $('#del').onclick = async () => {
    if (
      !(await confirmBox(
        'Delete your account?',
        'Everything you posted and all your chats will be removed. This can not be undone.',
        'Delete for ever',
        true,
      ))
    )
      return;
    try {
      const { data: files } = await db.rpc('my_files');
      for (const b of ['photos', 'chat']) {
        const n = (files || []).filter(f => f.b === b).map(f => f.n);
        if (n.length) await db.storage.from(b).remove(n);
      }
      await pushOff().catch(() => {});
      await run(db.rpc('delete_me'));
      await db.auth.signOut();
      toast('Your account was deleted');
      location.hash = '#/';
    } catch {}
  };
}
