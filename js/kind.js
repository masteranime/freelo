// Kind tags for expensive things, and the public Kindness score. The rules live in the database.
'use strict';
const tagBox = (ok, title, text, more = '') =>
  `<div class="bigtag${ok ? ' ok' : ''}">${icon(ok ? 'verified' : 'shield')}<div><b>${title}</b><span>${text}</span>${more}</div></div>`;
// it speaks about the item, never about the person
function itemTag(i, mine) {
  if (!i.big || i.hidden || i.status === 'given') return '';
  if (i.checked)
    return tagBox(
      true,
      'Photo checked',
      mine
        ? 'People see this on your post. Thank you for giving!'
        : 'The giver sent us a new photo of it. Still meet in a public place, and never pay.',
    );
  if (mine)
    return tagBox(
      false,
      'Wow, this is a big gift!',
      'Add a photo of it next to a paper with today\u2019s date. We check it, and then your post shows "Photo checked".',
      `<a href="#/edit/${+i.id}">Add the photo</a>`,
    );
  return tagBox(false, 'High value item', 'Meet in a public place, check it before you take it, and never pay anyone.');
}
function needTag(n, mine) {
  if (!n.big || n.status !== 'open') return '';
  return tagBox(
    false,
    'Big wish',
    mine
      ? 'This can take longer. Write if an older one or some parts also help, so more people can say yes.'
      : 'Such things are hard to find. Even an old one can help.',
  );
}
const cardTag = i =>
  i.big && i.status === 'available' ? `<span class="vtag">${i.checked ? 'Photo checked' : 'High value'}</span>` : '';
const wishChip = n => (n.big ? '<span class="wish">Big wish</span>' : '');
// asks the database while the person types a title, and shows or hides the box
function watchBig(input, box, html) {
  let timer, last;
  const look = async () => {
    const t = input.value.trim();
    if (t === last) return;
    last = t;
    const { data } = t.length > 2 ? await db.rpc('is_big', { t }) : { data: false };
    if (!box.isConnected || t !== input.value.trim()) return;
    box.innerHTML = data === true ? html : '';
  };
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(look, 500);
  });
  input.addEventListener('change', look);
  look();
}

// ---- Kindness: 10 for each person who confirmed the gift, 2 for each thank you
const LEVELS = [
  [10, 'Star giver'],
  [3, 'Kind giver'],
  [1, 'Helper'],
];
const levelOf = given => (LEVELS.find(([n]) => +given >= n) || [0, 'New giver'])[1];
const kindBadge = c => (+c?.given ? `<span class="kind">${icon('heart')}<span>${levelOf(c.given)}</span></span>` : '');
const kindCard = k =>
  k
    ? `<div class="settings pad kindcard"><h2 class="t-sec">Your Kindness score</h2><div class="pbig"><b>${+k.score}</b><span>${levelOf(k.given)}</span></div>
  <p class="sub">Everyone can see it on your posts. It never goes down when you ask for something.</p>
  <div class="setrow"><span class="grow">Someone confirms that they got your item<small>Once for each person</small></span><b>+10</b></div>
  <div class="setrow"><span class="grow">They send you a thank you</span><b>+2</b></div>
  <p class="small">1 person: Helper. 3 people: Kind giver. 10 people: Star giver.</p></div>`
    : '';
