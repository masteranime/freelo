// Phone numbers in posts are hidden by the database. Here: how that looks, and the small extras of a need.
'use strict';
const HIDDEN = '[number hidden]';
// user text, with a hidden number shown as a blurred one
const postText = t =>
  esc(t).replaceAll(HIDDEN, '<span class="hidnum"><i aria-hidden="true">0300 0000000</i><b>number hidden</b></span>');
const hasNumber = t => {
  const s = String(t || '').replace(/[٠-٩۰-۹]/g, c => c.charCodeAt(0) & 15);
  return /(\+|00)?92[ .()_/-]{0,3}0?3\d\d([ .()_/-]{0,3}\d){7}|(^|\D)03\d\d([ .()_/-]{0,3}\d){7}(?!\d)|(^|\D)3\d\d[ -]?\d{7}(?!\d)|\+\d([ .()_/-]{0,3}\d){8,}|(^|\D)0\d{2,4}[ .-]?\d{6,8}(?!\d)|wa\.me\//i.test(
    s,
  );
};
// a quiet line under a text box while it holds a number
function numberHint(box, text) {
  const p = document.createElement('p');
  p.className = 'small numhint';
  p.setAttribute('role', 'status');
  box.after(p);
  const check = () => {
    const line = hasNumber(box.value) ? text : '';
    if (p.textContent !== line) p.textContent = line;
  };
  box.addEventListener('input', check);
  check();
}
const dayText = d => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const daysLeft = d =>
  Math.round((new Date(d + 'T12:00:00') - new Date(new Date().toDateString()).getTime() - 432e5) / 864e5);
// "Needed by 31 Jan": stronger in the last two weeks, gone when the day has passed
function byLabel(n) {
  if (!n.need_by) return '';
  const left = daysLeft(n.need_by);
  return left < 0
    ? ''
    : `<span class="by${left <= 14 ? ' soon' : ''}">${icon('clock')}<span>Needed by ${dayText(n.need_by)}</span></span>`;
}
const isoDay = days => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
};
const ASK_HINT = {
  Clothes: 'Write the size, and if it is for a man, a woman or a child.',
  'Books and study': 'Write the class, the board and the subject.',
  Furniture: 'Write the size, and if a used one is fine.',
  Electronics: 'Write what you will use it for, and the smallest size that works.',
  'Home and kitchen': 'Write the size, and what you need it for.',
  'Kids and toys': 'Write the age it is for.',
  'Sports and bikes': 'Write the size or the age it is for.',
  'Free help': 'Write what help you need, and on which days.',
};
