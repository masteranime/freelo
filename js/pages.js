// Pages with fixed text.
'use strict';
function why() {
  if (!faith()) return whyPlain();
  view(`<article class="prose"><h1 class="t-page">Why we give</h1>
 <p>Freelo is built on a simple idea from our faith and our culture: what you don't use can change someone's day. These words from the Holy Quran and the Hadith remind us why giving matters, and how to give with respect.</p>
 ${SLIDES.map(s => `<aside class="ayah"><div class="small" style="font-weight:700">${s.kind === 'Quran' ? 'From the Holy Quran' : 'From the Hadith'}</div>${s.ar ? `<div class="ar" lang="ar">${s.ar}</div>` : ''}<p style="margin:0">${esc(s.mean)}</p><div class="ref">${esc(s.ref)}</div></aside>`).join('')}
 <p class="small">English meanings are simple explanations, not word-for-word translations. Please check with a scholar for detailed understanding.</p>
 <p><a class="btn" href="#/give">Give an item</a></p></article>`);
}
function whyPlain() {
  view(`<article class="prose"><h1 class="t-page">Why we give</h1>
 <p>Freelo is built on a simple idea: what you don't use can change someone's day. It saves a neighbour some money, it keeps good things out of the bin, and it helps people on the same street know each other.</p>
 ${PLAIN_WORDS.map(s => `<aside class="ayah plain"><p style="margin:0">${esc(s.mean)}</p></aside>`).join('')}
 <p><a class="btn" href="#/give">Give an item</a></p></article>`);
}
function rules() {
  view(`<article class="prose"><h1 class="t-page">Rules and safety</h1>
 <h2>How Freelo works</h2><ul><li>Everything on Freelo is free. Posts asking for money are removed, also in the Needs tab.</li><li>People ask for an item. The giver chooses one person, and a chat opens between them.</li><li>If you can't find what you need, ask for it in the Needs tab. Someone who has it can offer it to you. You see the item first, and a chat opens only if you say yes.</li><li>Nobody has to explain why they need something.</li><li>Asking uses 1 point, and giving earns points. If you are not chosen, your point comes back. If you have none, you get one free point every week. <a href="#/points">See how points work</a>.</li><li>Each person can receive up to 5 items a month, so things reach more people.</li><li>Posts are hidden after 30 days unless the giver shows them again.</li></ul>
 <h2>Not allowed</h2><p>Medicines, drugs, tobacco, alcohol, weapons and fireworks, ID cards, SIMs and bank cards, stolen, fake or pirated items, wild animals, and anything illegal in ${esc(landThe())}.</p>
 <h2>For givers</h2><ul><li>Be honest about defects. Never give anything unsafe.</li><li>Don't share your home address in the post. Agree on a public place in the chat.</li><li>Give with respect. Don't photograph people or post about them. ${faith() ? 'The Quran teaches us not to ruin charity by reminding people of it or hurting them (Al-Baqarah 2:264).' : 'Never remind someone of what you gave them.'}</li></ul>
 <h2>For receivers</h2><ul><li>Items are given as they are, with no guarantee from Freelo or the giver. Check every item yourself, especially electronics, appliances, baby items and food.</li><li>Only ask for what you really need, and come on time.</li><li>Cancel your request if you no longer need it, so someone else can get it. Your point comes back.</li><li>If you can't come, tell the giver in the chat and cancel. If you don't come and say nothing, the item goes to the next person and you lose the point. One mistake is forgiven. From the second one, givers see it for 90 days.</li></ul>
 <h2>Staying safe</h2><ul><li>You must be 14 or older. If you are under 18, ask a parent or guardian first, and take an adult with you to every pickup.</li><li>You can report any post or person. The Freelo team checks every report, and can read a chat only when someone in it reports it.</li><li>Meet in a public place in daylight and bring someone with you.</li><li>The item is free. If you both choose delivery, the receiver pays only the courier, when the item arrives. Never send money in advance, and report anyone who asks.</li><li>If you are in different cities, choose a courier with "To Pay" parcels. The receiver pays at the courier office and can collect it there, so nobody has to share a home address.</li><li>Your photo is hidden unless you turn it on. You can block anyone from the chat.</li><li>Only share a meeting point when you are at a public place, never your home.</li></ul>
 <p>Read our <a href="/privacy.html">privacy policy</a>.</p>
 ${contactCard()}
 <p><a class="btn" href="#/">Start browsing</a></p></article>`);
}
// the only two ways to reach the Freelo team
const MAIL = 'freeloglobal@gmail.com';
const LINKEDIN = 'https://www.linkedin.com/company/freelo-pass-good-things-on/';
const contactCard = () =>
  `<section class="contact" id="contact"><h2 class="t-sec">Contact Freelo</h2><p class="sub">A question, an idea, or want to work with us? Write to us, we read every message.</p>
  <div class="links"><a class="btn sm" href="mailto:${MAIL}">${icon('send')}Email us</a><a class="btn sm line" href="${LINKEDIN}" target="_blank" rel="noopener noreferrer">${icon('linkedin')}LinkedIn</a></div><a class="cmail" dir="ltr" href="mailto:${MAIL}">${MAIL}</a></section>`;
