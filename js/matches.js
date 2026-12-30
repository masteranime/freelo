// Matches: a need and an item that fit each other, also in two different cities.
// When people are far apart, the item goes by courier and the receiver pays only the courier.
'use strict';
const sendable = cat => !['Pet adoption', 'Sealed food', 'Plants', 'Free help', 'Building leftovers'].includes(cat);
const myTown = () => ((profile?.country || 'PK') === land && profile?.city) || city || '';
// too far to meet: another city that is not next door
const isFar = place => {
  const town = myTown();
  return !!town && (place.country || land) === land && town !== place.city && !nearTo(town).includes(place.city);
};
async function myMatches() {
  if (!user) return { for_me: [], for_them: [] };
  const { data } = await db.rpc('my_matches');
  return { for_me: data?.for_me || [], for_them: data?.for_them || [] };
}
const matchLine = (m, mine) =>
  `<a class="needline nudge match" href="#/${mine ? 'item' : 'need'}/${+m.id}">${mine && photoUrl(m.photo) ? `<img class="mthumb" alt="" src="${esc(photoUrl(m.photo))}">` : icon(m.category)}<span class="grow"><b>${mine ? 'Someone has what you may need' : 'Someone needs what you posted'}</b><small class="title">${esc(m.title)}</small><small class="ameta">${esc(m.area)}, ${esc(m.city)}</small>${m.far ? `<small class="far">${icon('box')}<span>${mine ? 'Far from you, it can come by courier' : 'Far from you, you can send it by courier'}</span></small>` : ''}</span>${icon('next')}</a>`;
const matchBox = (list, mine) =>
  list.length ? `<div class="matches">${list.map(m => matchLine(m, mine)).join('')}</div>` : '';
// how a delivery works, in the words of the person reading it
function courierHelp(giver) {
  const steps = giver
    ? [
        'Agree on a courier in the chat. Ask its office for a "To Pay" parcel, so the receiver pays there.',
        'Ask for the receiver\u2019s name, phone number and the courier office near them. The office needs these.',
        'Pack it well. You pay nothing.',
        'Tap "I sent it" and write the courier and the tracking number.',
      ]
    : [
        'Agree on a courier in the chat. Ask for a "To Pay" parcel, so you pay when it arrives.',
        'Send your name, phone number and the courier office near you. You don\u2019t need to share your home address.',
        'Ask the price before it is sent. Big or heavy things cost more.',
        'Take your original ID card, pay the courier at the office, check the item and tap "I got it".',
      ];
  sheet(
    `<h2>How delivery works</h2><ol class="csteps">${steps.map(s => `<li>${s}</li>`).join('')}</ol><p class="status wait">Never send money to the other person, not even for delivery. Pay only at the courier. If someone asks, report them.</p><div class="actions"><button class="btn wide" type="button" data-act="close">Okay</button></div>`,
  );
}
function sentSheet(id, after) {
  sheet(`<h2>You sent it?</h2><p class="sub">Write the courier and the tracking number, so they can find the parcel.</p>
  <form id="sf2"><label class="f" for="si">Courier and tracking number</label><input id="si" maxlength="80" placeholder="For example: Daewoo, 123456789" autocomplete="off"><div class="actions"><button class="btn wide">I sent it</button></div></form>`);
  $('#sf2').onsubmit = async e => {
    e.preventDefault();
    const b = $('button', e.target);
    b.disabled = true;
    try {
      await run(db.rpc('mark_sent', { r: id, info: $('#si').value.trim() }));
      dlg.close();
      toast('Thank you. We told them.');
      after();
    } catch {
      b.disabled = false;
    }
  };
}
// cancelling asks for one reason, so the Freelo team can fix what goes wrong
const CANCEL_WHY = {
  delivery: 'Delivery problem',
  noreply: 'They did not reply',
  mind: 'I changed my mind',
  unsafe: 'I felt unsafe',
  other: 'Something else',
};
function cancelSheet(id, giver, after) {
  let why = '';
  sheet(`<h2>Cancel this handover?</h2><p class="sub">${giver ? 'The item will be available for others again.' : 'The giver will be able to choose someone else.'} The chat is deleted.</p>
  <form id="cw"><label class="f">Why are you cancelling?</label><div class="seg how" id="cwhy">${Object.entries(
    CANCEL_WHY,
  )
    .map(([k, t]) => `<button type="button" data-w="${k}" aria-pressed="false">${t}</button>`)
    .join('')}</div>
  <p class="status wait" id="cunsafe" hidden>If someone asked for money or was rude, please report them first. Open the chat, tap the three dots, then Report.</p>
  <textarea id="cnote2" rows="2" maxlength="200" placeholder="Anything else (optional)" aria-label="Anything else (optional)"></textarea>
  <p class="small">They will be told it was cancelled. Only the Freelo team sees the reason.</p>
  <div class="actions"><button class="btn danger">Yes, cancel</button><button class="btn line" type="button" data-act="close">Keep it</button></div></form>`);
  $$('#cwhy button').forEach(
    b =>
      (b.onclick = () => {
        why = b.dataset.w;
        $$('#cwhy button').forEach(x => x.setAttribute('aria-pressed', x === b));
        $('#cunsafe').hidden = why !== 'unsafe';
      }),
  );
  $('#cw').onsubmit = async e => {
    e.preventDefault();
    if (!why) return toast('Pick a reason');
    const b = $('.btn.danger', e.target);
    b.disabled = true;
    try {
      await run(db.rpc('cancel_handover', { r: id, why, note: $('#cnote2').value.trim() || null }));
      dlg.close();
      toast('Cancelled');
      after();
    } catch {
      b.disabled = false;
    }
  };
}
