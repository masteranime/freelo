// Small charts for the admin pages. Loaded only when the admin page opens.
'use strict';

const INK = { green: '#1F8A5B', amber: '#C2801A' };

const niceTop = n => {
  if (n <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 3, 4, 5, 6, 8, 10].map(k => k * step).find(v => v >= n);
};
const legend = series =>
  `<div class="legend">${series.map(s => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('')}</div>`;
const asTable = (head, rows) =>
  `<details class="astable"><summary>See as a table</summary><div><table><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div></details>`;

// lines over time, with a moving marker that shows the numbers of one day
function lineChart(el, labels, series) {
  const W = Math.max(280, el.clientWidth);
  const H = 190;
  const box = { l: 30, r: 34, t: 10, b: 24 };
  const top = niceTop(Math.max(1, ...series.flatMap(s => s.values)));
  const last = labels.length - 1;
  const x = i => box.l + (last ? (i / last) * (W - box.l - box.r) : (W - box.l - box.r) / 2);
  const y = v => H - box.b - (v / top) * (H - box.t - box.b);
  const ticks = [0, top / 2, top];
  const every = Math.max(1, Math.ceil(labels.length / (W < 500 ? 4 : 8)));
  const ends = series.map(s => y(s.values[last]));
  if (ends.length === 2 && Math.abs(ends[0] - ends[1]) < 14) {
    const up = ends[0] <= ends[1] ? 0 : 1;
    const mid = (ends[0] + ends[1]) / 2;
    ends[up] = mid - 7;
    ends[1 - up] = mid + 7;
  }
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(series.map(s => s.name).join(' and '))} for each day">
   ${ticks.map(t => `<path class="gridline" d="M${box.l} ${y(t)}H${W - box.r}"/><text x="${box.l - 7}" y="${y(t) + 4}" text-anchor="end">${t}</text>`).join('')}
   ${labels.map((l, i) => (i % every === 0 && x(last) - x(i) > 78 ? `<text x="${x(i)}" y="${H - 5}" text-anchor="${i ? 'middle' : 'start'}">${esc(l)}</text>` : '')).join('')}
   <text x="${x(last)}" y="${H - 5}" text-anchor="${last ? 'end' : 'middle'}" ${last ? '' : 'hidden'}>Today</text>
   <path class="cursor" hidden d="M0 ${box.t}V${H - box.b}"/>
   ${series.map((s, k) => `<path d="${s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('')}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(last)}" cy="${y(s.values[last])}" r="4" fill="${s.color}" stroke="#fff" stroke-width="2"/><text class="end" x="${x(last) + 8}" y="${ends[k] + 4}">${s.values[last]}</text>`).join('')}
   </svg><div class="tip" hidden></div>`;
  const tip = $('.tip', el);
  const cursor = $('.cursor', el);
  const show = e => {
    const px = e.clientX - el.getBoundingClientRect().left;
    const i = Math.min(last, Math.max(0, Math.round(((px - box.l) / (W - box.l - box.r)) * last)));
    cursor.removeAttribute('hidden');
    cursor.setAttribute('transform', `translate(${x(i)} 0)`);
    tip.hidden = false;
    tip.innerHTML = `<b>${esc(labels[i])}</b>${series.map(s => `<span><i style="background:${s.color}"></i>${esc(s.name)} <b>${s.values[i]}</b></span>`).join('')}`;
    tip.style.left = Math.min(W - tip.offsetWidth - 4, Math.max(4, x(i) - tip.offsetWidth / 2)) + 'px';
  };
  const hide = () => {
    tip.hidden = true;
    cursor.setAttribute('hidden', '');
  };
  el.onpointermove = el.onpointerdown = show;
  el.onpointerleave = hide;
}

// one bar for each name, longest first
function barList(rows, { empty = 'Nothing to show yet.', total = 0 } = {}) {
  if (!rows.length) return `<p class="sub" style="margin:0">${empty}</p>`;
  const top = Math.max(1, ...rows.map(r => +r.n));
  return `<div class="barlist">${rows
    .map(r => {
      const share = total ? ` <small>${Math.round((+r.n / total) * 100)}%</small>` : '';
      const name = r.href ? `<a href="${esc(r.href)}">${esc(r.label)}</a>` : esc(r.label);
      return `<div><span class="bn">${name}${r.note ? ` <small>${esc(r.note)}</small>` : ''}</span><span class="bv">${+r.n}${share}</span><span class="bt"><i style="width:${Math.max(1.5, (+r.n / top) * 100)}%"></i></span></div>`;
    })
    .join('')}</div>`;
}

// what people give next to what people ask for
function pairList(rows) {
  if (!rows.length) return '<p class="sub" style="margin:0">Nothing to show yet.</p>';
  const top = Math.max(1, ...rows.flatMap(r => [+r.items, +r.needs]));
  const bar = (n, color, what) =>
    `<span class="pr"><i style="width:${n ? Math.max(2, (n / top) * 82) : 0}%;background:${color}"></i><b>${n}</b> <small>${what}</small></span>`;
  return `${legend([
    { name: 'Items to give', color: INK.green },
    { name: 'People asking', color: INK.amber },
  ])}<div class="pairlist">${rows.map(r => `<div><span class="bn">${esc(r.k)}</span>${bar(+r.items, INK.green, 'given')}${bar(+r.needs, INK.amber, 'asked')}</div>`).join('')}</div>`;
}

const clock12 = h => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;
function hourChart(el, values) {
  const top = Math.max(1, ...values);
  el.innerHTML = `<div class="hours" role="img" aria-label="Visitors for each hour of the day">${values.map((v, h) => `<button type="button" data-h="${h}" aria-label="${clock12(h)}: ${v}"><i style="height:${v ? Math.max(3, (v / top) * 100) : 0}%"></i></button>`).join('')}</div>
   <div class="hourfoot"><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span><span>11 PM</span></div><p class="small" id="hr" style="margin:6px 0 0"></p>`;
  const best = values.indexOf(top);
  const note = $('#hr', el);
  const rest = Math.max(...values)
    ? `Busiest time: ${clock12(best)}, with ${plural(top, 'visitor', 'visitors')}.`
    : 'No visits yet.';
  note.textContent = rest;
  $$('[data-h]', el).forEach(b => {
    b.onpointerenter =
      b.onclick =
      b.onfocus =
        () => (note.textContent = `${clock12(+b.dataset.h)}: ${plural(values[+b.dataset.h], 'visitor', 'visitors')}`);
    b.onpointerleave = b.onblur = () => (note.textContent = rest);
  });
}

// how much of a limit is used
function meter(name, used, limit, text) {
  const pct = Math.min(100, (used / limit) * 100);
  const state = pct > 90 ? 'full' : pct > 70 ? 'high' : '';
  return `<div class="meter ${state}"><span class="bn">${esc(name)}</span><span class="bv">${esc(text)}</span><span class="bt"><i style="width:${Math.max(1, pct)}%"></i></span>${state ? `<small>${state === 'full' ? 'Almost full. Act now.' : 'Getting full.'}</small>` : ''}</div>`;
}
