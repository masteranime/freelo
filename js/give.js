// Post or edit an item in three steps.
'use strict';
async function squash(file) {
  if (!/^image\//.test(file.type)) throw new Error('Please choose a photo');
  if (file.size > 25e6) throw new Error('This photo is too large');
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, 1100 / Math.max(bmp.width, bmp.height)),
    c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  for (const q of [0.8, 0.68, 0.55, 0.42]) {
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', q));
    if (b && b.size < 380000) return b;
  }
  throw new Error('Photo is too big, try another one');
}
const NEED_COLS = 'id,title,details,category,country,city,area,status,created_at,expires_at,need_by,pickup,big';
async function give(needId) {
  if (!needId || !user) return giveForm(null);
  const { data: n } = await db.from('needs').select(NEED_COLS).eq('id', needId).maybeSingle();
  if (!n || n.status !== 'open')
    return view(
      emptyState(
        'Someone already helped',
        'This need is closed now. Thank you for wanting to help.',
        '<a class="btn" href="#/needs">See other needs</a>',
      ),
    );
  await loadCities(n.country);
  giveForm(null, n);
}
async function edit(id) {
  if (!needLogin('Sign in to edit')) return;
  const [ir, cr] = await Promise.all([
    db.from('items').select(ITEM_COLS).eq('id', id).maybeSingle(),
    db.rpc('giver_card', { i: id }),
  ]);
  const i = ir.data;
  if (!i || !cr.data?.mine)
    return view(
      emptyState(
        'You can not edit this item',
        'Only the giver can edit a post.',
        '<a class="btn" href="#/mine">My stuff</a>',
      ),
    );
  if (i.status === 'given')
    return view(
      emptyState(
        'This item was already given',
        'Given items can not be edited.',
        '<a class="btn" href="#/mine">My stuff</a>',
      ),
    );
  await loadCities(i.country);
  giveForm(i);
}
function giveForm(old, need = null) {
  if (!needLogin('Sign in to give an item'))
    return view(
      emptyState(
        'Sign in to give an item',
        'It takes less than a minute.',
        '<button class="btn" data-act="login" type="button">Sign in</button>',
      ),
    );
  const f = old
    ? {
        photos: (old.photos || []).map(p => ({ path: p, url: photoUrl(p) })),
        title: old.title,
        desc: old.description || '',
        cat: old.category,
        cond: old.condition,
        country: old.country,
        city: old.city,
        area: old.area,
        behalf: !!old.behalf,
        rider: !!old.rider,
      }
    : {
        photos: [],
        title: need?.title || '',
        desc: '',
        cat: CATS.includes(need?.category) ? need.category : '',
        cond: 'Good',
        country: need?.country || homeLand(),
        city: need && (need.country !== 'PK' || AREAS[need.city]) ? need.city : homeCity(need?.country || homeLand()),
        area: '',
        behalf: false,
        rider: false,
      };
  const removed = [];
  let step = 0,
    nudged = false;
  const names = ['Photos', 'About the item', 'Pickup'];
  const paint = () => {
    view(
      `<div class="form"><div class="steps-top"><div class="stepname">Step ${step + 1} of 3: ${names[step]}</div><div class="progress"><i style="width:${(step + 1) * 33.4}%"></i></div></div><div id="stp"></div></div>
   <div class="footbar"><div class="in">${step ? `<button class="btn line" id="bk" type="button">${icon('back')}Back</button>` : `<a class="btn line" href="${old ? '#/mine' : need ? '#/need/' + +need.id : '#/'}">Cancel</a>`}<button class="btn" id="nx" type="button">${step < 2 ? 'Next' : old ? 'Save changes' : need ? 'Give this item' : 'Post for free'}</button></div></div>`,
      { bar: true },
    );
    const s = $('#stp');
    if (step === 0) {
      s.innerHTML = `${need ? `<div class="status">You are helping a neighbour in ${esc(need.area)} who needs: ${esc(need.title)}. They see it first. If they say yes, a chat opens. If they say no, it is shown to everyone.</div>` : ''}<h1 class="t-page">${old ? 'Edit your photos' : 'Add photos'}</h1><p class="sub">Clear photos get picked up faster. Add up to 4, the first one is the cover.</p>
    ${f.photos.length < 4 ? `<button type="button" class="drop" id="add">${icon('camera')}<strong>${f.photos.length ? 'Add another photo' : 'Take or choose a photo'}</strong><span class="small">At least one photo is needed</span></button>` : ''}
    <input type="file" id="file" accept="image/*" multiple class="sr">
    <div class="thumbs">${f.photos.map((p, n) => `<div class="t"><img alt="Photo ${n + 1}" src="${esc(p.url)}">${n ? '' : '<span class="cover">Cover</span>'}<button type="button" class="x" data-n="${n}" aria-label="Remove photo ${n + 1}">${icon('x')}</button></div>`).join('')}</div>
    <div class="note"><b>Tip:</b> take photos in daylight and show any marks or defects honestly.</div>`;
      $('#add')?.addEventListener('click', () => $('#file').click());
      $('#file').onchange = async e => {
        for (const file of [...e.target.files].slice(0, 4 - f.photos.length)) {
          try {
            const blob = await squash(file);
            f.photos.push({ blob, url: URL.createObjectURL(blob) });
          } catch (err) {
            toast(err.message);
          }
        }
        e.target.value = '';
        paint();
      };
      $$('.thumbs .x').forEach(
        b =>
          (b.onclick = () => {
            const p = f.photos.splice(+b.dataset.n, 1)[0];
            if (p.blob) URL.revokeObjectURL(p.url);
            if (p.path) removed.push(p.path);
            paint();
          }),
      );
    }
    if (step === 1) {
      s.innerHTML = `<h1 class="t-page">About the item</h1>
    <label class="f" for="t">What are you giving?</label><input id="t" maxlength="80" placeholder="For example: wooden study table" value="${esc(f.title)}"><div id="bw"></div>
    <label class="f" for="d">Description</label><p class="small" style="margin:0 0 6px">Tell people what it is, what is good about it, and any problem it has.</p>
    <textarea id="d" rows="5" maxlength="800" placeholder="For example: Gas heater, 2 years old. Heats one room well. The handle is broken but it is safe to use.">${esc(f.desc)}</textarea>
    <div class="chips" id="dc">${['What is good', 'Any problem', 'Age and size', 'Pickup time'].map(x => `<button type="button">${icon('plus')}${x}</button>`).join('')}<span class="small" id="dn">${f.desc.length}/800</span></div>
    <p class="small" style="margin:6px 0 0">Do not write your home address or phone number. You share them in the chat, only with the person you choose.</p>
    <label class="f">Category</label><div class="catgrid" id="cg">${CATS.map(c => `<button type="button" data-c="${esc(c)}" aria-pressed="${f.cat === c}">${icon(c)}${esc(c)}</button>`).join('')}</div>
    <label class="f">Condition</label><div class="seg" id="cond">${CONDS.map(x => `<button type="button" data-k="${x}" aria-pressed="${x === f.cond}">${x}</button>`).join('')}</div>
    <div class="note"><b>Not allowed:</b> medicines, drugs, tobacco, alcohol, weapons, fireworks, ID cards, SIMs, bank cards, stolen or fake items, wild animals. Posts asking for money are removed.</div>`;
      $$('#cg button').forEach(
        b =>
          (b.onclick = () => {
            f.cat = b.dataset.c;
            $$('#cg button').forEach(x => x.setAttribute('aria-pressed', x === b));
          }),
      );
      $$('#cond button').forEach(
        b =>
          (b.onclick = () => {
            f.cond = b.dataset.k;
            $$('#cond button').forEach(x => x.setAttribute('aria-pressed', x === b));
          }),
      );
      $('#t').oninput = e => (f.title = e.target.value);
      watchBig(
        $('#t'),
        $('#bw'),
        tagBox(
          false,
          'Wow, this is a big gift!',
          'Tip: one photo of it next to a paper with today\u2019s date helps people trust your post. You can add it now or later.',
        ),
      );
      $('#d').oninput = e => {
        f.desc = e.target.value;
        $('#dn').textContent = f.desc.length + '/800';
      };
      numberHint($('#d'), 'We will hide your number. You can share it in the chat after you choose someone.');
      $$('#dc button').forEach(
        b =>
          (b.onclick = () => {
            const d = $('#d'),
              v = d.value.trimEnd();
            d.value = ((v ? v + '\n' : '') + b.textContent + ': ').slice(0, 800);
            d.dispatchEvent(new Event('input'));
            d.focus();
            d.setSelectionRange(d.value.length, d.value.length);
          }),
      );
    }
    if (step === 2) {
      const list = areasOf(f.city, f.country),
        other = f.area && !list.includes(f.area);
      s.innerHTML = `<h1 class="t-page">Where is the pickup?</h1><p class="sub">Only the area is shown. You agree the exact public place in the chat.</p>
    ${old || need ? '' : landSwitch(f)}<label class="f" for="ci">City</label>${cityField('ci', f.city, f.country)}
    <label class="f" for="a">Area or sector</label>${list.length ? `<select id="a"><option value="">Choose your area</option>${opts(list, other ? '' : f.area)}<option value="__other"${other ? ' selected' : ''}>Other area</option></select>` : ''}
    <input id="ao" maxlength="60" placeholder="Type your area" value="${esc(other || !list.length ? f.area : '')}"${list.length && !other ? ' hidden' : ''} style="margin-top:8px" aria-label="Your area">
    <div class="preview" aria-label="Preview">${cardHtml({
      id: 0,
      title: f.title || 'Your item',
      category: f.cat,
      area: f.area || 'Your area',
      photos: [],
      created_at: new Date(),
    })
      .replace(/<span class="noimg">.*?<\/span>/, f.photos[0] ? `<img alt="" src="${esc(f.photos[0].url)}">` : '$&')
      .replace('<a class="card" href="#/item/0">', '<div class="card" aria-hidden="true">')
      .replace(/<\/a>$/, '</div>')}</div>
    <label class="check"><input type="checkbox" id="rd"${f.rider ? ' checked' : ''}> ${f.country === 'PK' ? 'Bykea pickup is fine.' : 'Courier pickup is fine.'} The receiver pays the rider.</label>
    <label class="check"><input type="checkbox" id="bh"${f.behalf ? ' checked' : ''}> I am posting for someone who does not use Freelo, like a parent or a neighbour. They agreed.</label>
    <label class="check"><input type="checkbox" id="ok"${old ? ' checked' : ''}> This item is mine or theirs, it is legal and safe, and I am giving it free with no conditions.</label>`;
      if (!old && !need) wireLandSwitch(f, paint);
      $('#rd').onchange = e => (f.rider = e.target.checked);
      $('#bh').onchange = e => (f.behalf = e.target.checked);
      if (f.country !== 'PK') $('#ci').oninput = e => (f.city = e.target.value);
      else
        $('#ci').onchange = e => {
          f.city = e.target.value;
          f.area = '';
          paint();
        };
      $('#a')?.addEventListener('change', e => {
        const v = e.target.value;
        $('#ao').hidden = v !== '__other';
        f.area = v === '__other' ? $('#ao').value.trim() : v;
        if (v === '__other') $('#ao').focus();
      });
      $('#ao').oninput = e => (f.area = e.target.value.trim());
    }
    $('#bk')?.addEventListener('click', () => {
      step--;
      paint();
    });
    $('#nx').onclick = () => {
      if (step === 0 && !f.photos.length) return toast('Please add at least one photo');
      if (step === 1) {
        f.title = $('#t').value.trim();
        if (f.title.length < 3) {
          $('#t').focus();
          return toast('Please write what you are giving');
        }
        if (!f.cat) return toast('Please choose a category');
        if (!f.desc.trim() && !nudged) {
          nudged = true;
          $('#d').scrollIntoView({ block: 'center' });
          $('#d').focus();
          return toast('A short description helps people decide. Tap Next again to skip.');
        }
      }
      if (step < 2) {
        step++;
        return paint();
      }
      if (f.country !== 'PK') f.city = townName(f.city, f.country);
      if (f.city.length < 2) return toast('Please write your city or town');
      if (!f.area || f.area.length < 2) return toast('Please choose or type your area');
      if (!$('#ok').checked) return toast('Please confirm the item is yours and safe to give');
      submit();
    };
  };
  const submit = async () => {
    const b = $('#nx');
    b.disabled = true;
    b.textContent = old ? 'Saving...' : 'Posting...';
    try {
      const paths = [];
      for (const p of f.photos) {
        if (p.path) {
          paths.push(p.path);
          continue;
        }
        const path = `${crypto.randomUUID()}/${Date.now()}-${rnd()}.jpg`;
        await run(
          db.storage.from('photos').upload(path, p.blob, { contentType: 'image/jpeg', cacheControl: '31536000' }),
        );
        paths.push(path);
        p.path = path;
      }
      const row = {
        title: f.title,
        description: f.desc.trim() || null,
        category: f.cat,
        condition: f.cond,
        city: f.city,
        area: f.area.slice(0, 60),
        ...spotRow(f.city, f.country),
        photos: paths,
        behalf: f.behalf,
        rider: f.rider,
      };
      if (old) {
        await run(db.from('items').update(row).eq('id', old.id));
        if (removed.length) db.storage.from('photos').remove(removed);
        toast('Changes saved');
        location.hash = '#/item/' + old.id;
      } else {
        const r = await run(db.from('items').insert(row).select('id,big').single());
        if (need) {
          const { error } = await db.rpc('offer_need', { n: need.id, i: r.id });
          if (!error) return offerSent(row.title);
          toast(nice(error.message) + ' Your item is posted for everyone instead.');
        }
        posted(r, row.title, hasNumber([f.title, f.desc, f.area].join(' ')));
      }
    } catch {
      b.disabled = false;
      b.textContent = old ? 'Save changes' : need ? 'Give this item' : 'Post for free';
    }
  };
  paint();
}
function offerSent(title) {
  view(`<div class="success"><svg class="flybox" viewBox="0 0 240 200" aria-hidden="true">${ART().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>
  <h1>Your offer was sent</h1><p class="sub">The person will look at ${esc(title)} and say yes or no. If they say yes, a chat opens and we will tell you. If they say no, your item is shown to everyone.</p>
  <div class="actions" style="justify-content:center"><a class="btn" href="#/mine">My stuff</a><a class="btn line" href="#/needs">See other needs</a></div></div>`);
  celebrate();
  badges();
  askAlerts();
}
function wireOffers(el, after) {
  $$('[data-yes]', el).forEach(
    b =>
      (b.onclick = async () => {
        const courier = 'courier' in b.dataset;
        if (
          !(await confirmBox(
            'Say yes to this item?',
            courier
              ? 'It comes from another city by courier. You pay only the courier, when it arrives. A chat opens to agree on it.'
              : 'A chat opens, and you will see each other\u2019s first name. Other offers for this need are let go.',
            'Yes, I want it',
          ))
        )
          return;
        try {
          await run(db.rpc('answer_offer', { r: +b.dataset.yes, yes: true }));
          toast(courier ? 'Now agree on the courier in the chat.' : 'Now agree on a public pickup place in the chat.');
          celebrate();
          badges();
          location.hash = '#/chat/' + b.dataset.yes;
        } catch {
          after();
        }
      }),
  );
  $$('[data-no]', el).forEach(
    b =>
      (b.onclick = async () => {
        if (
          !(await confirmBox(
            'Say no to this item?',
            'The giver is told it was not needed this time. They never see your name.',
            'No, thank you',
          ))
        )
          return;
        try {
          await run(db.rpc('answer_offer', { r: +b.dataset.no, yes: false }));
          toast('Okay. Your need is still open.');
          badges();
        } catch {}
        after();
      }),
  );
}
function posted(r, title, number) {
  view(`<div class="success"><svg class="flybox" viewBox="0 0 240 200" aria-hidden="true">${ART().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>
  <h1>Your item is live</h1><p class="sub">${esc(title)} is now showing to neighbours in ${esc(city)}. We will tell you when someone asks for it.</p>
  ${itemTag({ id: r.id, big: r.big, status: 'available' }, true)}
  <div class="actions" style="justify-content:center"><a class="btn" href="#/item/${+r.id}">View your post</a><a class="btn line" href="#/give">Give another</a></div></div>`);
  celebrate();
  if (number) teamNotices();
  else askAlerts();
}
