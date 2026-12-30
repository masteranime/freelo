// Countries: which one is shown, its cities, its colours, and its words about giving.
// Pakistan keeps the list, areas and look in data.js and style.css. Other city lists are in /geo.
'use strict';
const LANDS =
  'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(
    ' ',
  );
const LAND_NAMES = {
  PS: 'Palestine',
  TR: 'Türkiye',
  HK: 'Hong Kong',
  MO: 'Macao',
  MM: 'Myanmar',
  CG: 'Republic of the Congo',
  CD: 'DR Congo',
};
const THE = 'US GB AE NL PH BS GM MV CF DO CD CG KM SC SB MH FK FO KY TC VG VI CK MP'.split(' ');
const FAITH_LANDS =
  'PK AF AE AZ BD BF BH BN DJ DZ EG EH GM GN ID IQ IR JO KG KM KW KZ LB LY MA ML MR MV MY NE OM PS QA SA SD SL SN SO SY TD TJ TM TN TR UZ XK YE YT'.split(
    ' ',
  );
const isLand = c => LANDS.includes(c);
const landName = c => {
  if (!isLand(c)) return '';
  if (LAND_NAMES[c]) return LAND_NAMES[c];
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(c) || c;
  } catch {
    return c;
  }
};
const landThe = (c = land) => (THE.includes(c) ? 'the ' : '') + landName(c);
let land = 'PK';
const homeTitle = () => `Freelo: give and get things free in ${landThe()}`;
const allName = () => (land === 'PK' ? ALL : 'All of ' + landThe());

// ---- cities. Each row is [name, latitude, longitude], biggest first.
const GEO = Object.create(null);
async function loadCities(c) {
  if (c === 'PK' || GEO[c] || !isLand(c)) return;
  try {
    const r = await fetch(`/geo/${c}.json${APP_VERSION}`);
    if (r.ok) GEO[c] = await r.json();
  } catch {}
}
const citiesOf = (c = land) => (c === 'PK' ? CITIES : (GEO[c] || []).map(r => r[0]));
const areasOf = (name, c = land) => (c === 'PK' && AREAS[name]) || [];
const townKey = t =>
  String(t)
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^\p{L}]/gu, '');
const NOT_A_TOWN = /[\][<>"{}\\/@:;=_0-9*%$#|]/g;
// the spelling from our list when we know the town, or what the person typed
function townName(text, c = land) {
  const t = String(text).replace(NOT_A_TOWN, ' ').replace(/\s+/g, ' ').trim().slice(0, 40).trim();
  if (c === 'PK' || !t) return t;
  const k = townKey(t);
  return citiesOf(c).find(n => townKey(n) === k) || t[0].toUpperCase() + t.slice(1);
}
const spotOf = (name, c = land) => (GEO[c] || []).find(r => r[0] === name);
const spotRow = (name, c) => {
  const s = spotOf(name, c);
  return { country: c, lat: s ? s[1] : null, lon: s ? s[2] : null };
};
const km = (a, b) => 111.2 * Math.hypot(a[1] - b[1], (a[2] - b[2]) * Math.cos((a[1] * Math.PI) / 180));
function nearTo(name) {
  if (land === 'PK') return nearInPakistan(name);
  const here = spotOf(name);
  if (!here) return [];
  return GEO[land]
    .filter(r => r[0] !== name && km(here, r) < 60)
    .slice(0, 60)
    .map(r => r[0]);
}
const cityField = (id, value, c = land) =>
  c === 'PK'
    ? `<select id="${id}">${value ? '' : '<option value="">Choose your city</option>'}${opts(CITIES, value)}</select>`
    : `<input id="${id}" list="${id}-list" maxlength="40" autocomplete="off" placeholder="Type your city or town" value="${esc(value)}"><datalist id="${id}-list">${citiesOf(
        c,
      )
        .map(n => `<option value="${esc(n)}"></option>`)
        .join('')}</datalist>`;
const landField = (id, value) =>
  `<select id="${id}">${LANDS.map(c => [landName(c), c])
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([n, c]) => `<option value="${c}"${c === value ? ' selected' : ''}>${esc(n)}</option>`)
    .join('')}</select>`;
// "G-10, Islamabad", with the country when the post is from another one
const placeText = p => `${p.area}, ${p.city}${p.country && p.country !== land ? ', ' + landName(p.country) : ''}`;

// ---- words about giving
const PLAIN_WORDS = [
  'The thing at the back of your cupboard may be just what a neighbour is looking for.',
  'A child wears a winter coat for one year. The coat can keep three more children warm.',
  'Every item we use again is one less item made, packed and thrown away.',
  'You do not need to know why someone needs it. Kindness does not ask for reasons.',
  'The best time to give something away is while it is still useful.',
  'Many first homes are furnished with chairs that somebody else no longer needed.',
  'A good neighbourhood is one where people know what they can share.',
  'Give it clean, give it working, and give it with a smile. That is enough.',
].map(mean => ({ kind: '', mean, ref: '' }));
const faith = () => {
  const own = store.get('freelo-faith');
  return own ? own === 'on' : FAITH_LANDS.includes(land);
};
const givingWords = () => (faith() ? SLIDES : PLAIN_WORDS);
const HELLO = {
  'Hola!': 'ES MX AR CO CL PE VE EC GT CU BO DO HN PY SV NI CR PA UY PR GQ',
  'Olá!': 'PT BR AO MZ CV GW ST',
  'Bonjour!': 'FR BE LU MC CI CM CD CG GA TG BJ HT RE GP MQ GF NC PF',
  'Hallo!': 'DE AT NL SR LI',
  'Ciao!': 'IT SM',
  'Namaste!': 'IN NP',
  'Konnichiwa!': 'JP',
  'Annyeonghaseyo!': 'KR',
  'Nǐ hǎo!': 'CN TW',
  'Sawasdee!': 'TH',
  'Xin chào!': 'VN',
  'Kumusta!': 'PH',
  'Shalom!': 'IL',
  'Yia sas!': 'GR CY',
  'Dzień dobry!': 'PL',
  'Hej!': 'SE DK',
  'Hei!': 'NO FI',
  'Habari!': 'KE TZ',
  'Merhaba!': 'TR',
  'Salam!': 'IR AZ TJ TM KZ KG UZ',
};
const hello = () =>
  Object.keys(HELLO).find(w => HELLO[w].split(' ').includes(land)) || (faith() ? 'Assalam o Alaikum!' : 'Hello!');

const thanksWord = () => (faith() ? 'JazakAllah' : 'Thank you');
const givenWords = () =>
  faith() ? 'Marked as given. Every act of goodness is charity.' : 'Marked as given. Thank you for sharing.';

// ---- colours and patterns: [main colour, second colour, pattern]
const LOOKS = {
  gulf: ['#6d4a33', '#dcae58', 'star', 'SA AE QA KW BH OM YE IQ JO SY LB PS EG LY SD'],
  maghreb: ['#2d5a80', '#e2ad55', 'tile', 'MA DZ TN MR EH'],
  anatolia: ['#1f5c73', '#e0a07f', 'tulip', 'TR AZ IR UZ TM KZ KG TJ AF'],
  bengal: ['#285e55', '#e39a7c', 'flower', 'BD MV'],
  india: ['#863f3b', '#e8ae48', 'flower', 'IN NP BT LK'],
  malay: ['#6b4630', '#dbab53', 'kawung', 'ID MY BN SG TL'],
  mekong: ['#5a4a73', '#e4b660', 'petal', 'TH VN KH LA MM PH'],
  japan: ['#35506f', '#e7b0a8', 'scale', 'JP KR KP'],
  china: ['#85403a', '#e2b65a', 'lattice', 'CN TW HK MO MN'],
  sahel: ['#7f4a22', '#e5ad45', 'zigzag', 'NG GH SN ML NE BF TD GM GN SL LR CI TG BJ CM GA CG CD CF GQ GW CV ST'],
  savanna: [
    '#7a3f35',
    '#e2a953',
    'triangle',
    'KE TZ UG RW BI ET ER SO DJ SS ZA ZW ZM MW MZ BW NA LS SZ AO MG KM MU SC RE YT',
  ],
  isles: ['#34506b', '#dfa08c', 'plaid', 'GB IE IM JE GG GI'],
  nordic: ['#33566e', '#e2b862', 'frost', 'SE NO DK FI IS FO GL AX EE LV LT'],
  middle: ['#46594b', '#dfad58', 'frame', 'DE AT CH NL BE LU LI PL CZ SK HU SI'],
  sea: ['#2a5f78', '#e8b05a', 'tile', 'FR IT ES PT GR CY MT HR MC SM VA AD IL'],
  stitch: ['#7a3e4b', '#e2b45c', 'stitch', 'UA RU BY RO MD BG RS BA ME MK AL XK GE AM'],
  quilt: ['#3a526c', '#e0a869', 'quilt', 'US CA PM BM'],
  fiesta: ['#833f5b', '#ebb556', 'bunting', 'MX GT HN SV NI CR PA CU DO PR CO VE EC PE BO PY CL'],
  wave: [
    '#1f6069',
    '#efb65a',
    'ripple',
    'BR AR UY GY SR GF JM TT BB BS HT GD LC VC AG DM KN AW CW BQ SX MQ GP AI BL BZ KY MF MS TC VG VI',
  ],
  ocean: [
    '#2f6072',
    '#e3ab6f',
    'ripple',
    'AU NZ FJ PG WS TO VU SB KI NR TV PW FM MH NC PF CK NU TK GU MP AS NF PN WF CC CX',
  ],
};
const PATTERNS = {
  star: [
    40,
    40,
    '<path d="M12 12h16v16H12z"/><path d="M20 8.7 31.3 20 20 31.3 8.7 20z"/><path d="M0 20h8.7M31.3 20H40M20 0v8.7M20 31.3V40"/>',
  ],
  tile: [
    36,
    36,
    '<circle r="15"/><circle cx="36" r="15"/><circle cy="36" r="15"/><circle cx="36" cy="36" r="15"/><path d="M18 11l7 7-7 7-7-7z"/>',
  ],
  tulip: [36, 44, '<path d="M18 6c9 8 9 18 0 28C9 24 9 14 18 6z"/><path d="M18 14v20M18 34v8M10 40q8-1 8-6 0 5 8 6"/>'],
  flower: [
    38,
    38,
    '<path d="M19 19c-7-7-3-13 0-13s7 6 0 13zm0 0c7-7 13-3 13 0s-6 7-13 0zm0 0c7 7 3 13 0 13s-7-6 0-13zm0 0c-7 7-13 3-13 0s6-7 13 0z"/><circle r="2"/><circle cx="38" r="2"/><circle cy="38" r="2"/><circle cx="38" cy="38" r="2"/>',
  ],
  kawung: [
    36,
    36,
    '<ellipse cx="9" cy="9" rx="5" ry="10" transform="rotate(-45 9 9)"/><ellipse cx="27" cy="9" rx="5" ry="10" transform="rotate(45 27 9)"/><ellipse cx="9" cy="27" rx="5" ry="10" transform="rotate(45 9 27)"/><ellipse cx="27" cy="27" rx="5" ry="10" transform="rotate(-45 27 27)"/>',
  ],
  petal: [
    40,
    30,
    '<path d="M20 5c6 6 6 13 0 20-6-7-6-14 0-20zM20 25C12 25 7 19 6 12c7 0 12 5 14 13zm0 0c8 0 13-6 14-13-7 0-12 5-14 13z"/>',
  ],
  scale: [
    40,
    20,
    '<path d="M2 20a18 18 0 0 1 36 0M8 20a12 12 0 0 1 24 0M14 20a6 6 0 0 1 12 0M0 2a18 18 0 0 1 8 5M40 2a18 18 0 0 0-8 5M0 8a12 12 0 0 1 4 3M40 8a12 12 0 0 0-4 3"/>',
  ],
  lattice: [
    36,
    36,
    '<path d="M0 6h12V0M24 0v6h12M0 30h12v6M24 36v-6h12M12 12h12v12H12z"/><path d="M18 0v12M18 24v12M0 18h12M24 18h12"/>',
  ],
  zigzag: [32, 36, '<path d="M0 10 8 2l8 8 8-8 8 8M0 16l8-8 8 8 8-8 8 8M0 26h32M4 31h4M14 31h4M24 31h4"/>'],
  triangle: [36, 36, '<path d="M3 16 11 3l8 13zM19 3h16l-8 13zM21 34l8-13 7 13zM1 21h16L9 34z"/>'],
  plaid: [40, 40, '<path d="M10 0v40M15 0v40M32 0v40M0 10h40M0 15h40M0 32h40"/>'],
  frost: [
    40,
    40,
    '<path d="M20 6v28M6 20h28M10 10l20 20M30 10 10 30M16 8l4 4 4-4M16 32l4-4 4 4M8 16l4 4-4 4M32 16l-4 4 4 4"/>',
  ],
  frame: [40, 40, '<path d="M0 0h40v40H0zM0 0l40 40M20 0v40M40 20H0"/>'],
  stitch: [
    32,
    32,
    '<path d="M14 2l4 4m0-4-4 4M8 8l4 4m0-4-4 4M20 8l4 4m0-4-4 4M2 14l4 4m0-4-4 4M14 14l4 4m0-4-4 4M26 14l4 4m0-4-4 4M8 20l4 4m0-4-4 4M20 20l4 4m0-4-4 4M14 26l4 4m0-4-4 4"/>',
  ],
  quilt: [
    40,
    40,
    '<path d="M0 0h20v20H0zM20 20h20v20H20zM0 20 20 0M20 40l20-20M30 4l6 6-6 6-6-6zM10 24l6 6-6 6-6-6z"/>',
  ],
  bunting: [
    40,
    34,
    '<path d="M0 3q20 5 40 0M4 4v15l5 5 5-5V5M22 5v14l5 5 5-5V4"/><circle cx="9" cy="13" r="2.5"/><circle cx="27" cy="13" r="2.5"/>',
  ],
  ripple: [40, 24, '<path d="M0 6q10-8 20 0t20 0M0 12q10-8 20 0t20 0M0 20q10-8 20 0t20 0"/>'],
};
const mix = (a, b, share) =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - share) + parseInt(b.slice(i, i + 2), 16) * share)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
const lookOf = c => (c === 'PK' ? null : Object.values(LOOKS).find(l => l[3].split(' ').includes(c)) || LOOKS.nordic);
function paintLook() {
  const look = lookOf(land),
    root = document.documentElement,
    vars = ['--green', '--green-2', '--green-3', '--tint', '--tint-2', '--honey', '--sand', '--pattern'];
  root.classList.toggle('abroad', !!look);
  if (!look) return vars.forEach(v => root.style.removeProperty(v));
  const [main, second, name] = look,
    [w, h, lines] = PATTERNS[name];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g fill="none" stroke="${main}" stroke-opacity=".1" stroke-width="1.3">${lines}</g></svg>`;
  const values = [
    main,
    mix(main, '#ffffff', 0.1),
    mix(main, '#000000', 0.22),
    mix(main, '#ffffff', 0.9),
    mix(main, '#ffffff', 0.8),
    second,
    mix(second, '#ffffff', 0.86),
    `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
  ];
  vars.forEach((v, n) => root.style.setProperty(v, values[n]));
}
// drawings follow the colours of the country
function tone(svg) {
  const look = lookOf(land);
  if (!look) return svg;
  const swap = {
    '#24503F': look[0],
    '#336B55': mix(look[0], '#ffffff', 0.1),
    '#8DB39E': mix(look[0], '#ffffff', 0.5),
    '#B7CFC0': mix(look[0], '#ffffff', 0.65),
    '#EAF2EC': mix(look[0], '#ffffff', 0.9),
    '#E9B949': look[1],
    '#D9A441': mix(look[1], '#000000', 0.08),
  };
  return svg.replace(/#[0-9A-F]{6}/g, c => swap[c] || c);
}

// ---- which country to show
const askedLand = (new URLSearchParams(location.search).get('in') || '').toUpperCase();
async function useLand(c) {
  await loadCities(c);
  land = c;
  if (city && (c === 'PK' ? !CITIES.includes(city) : townName(city) !== city)) city = '';
  paintLook();
  paintCity();
  document.title = homeTitle();
}
async function firstLand() {
  if (isLand(askedLand)) {
    if (askedLand !== (store.get('freelo-land') || 'PK')) {
      city = '';
      store.set('freelo-view', '');
    }
    store.set('freelo-land', askedLand);
    return askedLand;
  }
  const saved = store.get('freelo-land') || store.get('freelo-land-guess');
  if (isLand(saved)) return saved;
  // people who already picked a city before other countries were added
  if (store.get('freelo-view')) return 'PK';
  const slow = new Promise(r => setTimeout(r, 1800, {}));
  const { country } = await Promise.race([whereAmI(), slow]);
  if (!isLand(country)) return 'PK';
  store.set('freelo-land-guess', country);
  return country;
}
async function chooseLand(c) {
  if (!isLand(c)) return;
  store.set('freelo-land', c);
  if (c === land) return;
  city = '';
  store.set('freelo-view', '');
  filters.area = '';
  await useLand(c);
  go();
}
// a signed-in person sees the country in their profile, unless they picked another one on this phone
async function followProfile() {
  const c = profile?.country;
  if (isLand(c) && c !== land && !store.get('freelo-land')) {
    city = '';
    await useLand(c);
  }
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  if (profile && zone && zone.length <= 60 && profile.tz !== zone)
    db.from('profiles')
      .update({ tz: zone })
      .eq('id', profile.id)
      .then(() => {});
}
async function landSheet() {
  const { data } = await db.rpc('country_counts');
  const busy = (Array.isArray(data) ? data : []).filter(r => isLand(r.k));
  const rest = LANDS.filter(c => !busy.some(r => r.k === c)).sort((a, b) => landName(a).localeCompare(landName(b)));
  const row = (c, n) =>
    `<button type="button" data-l="${c}" aria-pressed="${c === land}"><span>${esc(landName(c))}</span>${n ? ` <small>${+n}</small>` : ''}</button>`;
  sheet(`<h2>Choose your country</h2><p class="sub">You see posts from this country only. The numbers show how many posts are open now.</p><input id="ls" type="search" placeholder="Search countries" aria-label="Search countries" maxlength="30" style="margin-top:6px">
  <div class="citylist" id="ll">${busy.map(r => row(r.k, +r.items + +r.needs)).join('')}${rest.map(c => row(c)).join('')}</div>`);
  $$('[data-l]', dlg).forEach(
    b =>
      (b.onclick = () => {
        dlg.close();
        chooseLand(b.dataset.l);
      }),
  );
  $('#ls').oninput = e => {
    const v = townKey(e.target.value);
    $$('[data-l]', dlg).forEach(b => (b.hidden = !!v && !townKey(b.firstChild.textContent).includes(v)));
  };
}
const landRow = () =>
  `<button type="button" class="landrow" id="landrow">${icon('pin')}<span class="grow"><small>Country</small><b>${esc(landName(land))}</b></span><span class="chg">Change</span></button>`;
// city list for other countries: long, so only the matches are drawn
function worldCitySheet() {
  sheet(`<h2>Choose your city</h2><p class="sub">See posts from all of ${esc(landThe())}, or only one city and places near it.</p>${landRow()}<input id="cs" type="search" placeholder="Search cities" aria-label="Search cities" maxlength="40" style="margin-top:10px">
  <div class="citylist" id="cl"></div>`);
  $('#landrow').onclick = landSheet;
  const list = citiesOf();
  const draw = () => {
    const raw = $('#cs').value.trim(),
      k = townKey(raw),
      town = townName(raw);
    const hits = k
      ? [
          ...list.filter(n => townKey(n).startsWith(k)),
          ...list.filter(n => !townKey(n).startsWith(k) && townKey(n).includes(k)),
        ]
      : list;
    $('#cl').innerHTML =
      (k ? '' : `<button type="button" class="allpk" data-c="" aria-pressed="${!city}">${esc(allName())}</button>`) +
      hits
        .slice(0, 80)
        .map(n => `<button type="button" data-c="${esc(n)}" aria-pressed="${n === city}">${esc(n)}</button>`)
        .join('') +
      (town.length > 1 && !list.includes(town)
        ? `<button type="button" data-c="${esc(town)}">Use "${esc(town)}"</button>`
        : '');
    $$('[data-c]', $('#cl')).forEach(
      b =>
        (b.onclick = () => {
          dlg.close();
          setCity(b.dataset.c);
        }),
    );
  };
  $('#cs').oninput = draw;
  draw();
}
// shown when a country is still empty: where people are giving today
async function busyLands() {
  const { data } = await db.rpc('country_counts');
  const el = $('#lands');
  const rows = (Array.isArray(data) ? data : []).filter(r => isLand(r.k) && r.k !== land && +r.items > 0).slice(0, 4);
  if (!el || !rows.length) return;
  el.innerHTML = `<p class="sub">Want to see how it works? Look at a country where people are giving now.</p><div class="chips">${rows.map(r => `<button type="button" data-l="${r.k}"><span>${esc(landName(r.k))}</span> <small>${+r.items}</small></button>`).join('')}</div>`;
  $$('[data-l]', el).forEach(b => (b.onclick = () => chooseLand(b.dataset.l)));
}
