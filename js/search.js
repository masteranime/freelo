// Search that also understands other names for the same thing, in English, Roman Urdu and Urdu.
'use strict';
// each line: the category, then words that mean the same thing
const ALIKE = [
  ['Electronics', 'camera camcorder videocam video dslr کیمرہ'],
  ['Electronics', 'phone mobile iphone android smartphone cellphone فون موبائل'],
  ['Electronics', 'computer laptop desktop server pc macbook کمپیوٹر لیپ'],
  ['Electronics', 'television tv lcd led monitor screen ٹی'],
  ['Electronics', 'heater geyser ہیٹر'],
  ['Electronics', 'fan pankha cooler پنکھا'],
  ['Electronics', 'charger cable adapter antenna router چارجر'],
  ['Electronics', 'straightener straightner trimmer shaver dryer'],
  ['Sports and bikes', 'bicycle bike cycle tricycle سائیکل'],
  ['Sports and bikes', 'cricket football racket dumbbell treadmill gym'],
  ['Furniture', 'sofa couch settee صوفہ'],
  ['Furniture', 'chair kursi stool کرسی'],
  ['Furniture', 'table desk mez میز'],
  ['Furniture', 'bed mattress palang charpai پلنگ بستر'],
  ['Furniture', 'cupboard wardrobe almari almirah shelf rack الماری'],
  ['Furniture', 'carpet rug qaleen قالین'],
  ['Home and kitchen', 'kettle blender juicer oven microwave toaster stove کیتلی'],
  ['Home and kitchen', 'fridge refrigerator freezer فریج'],
  ['Home and kitchen', 'plates dishes utensils crockery bartan pots pans برتن'],
  ['Home and kitchen', 'quilt blanket razai kambal comforter رضائی کمبل'],
  ['Clothes', 'clothes dress suit kapray kapre shirt trousers jeans کپڑے'],
  ['Clothes', 'abaya burqa hijab scarf عبایا برقعہ'],
  ['Clothes', 'jacket coat sweater hoodie jersey جیکٹ سویٹر'],
  ['Clothes', 'shoes joote sneakers sandals boots جوتے'],
  ['Books and study', 'books book kitab kitabein novel keybook textbook notes کتاب کتابیں'],
  ['Books and study', 'bag backpack basta schoolbag بستہ'],
  ['Kids and toys', 'toys toy khilona khilone doll teddy lego کھلونے'],
  ['Kids and toys', 'cot crib pram stroller walker jhoola carrier'],
  ['Plants', 'plant plants flower aloe pauda gamla پودا پودے'],
].map(([cat, w]) => [cat, w.split(' ')]);
const SMALL = ['the', 'and', 'for', 'with', 'any', 'old', 'new', 'used', 'free', 'good', 'some', 'need', 'want', 'set'];
const cleanTerm = t =>
  t
    .replace(/[^\p{L}\p{M}\p{N} -]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const stem = w => (/^[a-z]{4,}s$/.test(w) && !/ss$/.test(w) ? w.slice(0, -1) : w);
// what to look for: the words themselves, and other names for them
function lookFor(term) {
  const words = cleanTerm(term)
    .toLowerCase()
    .split(/[ -]+/)
    .filter(w => w.length > 1 && !SMALL.includes(w))
    .slice(0, 5);
  const groups = ALIKE.filter(([, list]) => words.some(w => list.some(x => stem(x) === stem(w))));
  const own = words.map(stem),
    more = groups.flatMap(([, list]) => list).filter(x => !own.includes(stem(x)));
  return { own, more: [...new Set(more.map(stem))].slice(0, 24), cat: groups[0]?.[0] || '' };
}
// the filter for the database. Very short words are looked for in the title only.
function searchFilter(term, body) {
  const s = lookFor(term),
    whole = cleanTerm(term);
  const parts = [`title.ilike.*${whole}*`, `${body}.ilike.*${whole}*`];
  for (const w of s.own) {
    parts.push(`title.ilike.*${w}*`);
    if (w.length > 3) parts.push(`${body}.ilike.*${w}*`);
  }
  for (const w of s.more) if (w.length > 2) parts.push(`title.ilike.*${w}*`);
  return [...new Set(parts)].join(',');
}
// closest first: the whole text, then the person's own words, then other names
function closest(rows, term, body) {
  const s = lookFor(term),
    whole = cleanTerm(term).toLowerCase();
  const score = r => {
    const t = String(r.title || '').toLowerCase(),
      b = String(r[body] || '').toLowerCase();
    return (
      (t.includes(whole) ? 100 : 0) +
      (b.includes(whole) ? 40 : 0) +
      s.own.reduce((n, w) => n + (t.includes(w) ? 10 : b.includes(w) ? 3 : 0), 0) +
      (s.more.some(w => w.length > 2 && t.includes(w)) ? 2 : 0)
    );
  };
  return rows
    .map((r, i) => [score(r), i, r])
    .sort((a, b) => b[0] - a[0] || a[1] - b[1])
    .map(x => x[2]);
}
// a search that found nothing can become a need: the Ask form opens already filled in
function keepAsk(term) {
  try {
    sessionStorage.setItem('freelo-ask', JSON.stringify({ title: term.slice(0, 80), cat: lookFor(term).cat }));
  } catch {}
}
function takeAsk() {
  try {
    const d = JSON.parse(sessionStorage.getItem('freelo-ask') || 'null');
    return d && typeof d.title === 'string'
      ? { title: d.title.slice(0, 80), cat: CATS.includes(d.cat) ? d.cat : '' }
      : null;
  } catch {
    return null;
  }
}
const dropAsk = () => {
  try {
    sessionStorage.removeItem('freelo-ask');
  } catch {}
};
const askButton = term =>
  `<button class="btn askfor" type="button" id="askfor">${icon('plus')}<span class="cut">Ask for ${esc(term)}</span></button>`;
function wireAsk(term) {
  $('#askfor')?.addEventListener('click', () => {
    keepAsk(term);
    location.hash = '#/ask';
  });
}

// ---- the right country and city in the forms
// people can look at another country, but they live in the one on their profile
const homeLand = () => {
  const c = profile?.country || (user ? '' : store.get('freelo-land-guess'));
  return isLand(c) ? c : land;
};
function homeCity(c) {
  const mine = (profile?.country || 'PK') === c ? profile?.city || '' : '';
  if (c !== 'PK') return mine || (c === land ? city : '');
  if (CITIES.includes(mine)) return mine;
  return (land === 'PK' && city) || ((profile?.country || 'PK') === 'PK' ? 'Islamabad' : '');
}
// shown in a form only when the person is looking at another country
const landSwitch = f =>
  homeLand() === land
    ? ''
    : `<p class="small landsw">Posting in ${esc(landThe(f.country))}. <button type="button" class="linkbtn" id="lsw">Post in ${esc(landThe(f.country === land ? homeLand() : land))} instead</button></p>`;
function wireLandSwitch(f, paint) {
  $('#lsw')?.addEventListener('click', async () => {
    f.country = f.country === land ? homeLand() : land;
    await loadCities(f.country);
    f.city = homeCity(f.country);
    f.area = '';
    paint(true);
  });
}
// a way back for someone who looked at another country
const backLand = () =>
  homeLand() === land
    ? ''
    : `<div class="sitenote away">${icon('pin')}<span>You are looking at ${esc(landThe())}. <button type="button" class="linkbtn" id="golandb">Back to ${esc(landThe(homeLand()))}</button></span></div>`;
