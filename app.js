'use strict';
/* Freelo: free giving between neighbours. All user text is escaped before it touches the page. */
const db = supabase.createClient('https://iretriyutxaddomhdjfn.supabase.co', 'sb_publishable_QuMgkiS06UlF7KL0JdUeMQ_Br7kTAKK',
 { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
const HOME = location.origin + '/';
const GOOGLE = true;

const AREAS = {
 Islamabad: ['F-5','F-6','F-7','F-8','F-10','F-11','G-5','G-6','G-7','G-8','G-9','G-10','G-11','G-13','G-14','G-15','E-7','E-11','I-8','I-9','I-10','I-14','H-8','H-13','D-12','B-17','Bahria Enclave','DHA Phase 2','PWD','Gulberg Greens','Bani Gala','Bhara Kahu','Tarlai','Soan Garden','Media Town'],
 Rawalpindi: ['Saddar','Satellite Town','Westridge','Chaklala Scheme III','Bahria Town','DHA Phase 1','Gulraiz','Adiala Road','Peshawar Road','Murree Road','Raja Bazaar','Commercial Market','Tench Bhatta','Dhoke Kala Khan','Gulistan Colony','Askari','Lalazar'],
 Lahore: ['DHA','Gulberg','Johar Town','Model Town','Bahria Town','Allama Iqbal Town','Wapda Town','Township','Faisal Town','Garden Town','Cantt','Valencia','Shadman','Samanabad','Walled City','Raiwind Road'],
 Karachi: ['Clifton','DHA','Gulshan-e-Iqbal','Gulistan-e-Johar','North Nazimabad','Nazimabad','PECHS','Bahadurabad','Federal B Area','Saddar','Malir','Korangi','Scheme 33','Bahria Town','Orangi','Lyari'],
 Faisalabad: ['Peoples Colony','Madina Town','Susan Road','Gulberg','D Ground','Jinnah Colony','Satiana Road','Canal Road'],
 Multan: ['Cantt','Gulgasht','Bosan Road','New Multan','Model Town','DHA','Shah Rukn-e-Alam'],
 Peshawar: ['Hayatabad','University Town','Saddar','Gulbahar','Cantt','Warsak Road','Ring Road'],
 Quetta: ['Jinnah Town','Satellite Town','Cantt','Samungli Road','Brewery Road'],
 Hyderabad: ['Latifabad','Qasimabad','Saddar','Hirabad','Citizen Colony'],
 Gujranwala: ['Satellite Town','Model Town','DC Road','Peoples Colony','Wapda Town'],
 Sialkot: ['Cantt','Model Town','Paris Road','Ugoki'],
 Abbottabad: ['Supply','Mandian','Jinnahabad','Cantt','Nawansher'],
 'Dera Ismail Khan': ['Cantt','Circular Road','Bannu Road','Gomal University area'],
 Sargodha: [], Bahawalpur: [], Sukkur: [], Mardan: [], Gujrat: [], Sahiwal: [], Jhelum: [], Murree: [], Mirpur: [], Muzaffarabad: [], Gilgit: [], Skardu: []
};
const CITIES = Object.keys(AREAS);
const CATS = ['Clothes','Books and study','Furniture','Electronics','Home and kitchen','Kids and toys','Sports and bikes','Plants','Building leftovers','Sealed food','Pet adoption','Free help','Other'];
const CONDS = ['New','Like new','Good','Used'];
const SLIDES = [
 { kind: 'Quran', ar: 'مَّثَلُ ٱلَّذِينَ يُنفِقُونَ أَمۡوَٰلَهُمۡ فِي سَبِيلِ ٱللَّهِ كَمَثَلِ حَبَّةٍ أَنۢبَتَتۡ سَبۡعَ سَنَابِلَ فِي كُلِّ سُنۢبُلَةٖ مِّاْئَةُ حَبَّةٖۗ وَٱللَّهُ يُضَٰعِفُ لِمَن يَشَآءُۚ وَٱللَّهُ وَٰسِعٌ عَلِيمٌ', mean: 'Those who spend their wealth in the way of Allah are like a seed that grows seven ears, with a hundred grains in each ear. Allah multiplies it for whom He wills. Allah is All-Encompassing, All-Knowing.', ref: 'Surah Al-Baqarah 2:261' },
 { kind: 'Hadith', mean: 'The Prophet Muhammad (peace be upon him) said: "Charity does not decrease wealth."', ref: 'Sahih Muslim 2588' },
 { kind: 'Quran', ar: 'لَن تَنَالُواْ ٱلۡبِرَّ حَتَّىٰ تُنفِقُواْ مِمَّا تُحِبُّونَۚ وَمَا تُنفِقُواْ مِن شَيۡءٖ فَإِنَّ ٱللَّهَ بِهِۦ عَلِيمٞ', mean: 'You will never reach true goodness until you give from what you love. Whatever you give, Allah knows it well.', ref: 'Surah Aal-e-Imran 3:92' },
 { kind: 'Hadith', mean: 'The Prophet Muhammad (peace be upon him) said: "Every act of goodness is charity."', ref: 'Sahih al-Bukhari 6021, Sahih Muslim 1005' },
 { kind: 'Quran', ar: 'إِنَّمَا نُطۡعِمُكُمۡ لِوَجۡهِ ٱللَّهِ لَا نُرِيدُ مِنكُمۡ جَزَآءٗ وَلَا شُكُورًا', mean: 'We give to you only for the sake of Allah. We want no reward from you, and no thanks.', ref: 'Surah Al-Insan 76:9' },
 { kind: 'Hadith', mean: 'The Prophet Muhammad (peace be upon him) said: "None of you truly believes until he loves for his brother what he loves for himself."', ref: 'Sahih al-Bukhari 13, Sahih Muslim 45' },
 { kind: 'Quran', ar: 'يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُواْ لَا تُبۡطِلُواْ صَدَقَٰتِكُم بِٱلۡمَنِّ وَٱلۡأَذَىٰ', mean: 'O you who believe, do not ruin your charity by reminding people of it or by hurting them.', ref: 'Surah Al-Baqarah 2:264 (beginning)' },
 { kind: 'Hadith', mean: 'The Prophet Muhammad (peace be upon him) said: "Give gifts to one another, and you will love one another."', ref: 'Al-Adab al-Mufrad 594' },
 { kind: 'Quran', ar: 'ٱلَّذِينَ يُنفِقُونَ أَمۡوَٰلَهُم بِٱلَّيۡلِ وَٱلنَّهَارِ سِرّٗا وَعَلَانِيَةٗ فَلَهُمۡ أَجۡرُهُمۡ عِندَ رَبِّهِمۡ وَلَا خَوۡفٌ عَلَيۡهِمۡ وَلَا هُمۡ يَحۡزَنُونَ', mean: 'Those who give their wealth by night and by day, in secret and in public, will have their reward with their Lord. They will have no fear, and they will not grieve.', ref: 'Surah Al-Baqarah 2:274' },
 { kind: 'Hadith', mean: 'The Prophet Muhammad (peace be upon him) said: "Your smile in the face of your brother is charity."', ref: 'Jami at-Tirmidhi 1956' }
];

/* ---------- helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const app = $('#app'), dlg = $('#dlg');
const esc = s => String(s ?? '').replace(/[&<>"'`]/g, c => '&#' + c.charCodeAt(0) + ';');
const opts = (a, sel) => a.map(x => `<option${x === sel ? ' selected' : ''}>${esc(x)}</option>`).join('');
const areaList = c => `<datalist id="areas">${(AREAS[c] || []).map(a => `<option value="${esc(a)}">`).join('')}</datalist>`;
const PHOTO_RE = /^[0-9a-f-]{36}\/[0-9]{10,16}-[a-z0-9]{1,8}\.jpg$/;
const photoUrl = p => PHOTO_RE.test(p) ? db.storage.from('photos').getPublicUrl(p).data.publicUrl : '';
const safeImg = u => /^https:\/\/([a-z0-9-]+\.)*(googleusercontent\.com|supabase\.co)\//.test(u || '') ? u : '';
const ago = t => { const s = (Date.now() - new Date(t)) / 1000; if (s < 60) return 'just now'; if (s < 3600) return (s / 60 | 0) + ' min ago'; if (s < 86400) return (s / 3600 | 0) + ' h ago'; const d = s / 86400 | 0; return d === 1 ? 'yesterday' : d + ' days ago'; };
const clock = t => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const initial = n => esc((String(n || '?').trim()[0] || '?').toUpperCase());
const avatarHtml = (name, url) => safeImg(url) ? `<img alt="" src="${esc(safeImg(url))}" referrerpolicy="no-referrer">` : initial(name);
const ART = (small = false) => `<svg class="art" viewBox="0 0 240 200" role="img" aria-label="${small ? 'An open gift box' : 'A gift box with a Free tag'}">
 <ellipse class="shadow" cx="120" cy="182" rx="62" ry="8" fill="#24503F"/>
 <g class="box">
  <path d="M60 92h120v78a8 8 0 0 1-8 8H68a8 8 0 0 1-8-8z" fill="#D9C29A"/>
  <path d="M60 92h120v16H60z" fill="#C9AE80"/>
  <path d="M112 92h16v86h-16z" fill="#E9B949"/>
  <path d="M52 78l68-10 68 10v16H52z" fill="#E6D3AE"/>
  <path d="M112 69l16-1v26h-16z" fill="#E9B949"/>
  <path d="M120 68c-14-18-34-16-32-4 2 9 20 6 32 4zm0 0c14-18 34-16 32-4-2 9-20 6-32 4z" fill="none" stroke="#E9B949" stroke-width="6" stroke-linejoin="round"/>
  <g transform="translate(158 90)"><g class="tagg"><path d="M8 2v14" stroke="#7A6A4A" stroke-width="1.5"/><path d="M0 16h16l4 10-4 22H0z" fill="#24503F"/><circle cx="8" cy="22" r="2" fill="#F7F7F2"/><path d="M4 33h9M4 38h7" stroke="#F7F7F2" stroke-width="2" stroke-linecap="round"/></g></g>
 </g>
 ${small ? '' : `<path class="leaf l1" d="M78 70c-10-4-14-14-10-22 9 2 14 12 10 22z" fill="#8DB39E"/>
 <path class="leaf l2" d="M168 64c8-7 18-6 22 1-6 7-16 8-22-1z" fill="#24503F"/>
 <path class="leaf l3" d="M100 52c-6-8-4-18 3-21 5 7 4 16-3 21z" fill="#B7CFC0"/>
 <path class="heart h1" d="M140 50c-3-6-12-4-11 3 1 5 11 10 11 10s10-5 11-10c1-7-8-9-11-3z" fill="#E9B949"/>
 <path class="heart h2" d="M88 40c-2-4-8-3-7 2 0 3 7 7 7 7s7-4 7-7c1-5-5-6-7-2z" fill="#D9A441"/>`}
</svg>`;
const PEOPLE = () => `<svg class="people" viewBox="0 0 360 230" role="img" aria-label="Two neighbours happily passing a gift box from one to the other">
 <ellipse cx="180" cy="214" rx="150" ry="8" fill="#24503F" opacity=".08"/>
 <g class="p-left">
  <path d="M70 120q22-12 44 0l6 90H64z" fill="#24503F"/>
  <path d="M74 208h14M100 208h14" stroke="#1B2621" stroke-width="7" stroke-linecap="round"/>
  <path d="M108 128q22 6 36 0" stroke="#24503F" stroke-width="13" stroke-linecap="round" fill="none"/>
  <circle cx="146" cy="128" r="6" fill="#C48A5E"/>
  <circle cx="92" cy="92" r="20" fill="#C48A5E"/>
  <path d="M72 88q2-22 22-22t20 20q-8-8-20-7t-22 9z" fill="#2A2420"/>
  <path d="M76 98q2 20 16 22t16-22q-4 8-16 8t-16-8z" fill="#2A2420"/>
  <circle cx="86" cy="91" r="2" fill="#1B2621"/><circle cx="99" cy="91" r="2" fill="#1B2621"/>
  <path class="smile" d="M86 100q6 5 12 0" stroke="#F7F7F2" stroke-width="2" fill="none" stroke-linecap="round"/>
 </g>
 <g class="p-right">
  <path d="M246 120q22-12 44 0l8 90h-60z" fill="#D9C29A"/>
  <path d="M250 208h14M274 208h14" stroke="#7A5A3A" stroke-width="7" stroke-linecap="round"/>
  <path d="M252 128q-22 6-36 0" stroke="#D9C29A" stroke-width="13" stroke-linecap="round" fill="none"/>
  <circle cx="214" cy="128" r="6" fill="#B07850"/>
  <path d="M244 96q24-46 48 0l4 40q-28 10-56 0z" fill="#E9B949"/>
  <circle cx="268" cy="94" r="19" fill="#B07850"/>
  <path d="M248 92q0-26 20-26t20 26q-6-14-20-14t-20 14z" fill="#E9B949"/>
  <circle cx="262" cy="93" r="2" fill="#1B2621"/><circle cx="275" cy="93" r="2" fill="#1B2621"/>
  <path class="smile" d="M262 101q6 5 12 0" stroke="#1B2621" stroke-width="2" fill="none" stroke-linecap="round"/>
 </g>
 <g class="gift"><g transform="translate(140 98)">
  <rect x="0" y="10" width="40" height="30" rx="4" fill="#D9C29A"/><rect x="-3" y="4" width="46" height="9" rx="3" fill="#E6D3AE"/>
  <rect x="17" y="4" width="6" height="36" fill="#E9B949"/>
  <path d="M20 4c-6-8-15-7-14-1 1 4 9 3 14 1zm0 0c6-8 15-7 14-1-1 4-9 3-14 1z" fill="none" stroke="#E9B949" stroke-width="3"/>
 </g></g>
 <path class="hrt hr1" d="M180 70c-3-6-12-4-11 3 1 5 11 10 11 10s10-5 11-10c1-7-8-9-11-3z" fill="#E9B949"/>
 <path class="hrt hr2" d="M162 80c-2-4-8-3-7 2 0 3 7 7 7 7s7-4 7-7c1-5-5-6-7-2z" fill="#D9A441"/>
 <path class="hrt hr3" d="M200 82c-2-4-8-3-7 2 0 3 7 7 7 7s7-4 7-7c1-5-5-6-7-2z" fill="#8DB39E"/>
</svg>`;
const TAG = '<span class="tag">Free <span class="ur" lang="ur">مفت</span></span>';

let user = null, profile = null, chan = null, live = null, slideTimer = null, ready = false;
let city = (() => { try { return localStorage.getItem('freelo-city'); } catch { return null; } })();
if (!AREAS[city]) city = 'Islamabad';
const st = { cat: '', q: '', area: '' };

function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 3200); }
function nice(m = '') {
 if (/rate limit|too many/i.test(m) && /email|sign/i.test(m)) return 'Too many sign-in emails were sent. Please use Google sign-in or try again later.';
 if (/duplicate key.*requests/.test(m)) return 'You already asked for this item.';
 if (/row-level security|permission denied/.test(m)) return 'This action is not allowed. If your account was blocked, contact us.';
 if (/Failed to fetch|NetworkError/i.test(m)) return 'No internet connection. Please try again.';
 if (/JWT|session/i.test(m)) return 'Your sign-in expired. Please sign in again.';
 return m.length > 160 ? 'Something went wrong. Please try again.' : m;
}
async function run(q) { const { data, error } = await q; if (error) { toast(nice(error.message)); throw error; } return data; }
function view(html) {
 if (chan) { db.removeChannel(chan); chan = null; }
 clearInterval(slideTimer);
 app.innerHTML = html; window.scrollTo(0, 0);
 if (!calm()) { app.classList.remove('page-in'); void app.offsetWidth; app.classList.add('page-in'); }
}
function needLogin(why) { if (user) return true; login(why); return false; }
function confirmBox(title, text, okText = 'Yes', danger = false) {
 return new Promise(res => {
  dlg.innerHTML = `<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="actions"><button class="btn ${danger ? 'danger' : ''}" data-v="1">${esc(okText)}</button><button class="btn ghost" data-v="0">Cancel</button></div>`;
  dlg.showModal();
  $$('[data-v]', dlg).forEach(b => b.onclick = () => { dlg.close(); res(b.dataset.v === '1'); });
  dlg.addEventListener('close', () => res(false), { once: true });
 });
}
document.addEventListener('click', e => {
 const a = e.target.closest('[data-act]'); if (!a) return;
 const act = a.dataset.act;
 if (act === 'close') dlg.close();
 if (act === 'login') login();
});
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

/* ---------- motion helpers ---------- */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function celebrate() {
 if (calm()) return;
 const b = document.createElement('div'); b.className = 'burst'; b.setAttribute('aria-hidden', 'true');
 const cols = ['#E9B949', '#24503F', '#8DB39E', '#D9A441', '#336B55'];
 for (let k = 0; k < 18; k++) {
  const i = document.createElement('i'), a = (k / 18) * Math.PI * 2, d = 90 + Math.random() * 90;
  i.style.background = cols[k % cols.length];
  i.style.setProperty('--dx', Math.cos(a) * d + 'px'); i.style.setProperty('--dy', Math.sin(a) * d - 40 + 'px'); i.style.setProperty('--r', (Math.random() * 540 - 270) + 'deg');
  i.style.animationDelay = (Math.random() * .12) + 's'; b.append(i);
 }
 document.body.append(b); setTimeout(() => b.remove(), 1500);
}
const stagger = el => { if (el && !calm()) { el.classList.remove('anim-in'); void el.offsetWidth; el.classList.add('anim-in'); } };

/* ---------- auth ---------- */
const rememberPage = () => { try { const h = location.hash.split('#')[1]; sessionStorage.setItem('freelo-back', h ? '#' + h : ''); } catch {} };
function login(why = 'Sign in to Freelo') {
 dlg.innerHTML = `<h2>${esc(why)}</h2><p class="hint">Freelo is free. Your email and phone number are never shown to anyone.</p>
  ${GOOGLE ? `<button class="btn wide" id="g" type="button"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Continue with Google</button>
  <p class="hint" style="text-align:center;margin:14px 0 6px">or get a sign-in link by email</p>` : ''}
  <form id="ef"><input type="email" required maxlength="120" placeholder="you@gmail.com" autocomplete="email" aria-label="Email"><button class="btn ghost wide" style="margin-top:8px">Send sign-in link</button></form>
  <p class="hint" style="margin-top:12px">By signing in you agree to the <a href="#/rules" data-act="close">rules</a> and <a href="/privacy.html">privacy policy</a>.</p>
  <button class="btn ghost small" data-act="close" type="button">Not now</button>`;
 dlg.showModal();
 $('#g', dlg)?.addEventListener('click', () => { rememberPage(); db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: HOME } }); });
 $('#ef', dlg).onsubmit = async e => {
  e.preventDefault(); const b = $('button', e.target); b.disabled = true; rememberPage();
  const { error } = await db.auth.signInWithOtp({ email: $('input', e.target).value.trim(), options: { emailRedirectTo: HOME } });
  b.disabled = false;
  if (error) return toast(nice(error.message));
  dlg.innerHTML = `<h2>Check your email</h2><p>We sent you a sign-in link. Open it on this phone or computer.</p><button class="btn" data-act="close">OK</button>`;
 };
}
$('#me').onclick = () => user ? (location.hash = '#/profile') : login();
async function loadProfile() {
 if (!user) { profile = null; paintMe(); badges(); return; }
 profile = (await db.from('profiles').select('*').eq('id', user.id).maybeSingle()).data;
 if (profile?.city && AREAS[profile.city]) { try { if (!localStorage.getItem('freelo-city')) { city = profile.city; paintCity(); } } catch {} }
 paintMe(); badges(); listen();
}
function paintMe() {
 const b = $('#me');
 if (!user) { b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>'; b.setAttribute('aria-label', 'Sign in'); return; }
 b.innerHTML = avatarHtml(profile?.name, profile?.avatar); b.setAttribute('aria-label', 'Your profile');
}

/* ---------- badges and live updates ---------- */
let badgeData = { requests: 0, chosen: 0, unread: 0 };
async function badges() {
 if (!user) badgeData = { requests: 0, chosen: 0, unread: 0 };
 else { const { data } = await db.rpc('my_badges'); if (data) badgeData = data; }
 const chats = (badgeData.unread || 0) + (badgeData.chosen || 0), mine = badgeData.requests || 0;
 const prev = badges.last || [0, 0]; badges.last = [chats, mine];
 const ping = (sel, up) => { if (up && !calm()) $$(sel).forEach(el => { el.classList.remove('ping'); void el.offsetWidth; el.classList.add('ping'); }); };
 setTimeout(() => { ping('[data-badge=chats]', chats > prev[0]); ping('[data-badge=mine]', mine > prev[1]); });
 $$('[data-badge=chats]').forEach(el => { el.textContent = chats || ''; el.hidden = el.classList.contains('count') && !chats; });
 $$('[data-badge=mine]').forEach(el => { el.textContent = mine || ''; el.hidden = el.classList.contains('count') && !mine; });
 document.title = (chats + mine ? `(${chats + mine}) ` : '') + 'Freelo: give and get things free in Pakistan';
}
function notify(text) {
 toast(text);
 if (document.hidden && 'Notification' in window && Notification.permission === 'granted') new Notification('Freelo', { body: text, icon: '/icon-192.png' });
}
function listen() {
 if (live) db.removeChannel(live);
 live = db.channel('me-' + user.id)
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'requests' }, p => {
   if (p.new.user_id !== user.id) { notify('Someone asked for one of your items'); badges(); if (route().name === 'mine') mine(); }
  })
  .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'requests' }, p => {
   if (p.new.user_id === user.id && p.new.status === 'accepted' && p.old?.status !== 'accepted') notify('Good news: a giver chose you. Open Chats to plan the pickup.');
   badges(); const r = route().name; if (r === 'mine' || r === 'chats') go();
  })
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, p => {
   if (p.new.sender === user.id) return;
   const r = route();
   if (r.name === 'chat' && +r.id === p.new.request_id) return;
   notify('New message'); badges(); if (r.name === 'chats') chats();
  })
  .subscribe();
}
setInterval(() => { if (user && !document.hidden) badges(); }, 45000);

/* ---------- city ---------- */
function paintCity() { $('#cityName').textContent = city; }
function setCity(c) { if (!AREAS[c]) return; city = c; try { localStorage.setItem('freelo-city', c); } catch {} st.area = ''; paintCity(); if (route().name === 'browse') browse(); }
$('#cityBtn').onclick = () => {
 dlg.innerHTML = `<h2>Choose your city</h2><p class="hint">You will see free items from this city.</p><div class="citylist">${CITIES.map(c => `<button type="button" data-c="${esc(c)}" aria-pressed="${c === city}">${esc(c)}</button>`).join('')}</div><button class="btn ghost small" data-act="close" type="button">Close</button>`;
 dlg.showModal();
 $$('[data-c]', dlg).forEach(b => b.onclick = () => { dlg.close(); setCity(b.dataset.c); });
};

/* ---------- slider ---------- */
function sliderHtml() {
 return `<section class="slider" aria-roledescription="carousel" aria-label="Words about giving" id="slider">
  <div class="slides" id="slides">${SLIDES.map((s, n) => `<div class="slide" role="group" aria-roledescription="slide" aria-label="${n + 1} of ${SLIDES.length}"${n ? ' aria-hidden="true"' : ''}>
   <div class="kind">${s.kind === 'Quran' ? 'From the Holy Quran' : 'From the Hadith'}</div>
   ${s.ar ? `<div class="ar" lang="ar">${s.ar}</div>` : ''}<p class="mean">${esc(s.mean)}</p><div class="ref">${esc(s.ref)}</div></div>`).join('')}</div>
  <div class="ctl"><div class="dots">${SLIDES.map((_, n) => `<button type="button" data-go="${n}" aria-label="Show ${n + 1}"${n ? '' : ' aria-current="true"'}></button>`).join('')}</div>
   <button class="arrow" type="button" data-step="-1" aria-label="Previous">&#8249;</button><button class="arrow" type="button" data-step="1" aria-label="Next">&#8250;</button></div></section>`;
}
function startSlider() {
 const box = $('#slider'); if (!box) return;
 let i = Math.floor(Date.now() / 864e5) % SLIDES.length, paused = false;
 const show = n => {
  i = (n + SLIDES.length) % SLIDES.length;
  $('#slides').style.transform = `translateX(-${i * 100}%)`;
  const cur = $$('.slide', box)[i]; if (cur) $('#slides').style.height = cur.offsetHeight + 'px';
  $$('.slide', box).forEach((s, k) => s.setAttribute('aria-hidden', k !== i));
  $$('[data-go]', box).forEach((d, k) => d.toggleAttribute('aria-current', k === i));
 };
 show(i); addEventListener('resize', () => show(i), { passive: true }); document.fonts?.ready.then(() => show(i));
 $$('[data-go]', box).forEach(d => d.onclick = () => show(+d.dataset.go));
 $$('[data-step]', box).forEach(d => d.onclick = () => show(i + +d.dataset.step));
 box.onmouseenter = box.onfocusin = () => paused = true;
 box.onmouseleave = box.onfocusout = () => paused = false;
 let x0 = null;
 box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; paused = true; }, { passive: true });
 box.addEventListener('touchend', e => { if (x0 !== null) { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1)); } x0 = null; paused = false; });
 if (!matchMedia('(prefers-reduced-motion: reduce)').matches) slideTimer = setInterval(() => { if (!paused && !document.hidden) show(i + 1); }, 8000);
}

/* ---------- browse ---------- */
function browse() {
 view(`<section class="welcome">
  <div class="w-art">${PEOPLE()}</div>
  <div class="w-text">
   <h1>Give what you don't use. Take what you need.</h1>
   <p class="lead">Neighbours in ${esc(city)} giving away things for free. No money, no selling, just kindness.</p>
   <div class="actions"><a class="btn" href="#/give">Give an item</a><a class="btn ghost" href="#how">How it works</a></div>
   <div class="counts" id="counts"></div>
  </div></section>
 <form class="search" id="sf" role="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="q" type="search" maxlength="60" placeholder="Search free items in ${esc(city)}" value="${esc(st.q)}" aria-label="Search items"><button class="btn small">Search</button></form>
 <div class="chips" role="group" aria-label="Category">${['', ...CATS].map(c => `<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="${st.cat === c}">${c || 'Everything'}</button>`).join('')}</div>
 <div class="list-head"><h2>Free near you</h2><div class="filters"${AREAS[city].length ? '' : ' hidden'}><select id="ar" aria-label="Area"><option value="">All of ${esc(city)}</option>${opts(AREAS[city], st.area)}</select></div></div>
 <div class="grid" id="list">${'<div class="skel"></div>'.repeat(6)}</div>
 <section class="words"><h2>Words about giving</h2>${sliderHtml()}</section>
 <section class="how" id="how"><h2>How Freelo works</h2><div class="steps">
  <div class="step"><b>1</b><div><strong>Post a photo</strong><span>Takes a minute, completely free</span></div></div>
  <div class="step"><b>2</b><div><strong>Neighbours ask</strong><span>You choose who gets it</span></div></div>
  <div class="step"><b>3</b><div><strong>Chat and meet</strong><span>Agree a public place and hand it over</span></div></div></div></section>`);
 startSlider();
 $('a[href="#how"]').onclick = e => { e.preventDefault(); $('#how').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); };
 db.rpc('stats').then(({ data }) => { const c = $('#counts'); if (data && c) { c.innerHTML = `<span><b data-n="${+data.available}">0</b>waiting</span><span><b data-n="${+data.given}">0</b>given away</span><span><b data-n="${+data.people}">0</b>neighbours</span>`; $$('[data-n]', c).forEach(b => { const n = +b.dataset.n; if (calm() || n < 2) { b.textContent = n; return; } const t0 = performance.now(); const step = t => { const k = Math.min(1, (t - t0) / 900); b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }); } });
 $('#sf').onsubmit = e => { e.preventDefault(); st.q = $('#q').value.trim().slice(0, 60); load(); };
 $('#ar').onchange = e => { st.area = e.target.value; load(); };
 $$('[data-cat]').forEach(b => b.onclick = () => { st.cat = b.dataset.cat; $$('[data-cat]').forEach(x => x.setAttribute('aria-pressed', x === b)); load(); });
 load();
}
async function load() {
 let q = db.from('items').select('id,title,category,area,city,photos,condition,created_at,status').eq('status', 'available').eq('city', city).gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false }).limit(60);
 if (st.cat) q = q.eq('category', st.cat);
 if (st.area) q = q.eq('area', st.area);
 const term = st.q.replace(/[^\p{L}\p{N} -]/gu, ' ').trim();
 if (term) q = q.or(`title.ilike.*${term}*,description.ilike.*${term}*`);
 let rows; try { rows = await run(q); } catch { rows = []; }
 const el = $('#list'); if (!el) return;
 stagger(el);
 el.innerHTML = rows.map(cardHtml).join('') || `<div class="empty" style="grid-column:1/-1">${ART(true)}<h3>Nothing here yet</h3><p>${term || st.cat || st.area ? 'Try another search or area.' : 'Be the first in ' + esc(city) + ' to give something away.'}</p><a class="btn" href="#/give">Give an item</a></div>`;
}
function cardHtml(i) {
 const src = photoUrl(i.photos?.[0]);
 return `<a class="card" href="#/item/${+i.id}"><div class="ph">${src ? `<img loading="lazy" alt="" src="${esc(src)}">` : `<span class="noimg">${initial(i.title)}</span>`}${TAG}${i.status !== 'available' ? `<span class="state">${esc(i.status)}</span>` : ''}</div>
  <div class="body"><h3>${esc(i.title)}</h3><div class="meta">${esc(i.area)}, ${ago(i.created_at)}<span class="cond">${esc(i.condition)}</span></div></div></a>`;
}

/* ---------- item ---------- */
const REQ_TEXT = {
 pending: ['wait', 'Your request was sent. The giver will choose someone soon.'],
 accepted: ['', 'The giver chose you. Open the chat and agree on a public pickup place.'],
 declined: ['no', 'The giver chose someone else this time. Keep looking, new items come every day.'],
 closed: ['no', 'This item was given to someone else.']
};
async function item(id) {
 view('<div class="detail"><div class="skel"></div></div>');
 const i = (await db.from('items').select('*').eq('id', id).maybeSingle()).data;
 if (!i) return view(`<div class="empty"><h3>This item is not available</h3><p>It was given away, removed, or the link is wrong.</p><a class="btn" href="#/">Browse other items</a></div>`);
 const mine = user && i.owner === user.id;
 const myReq = user && !mine ? (await db.from('requests').select('id,status').eq('item_id', id).eq('user_id', user.id).maybeSingle()).data : null;
 const pics = (i.photos || []).map(photoUrl).filter(Boolean);
 let action = '', status = '';
 if (mine) { action = `<a class="btn" href="#/mine">See requests for this item</a>`; status = `<div class="status">This is your item. ${i.status === 'available' ? 'People can ask for it now.' : 'Status: ' + esc(i.status) + '.'}</div>`; }
 else if (myReq) {
  const [cls, text] = REQ_TEXT[myReq.status] || REQ_TEXT.pending;
  status = `<div class="status ${cls}">${text}</div>`;
  if (myReq.status === 'accepted') action = `<a class="btn" href="#/chat/${+myReq.id}">Open chat with the giver</a>`;
  if (myReq.status === 'pending') action = `<button class="btn ghost" id="cancel" type="button">Cancel my request</button>`;
 }
 else if (i.status === 'available') action = `<button class="btn" id="ask" type="button">Ask for this item</button>`;
 else status = `<div class="status no">This item is already reserved for someone.</div>`;
 const share = `https://wa.me/?text=${encodeURIComponent(i.title + ' is free on Freelo (' + i.area + ', ' + i.city + '): ' + HOME + '#/item/' + i.id)}`;
 view(`<div class="detail">
  <div><div class="gallery">${pics.length ? `<img class="main" id="big" alt="${esc(i.title)}" src="${esc(pics[0])}">` : `<div class="main" style="display:grid;place-items:center;font:800 5rem var(--head);color:var(--green-2);opacity:.35">${initial(i.title)}</div>`}${TAG}</div>
   ${pics.length > 1 ? `<div class="thumbs">${pics.map((p, n) => `<button type="button" data-p="${esc(p)}" aria-pressed="${n === 0}" aria-label="Photo ${n + 1}"><img alt="" src="${esc(p)}"></button>`).join('')}</div>` : ''}</div>
  <div>
   <h1 style="font-size:clamp(1.7rem,4vw,2.4rem)">${esc(i.title)}</h1>
   <p class="hint">Posted ${ago(i.created_at)} in ${esc(i.area)}, ${esc(i.city)}</p>
   ${i.description ? `<p style="white-space:pre-line">${esc(i.description)}</p>` : ''}
   <dl class="facts"><dt>Category</dt><dd>${esc(i.category)}</dd><dt>Condition</dt><dd>${esc(i.condition)}</dd><dt>Pickup area</dt><dd>${esc(i.area)}, ${esc(i.city)}</dd></dl>
   ${status}
   <div class="actions">${action}<a class="btn ghost wa-l" target="_blank" rel="noopener noreferrer" href="${esc(share)}">Share on WhatsApp</a></div>
   <div class="warn"><h3>This is charity. Please be careful.</h3><ul>
    <li>Items are given as they are. Freelo and the giver give no guarantee, so check the item before you take it.</li>
    <li>Electronics, gas or electric appliances, baby items and food: check safety yourself before using.</li>
    <li>Meet in a public place in daylight, bring someone with you, and don't share your home address early.</li>
    <li>Never pay money or share bank details, even for "delivery". Report anyone who asks.</li></ul></div>
   ${mine ? '' : `<p style="margin-top:14px"><button class="btn ghost small" id="rep" type="button">Report this post</button></p>`}
  </div></div>`);
 $$('.thumbs button').forEach(b => b.onclick = () => { $('#big').src = b.dataset.p; $$('.thumbs button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
 $('#ask')?.addEventListener('click', () => {
  if (!needLogin('Sign in to ask for this item')) return;
  dlg.innerHTML = `<h2>Ask for ${esc(i.title)}</h2><p class="hint">The giver sees your first name and this note. You don't need to explain why you need it.</p>
   <form id="rf"><textarea id="note" rows="3" maxlength="300" placeholder="Optional: when you can pick it up, for example 'I can come to ${esc(i.area)} after 5 pm'"></textarea>
   <label class="check"><input type="checkbox" required> I understand this item is given as it is, I will check it myself, and I will meet in a public place.</label>
   <div class="actions" style="margin-top:12px"><button class="btn">Send request</button><button type="button" class="btn ghost" data-act="close">Cancel</button></div></form>`;
  dlg.showModal();
  $('#rf').onsubmit = async e => { e.preventDefault(); const b = $('button', e.target); b.disabled = true; try { await run(db.from('requests').insert({ item_id: i.id, note: $('#note').value.trim() || null })); dlg.close(); toast('Request sent. We will tell you when the giver chooses.'); celebrate(); item(id); } catch { b.disabled = false; } };
 });
 $('#cancel')?.addEventListener('click', async () => { if (await confirmBox('Cancel your request?', 'The giver will no longer see your request.', 'Cancel request', true)) { await run(db.from('requests').delete().eq('id', myReq.id)); toast('Request cancelled'); item(id); } });
 $('#rep')?.addEventListener('click', () => {
  if (!needLogin('Sign in to report a post')) return;
  dlg.innerHTML = `<h2>Report this post</h2><form id="pf"><div class="seg" id="why">${['Asking for money', 'Banned item', 'Scam or fake', 'Offensive', 'Other'].map(r => `<button type="button" aria-pressed="false">${r}</button>`).join('')}</div>
   <textarea id="more" rows="2" maxlength="200" placeholder="Anything else (optional)" style="margin-top:10px"></textarea>
   <div class="actions" style="margin-top:12px"><button class="btn">Send report</button><button type="button" class="btn ghost" data-act="close">Cancel</button></div></form>`;
  dlg.showModal(); let why = '';
  $$('#why button', dlg).forEach(b => b.onclick = () => { why = b.textContent; $$('#why button', dlg).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#pf').onsubmit = async e => { e.preventDefault(); if (!why) return toast('Pick a reason'); await run(db.from('reports').insert({ item_id: i.id, reason: (why + '. ' + $('#more').value.trim()).slice(0, 300) })); dlg.close(); toast('Report sent. Thank you for keeping Freelo safe.'); };
 });
}

/* ---------- give ---------- */
async function squash(file) {
 if (!/^image\//.test(file.type)) throw new Error('Please choose a photo');
 if (file.size > 25e6) throw new Error('This photo is too large');
 const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
 const k = Math.min(1, 1100 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
 c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
 c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
 for (const q of [.8, .68, .55, .42]) { const b = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); if (b && b.size < 380000) return b; }
 throw new Error('Photo is too big, try another one');
}
function give() {
 if (!needLogin('Sign in to give an item')) return view(`<div class="empty"><h3>Sign in to give an item</h3><p>It takes less than a minute.</p><button class="btn" data-act="login" type="button">Sign in</button></div>`);
 const f = { photos: [], cond: 'Good', city: AREAS[profile?.city] ? profile.city : city };
 view(`<form class="form" id="gf">
  <h1 style="font-size:2.1rem">Give something away</h1>
  <p class="hint">Clear photos and an honest description get your item picked up faster.</p>
  <label>Photos (up to 4)</label><div class="photos" id="ph"></div><input type="file" id="file" accept="image/*" multiple class="sr">
  <label for="t">What are you giving?</label><input id="t" required minlength="3" maxlength="80" placeholder="For example: wooden study table">
  <label for="d">Details</label><textarea id="d" rows="4" maxlength="800" placeholder="Size, condition, any defect, when it can be picked up. Do not write your home address or phone number."></textarea>
  <div class="row"><div><label for="c">Category</label><select id="c">${opts(CATS)}</select></div>
   <div><label>Condition</label><div class="seg" id="cond">${CONDS.map(x => `<button type="button" aria-pressed="${x === f.cond}">${x}</button>`).join('')}</div></div></div>
  <div class="row"><div><label for="ci">City</label><select id="ci">${opts(CITIES, f.city)}</select></div><div><label for="a">Area or sector</label><input id="a" list="areas" required minlength="2" maxlength="60" placeholder="Pick or type your area"><span id="dl"></span></div></div>
  <p class="banned">Not allowed: medicines, drugs, tobacco, alcohol, weapons, fireworks, ID cards, SIMs, bank cards, stolen or fake items, wild animals. Posts asking for money are removed.</p>
  <div class="warn"><h3>Before you give</h3><ul><li>Be honest about any defect. Clean the item if you can.</li><li>Don't write your home address or phone number. Agree on a public pickup place in the chat.</li><li>Give with respect. Don't ask people why they need it, and don't take photos of them.</li></ul></div>
  <label class="check"><input type="checkbox" required> This item is mine, it is legal and safe, and I am giving it free with no conditions.</label>
  <button class="btn wide" id="go" style="margin-top:12px">Post item for free</button></form>`);
 const area = () => { $('#dl').innerHTML = areaList($('#ci').value); $('#a').value = ''; };
 $('#ci').onchange = area; area();
 $$('#cond button').forEach(b => b.onclick = () => { f.cond = b.textContent; $$('#cond button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
 const paint = () => {
  $('#ph').innerHTML = f.photos.map((p, n) => `<div class="slot"><img alt="Photo ${n + 1}" src="${p.url}"><button type="button" class="x" data-n="${n}" aria-label="Remove photo">&times;</button></div>`).join('')
   + (f.photos.length < 4 ? `<button type="button" class="slot" id="add">+ Add photo</button>` : '');
  $('#add')?.addEventListener('click', () => $('#file').click());
  $$('.slot .x').forEach(b => b.onclick = () => { URL.revokeObjectURL(f.photos[+b.dataset.n].url); f.photos.splice(+b.dataset.n, 1); paint(); });
 };
 paint();
 $('#file').onchange = async e => {
  for (const file of [...e.target.files].slice(0, 4 - f.photos.length)) {
   try { const blob = await squash(file); f.photos.push({ blob, url: URL.createObjectURL(blob) }); } catch (err) { toast(err.message); }
  }
  e.target.value = ''; paint();
 };
 $('#gf').onsubmit = async e => {
  e.preventDefault(); const go = $('#go'); go.disabled = true; go.textContent = 'Posting...';
  try {
   const paths = [];
   for (const p of f.photos) {
    const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 7).replace(/[^a-z0-9]/g, 'x') || 'p'}.jpg`;
    await run(db.storage.from('photos').upload(path, p.blob, { contentType: 'image/jpeg' })); paths.push(path);
   }
   const row = await run(db.from('items').insert({ title: $('#t').value.trim(), description: $('#d').value.trim() || null, category: $('#c').value, condition: f.cond, city: $('#ci').value, area: $('#a').value.trim(), photos: paths }).select('id').single());
   toast('Posted. Neighbours can see it now.'); celebrate(); location.hash = '#/item/' + row.id;
  } catch { go.disabled = false; go.textContent = 'Post item for free'; }
 };
}

/* ---------- my stuff ---------- */
let tab = 'giving';
async function mine() {
 if (!needLogin('Sign in to see your items')) return view(`<div class="empty"><h3>Your items and requests live here</h3><button class="btn" data-act="login" type="button">Sign in</button></div>`);
 view(`<h1 style="font-size:2rem;margin-top:22px">My stuff</h1><div class="section-tabs" role="group" aria-label="Show"><button type="button" data-t="giving" aria-pressed="${tab === 'giving'}">I'm giving</button><button type="button" data-t="getting" aria-pressed="${tab === 'getting'}">I asked for</button></div><div id="ml"><div class="skel" style="aspect-ratio:4/1"></div></div>`);
 $$('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; mine(); });
 const el = $('#ml'); stagger(el);
 if (tab === 'giving') {
  const items = await run(db.from('items').select('*, requests(id,note,status,user_id,created_at,profiles(name,avatar))').eq('owner', user.id).order('created_at', { ascending: false }));
  el.innerHTML = items.map(i => {
   const expired = new Date(i.expires_at) < new Date() && i.status === 'available';
   const rq = (i.requests || []).filter(r => r.status === 'pending' || r.status === 'accepted').sort((a, b) => (b.status === 'accepted') - (a.status === 'accepted') || new Date(a.created_at) - new Date(b.created_at));
   const src = photoUrl(i.photos?.[0]);
   const pill = i.status === 'given' ? '<span class="pill done">Given</span>' : i.status === 'reserved' ? '<span class="pill wait">Reserved</span>' : expired ? '<span class="pill no">Expired</span>' : '<span class="pill">Available</span>';
   return `<div class="line">${src ? `<img alt="" src="${esc(src)}">` : '<div class="ni"></div>'}
    <div class="grow"><a href="#/item/${+i.id}"><b>${esc(i.title)}</b></a><br>${pill} <span class="hint">${i.status === 'available' ? `${rq.length} ${rq.length === 1 ? 'person asked' : 'people asked'}` : ''}</span>
     ${rq.map(r => `<div class="req"><b>${esc(r.profiles?.name || 'Someone')}</b> <span class="hint">asked ${ago(r.created_at)}</span>${r.note ? `<br><span>${esc(r.note)}</span>` : ''}
      <div class="acts">${r.status === 'accepted' ? `<a class="btn small" href="#/chat/${+r.id}">Open chat</a><button type="button" class="btn small ghost" data-cancel="${+r.id}">Cancel handover</button>` : i.status === 'available' ? `<button type="button" class="btn small" data-acc="${+r.id}" data-name="${esc(r.profiles?.name || 'them')}">Give to ${esc(r.profiles?.name || 'them')}</button><button type="button" class="btn small ghost" data-dec="${+r.id}">Not this time</button>` : ''}</div></div>`).join('')}
     <div class="acts">${i.status === 'reserved' ? `<button type="button" class="btn small" data-given="${+i.id}">Mark as given</button>` : ''}${expired ? `<button type="button" class="btn small" data-renew="${+i.id}">Show again for 30 days</button>` : ''}${i.status !== 'given' ? `<button type="button" class="btn small danger" data-rm="${+i.id}">Delete</button>` : ''}</div>
    </div></div>`;
  }).join('') || `<div class="empty">${ART(true)}<h3>You haven't given anything yet</h3><p>That old bicycle could make someone's day.</p><a class="btn" href="#/give">Give an item</a></div>`;
 } else {
  const reqs = await run(db.from('requests').select('*, items(id,title,photos,status,area,city)').eq('user_id', user.id).order('created_at', { ascending: false }));
  el.innerHTML = reqs.map(r => {
   const src = photoUrl(r.items?.photos?.[0]);
   const pill = { pending: '<span class="pill wait">Waiting for the giver</span>', accepted: '<span class="pill">The giver chose you</span>', declined: '<span class="pill no">Given to someone else</span>', closed: '<span class="pill no">Given to someone else</span>' }[r.status];
   return `<div class="line">${src ? `<img alt="" src="${esc(src)}">` : '<div class="ni"></div>'}
   <div class="grow"><a href="#/item/${+r.item_id}"><b>${esc(r.items?.title || 'Item')}</b></a> <span class="hint">${esc(r.items?.area || '')}</span><br>${pill}
    <div class="acts">${r.status === 'accepted' ? `<a class="btn small" href="#/chat/${+r.id}">Open chat</a>` : ''}${r.status === 'pending' ? `<button type="button" class="btn small ghost" data-cancel="${+r.id}">Cancel request</button>` : ''}</div></div></div>`;
  }).join('') || `<div class="empty">${ART(true)}<h3>You haven't asked for anything yet</h3><a class="btn" href="#/">Browse free items</a></div>`;
 }
 const again = () => { mine(); badges(); };
 $$('[data-acc]', el).forEach(b => b.onclick = async () => { if (!await confirmBox(`Give this to ${b.dataset.name}?`, 'They will be told, and a chat will open so you can agree on a public pickup place.', 'Yes, give it')) return; try { await run(db.rpc('accept_request', { r: +b.dataset.acc })); toast('Done. Now agree on a pickup in the chat.'); celebrate(); location.hash = '#/chat/' + b.dataset.acc; } catch { again(); } });
 $$('[data-dec]', el).forEach(b => b.onclick = async () => { if (!await confirmBox('Not this time?', 'They will see that the item went to someone else. No reason is shown.', 'Yes')) return; await run(db.rpc('decline_request', { r: +b.dataset.dec })); again(); });
 $$('[data-cancel]', el).forEach(b => b.onclick = async () => { if (!await confirmBox('Are you sure?', 'This cancels the request and closes the chat.', 'Yes, cancel', true)) return; await run(db.from('requests').delete().eq('id', +b.dataset.cancel)); again(); });
 $$('[data-given]', el).forEach(b => b.onclick = async () => { if (!await confirmBox('Mark as given?', 'Only do this after the item was picked up.', 'Yes, it was picked up')) return; await run(db.from('items').update({ status: 'given' }).eq('id', +b.dataset.given)); toast('Marked as given. Every act of goodness is charity.'); celebrate(); again(); });
 $$('[data-renew]', el).forEach(b => b.onclick = async () => { await run(db.from('items').update({ expires_at: new Date(Date.now() + 29.9 * 864e5).toISOString() }).eq('id', +b.dataset.renew)); toast('Your item is showing again'); again(); });
 $$('[data-rm]', el).forEach(b => b.onclick = async () => { if (!await confirmBox('Delete this item?', 'This can not be undone. Anyone who asked for it will see it is gone.', 'Delete', true)) return; await run(db.from('items').delete().eq('id', +b.dataset.rm)); again(); });
}

/* ---------- chats ---------- */
async function chats() {
 if (!needLogin('Sign in to see your chats')) return view(`<div class="empty"><h3>Your chats live here</h3><p>When a giver chooses you, or you choose someone, a chat opens here.</p><button class="btn" data-act="login" type="button">Sign in</button></div>`);
 const first = !$('#chatlist');
 if (first) view(`<h1 style="font-size:2rem;margin-top:22px">Chats</h1><p class="hint">A chat opens when a giver chooses someone for an item. Use it to agree on a public pickup place and time.</p><div id="chatlist"><div class="skel" style="aspect-ratio:4/1"></div></div>`);
 let rows; try { rows = await run(db.rpc('my_chats')); } catch { rows = []; }
 const el = $('#chatlist'); if (!el) return; if (first) stagger(el);
 el.innerHTML = rows.map(c => {
  const src = photoUrl(c.item_photo);
  return `<a class="line chatrow" href="#/chat/${+c.request_id}">${src ? `<img alt="" src="${esc(src)}">` : '<div class="ni"></div>'}
   <div class="grow"><b>${esc(c.other_name)}</b> <span class="hint">${c.i_am_giver ? 'you are giving' : 'you are receiving'} ${esc(c.item_title)}</span>
    <div class="last ${c.unread ? 'new' : ''}">${c.last_body ? (c.last_mine ? 'You: ' : '') + esc(c.last_body) : (c.i_am_giver ? 'Say salam and suggest a public place.' : 'The giver chose you. Say salam!')}</div></div>
   <div style="text-align:right"><div class="hint" style="font-size:.78rem">${c.last_at ? ago(c.last_at) : ''}</div>${c.unread ? `<span class="unread">${+c.unread}</span>` : ''}${c.item_status === 'given' ? '<span class="pill done">Given</span>' : ''}</div></a>`;
 }).join('') || `<div class="empty">${ART(true)}<h3>No chats yet</h3><p>Ask for an item you need, or give something away. When someone is chosen, the chat appears here.</p><a class="btn" href="#/">Browse free items</a></div>`;
}
async function chat(id) {
 if (!needLogin('Sign in to open your chats')) return;
 const r = (await db.from('requests').select('*, items(id,title,owner,photos,status,area,city)').eq('id', id).maybeSingle()).data;
 if (!r || r.status !== 'accepted') return view(`<div class="empty"><h3>This chat is closed</h3><p>The handover was cancelled or the item was given to someone else.</p><a class="btn" href="#/chats">Back to chats</a></div>`);
 const giver = r.items.owner === user.id;
 const other = (await db.from('profiles').select('name,avatar').eq('id', giver ? r.user_id : r.items.owner).maybeSingle()).data || { name: 'Neighbour' };
 view(`<div class="chat"><header><a href="#/chats" class="btn ghost small" aria-label="Back to chats">&#8249;</a>
   <span class="avatar">${avatarHtml(other.name, other.avatar)}</span>
   <div class="who"><b>${esc(other.name)}</b><a href="#/item/${+r.items.id}">${giver ? 'You are giving' : 'You are receiving'}: ${esc(r.items.title)}</a></div>
   <button type="button" class="btn ghost small" id="menu" aria-label="Chat options">&#8942;</button></header>
  <div class="chatnote">${r.items.status === 'given' ? 'This item was marked as given. Thank you for sharing!' : 'Meet in a public place in daylight. Never send money or bank details. Check the item before you take it.'}</div>
  <div class="msgs" id="msgs" aria-live="polite"></div>
  <div class="quick" id="quick">${(giver ? ['Assalam o Alaikum!', `Can you come to ${r.items.area}?`, 'What time suits you?', 'I am here now'] : ['Assalam o Alaikum!', 'When can I pick it up?', 'Where should we meet?', 'JazakAllah, I am on my way']).map(t => `<button type="button">${esc(t)}</button>`).join('')}</div>
  <form class="composer" id="cf"><input id="m" maxlength="500" placeholder="Write a message" aria-label="Message" autocomplete="off"><button class="btn">Send</button></form></div>`);
 const box = $('#msgs');
 let last = '';
 let loaded = false;
 const add = m => {
  if (box.querySelector(`[data-id="${+m.id}"]`)) return;
  $('.hint', box)?.remove();
  const day = new Date(m.created_at).toDateString();
  if (day !== last) { last = day; box.insertAdjacentHTML('beforeend', `<div class="hint" style="text-align:center;font-size:.78rem">${esc(day === new Date().toDateString() ? 'Today' : new Date(m.created_at).toLocaleDateString())}</div>`); }
  box.insertAdjacentHTML('beforeend', `<div class="bubble ${m.sender === user.id ? 'me' : ''}${loaded ? ' new' : ''}" data-id="${+m.id}">${esc(m.body)}<time>${clock(m.created_at)}</time></div>`);
  box.scrollTop = box.scrollHeight;
 };
 const rows = await run(db.from('messages').select('*').eq('request_id', id).order('id'));
 if (!rows.length) box.innerHTML = `<p class="hint" style="text-align:center;margin:auto">${giver ? 'You chose ' + esc(other.name) + '. Say salam and suggest a public pickup place.' : esc(other.name) + ' chose you. Say salam and agree on a public place and time.'}</p>`;
 rows.forEach(add); loaded = true;
 db.rpc('mark_seen', { r: id }).then(badges);
 chan = db.channel('c' + id).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `request_id=eq.${+id}` }, p => { add(p.new); db.rpc('mark_seen', { r: id }); }).subscribe();
 const send = async body => { body = body.trim().slice(0, 500); if (!body) return; const m = await run(db.from('messages').insert({ request_id: id, body }).select().single()); add(m); };
 $('#cf').onsubmit = async e => { e.preventDefault(); const v = $('#m').value; $('#m').value = ''; try { await send(v); } catch { $('#m').value = v; } };
 $$('#quick button').forEach(b => b.onclick = () => { $('#m').value = b.textContent; $('#m').focus(); });
 $('#menu').onclick = () => {
  dlg.innerHTML = `<h2>Chat options</h2><div style="display:grid;gap:8px">
   ${giver && r.items.status === 'reserved' ? '<button type="button" class="btn" id="o-given">Mark as given (picked up)</button>' : ''}
   <a class="btn ghost" href="#/item/${+r.items.id}" data-act="close">View the item</a>
   ${r.items.status !== 'given' ? `<button type="button" class="btn danger" id="o-cancel">${giver ? 'Cancel handover' : 'I no longer need it'}</button>` : ''}
   <button type="button" class="btn ghost" id="o-report">Report this person</button>
   <button type="button" class="btn ghost" data-act="close">Close</button></div>`;
  dlg.showModal();
  $('#o-given')?.addEventListener('click', async () => { dlg.close(); await run(db.from('items').update({ status: 'given' }).eq('id', r.items.id)); toast('Marked as given. Every act of goodness is charity.'); celebrate(); chat(id); });
  $('#o-cancel')?.addEventListener('click', async () => { dlg.close(); if (!await confirmBox('Cancel this handover?', giver ? 'The item will be available for others again.' : 'The giver will be able to choose someone else.', 'Yes, cancel', true)) return; await run(db.from('requests').delete().eq('id', id)); toast('Cancelled'); location.hash = '#/chats'; });
  $('#o-report')?.addEventListener('click', async () => { dlg.close(); await run(db.from('reports').insert({ item_id: r.items.id, reason: `Chat report about ${giver ? 'the receiver' : 'the giver'} on request ${+id}` })); toast('Report sent. Our team will check it.'); });
 };
}

/* ---------- profile ---------- */
async function prof() {
 if (!needLogin()) return view(`<div class="empty"><h3>Sign in to see your profile</h3><button class="btn" data-act="login" type="button">Sign in</button></div>`);
 const p = profile || {};
 view(`<form class="form" id="pf"><h1 style="font-size:2.1rem">Your profile</h1>
  <p class="hint">Signed in as ${esc(user.email || '')}. Only people you share an item with can see your first name. Your email is never shown.</p>
  <label for="n">First name</label><input id="n" maxlength="30" required value="${esc(p.name)}">
  <label for="pc">Your city</label><select id="pc">${opts(CITIES, AREAS[p.city] ? p.city : city)}</select>
  <div class="actions" style="margin-top:18px"><button class="btn">Save profile</button>
  ${'Notification' in window && Notification.permission === 'default' ? '<button type="button" class="btn ghost" id="nt">Turn on alerts</button>' : ''}
  <button type="button" class="btn ghost" id="out">Sign out</button></div>
  ${p.is_admin ? '<p style="margin-top:18px"><a class="btn ghost" href="#/admin">Open admin</a></p>' : ''}
  <div class="warn" style="margin-top:28px"><h3>Delete my account</h3><p style="margin:0 0 10px">This removes your profile, items, photos, requests and chats for ever.</p><button type="button" class="btn danger small" id="del">Delete my account</button></div>
  <p style="margin-top:20px"><a href="#/rules">Rules and safety</a> &middot; <a href="/privacy.html">Privacy policy</a></p></form>`);
 $('#pf').onsubmit = async e => { e.preventDefault(); const name = $('#n').value.trim().slice(0, 30); if (!name) return; await run(db.from('profiles').update({ name, city: $('#pc').value }).eq('id', user.id)); setCity($('#pc').value); await loadProfile(); toast('Profile saved'); };
 $('#out').onclick = async () => { await db.auth.signOut(); toast('Signed out'); location.hash = '#/'; };
 $('#nt')?.addEventListener('click', async () => { const r = await Notification.requestPermission(); toast(r === 'granted' ? 'Alerts are on while Freelo is open' : 'Alerts stay off'); });
 $('#del').onclick = async () => {
  if (!await confirmBox('Delete your account?', 'Everything you posted and all your chats will be removed. This can not be undone.', 'Delete for ever', true)) return;
  try {
   const { data: files } = await db.storage.from('photos').list(user.id, { limit: 300 });
   if (files?.length) await db.storage.from('photos').remove(files.map(f => `${user.id}/${f.name}`));
   await run(db.rpc('delete_me'));
   await db.auth.signOut(); toast('Your account was deleted'); location.hash = '#/';
  } catch {}
 };
}

/* ---------- admin ---------- */
async function admin() {
 if (!profile?.is_admin) return view('<div class="empty"><h3>Admins only</h3></div>');
 const reps = await run(db.from('reports').select('*, items(id,title,owner,photos)').eq('resolved', false).order('created_at', { ascending: false }));
 view(`<h1 style="font-size:2rem;margin-top:20px">Reports</h1>` + (reps.map(r => { const src = photoUrl(r.items?.photos?.[0]); return `<div class="line">${src ? `<img alt="" src="${esc(src)}">` : '<div class="ni"></div>'}
  <div class="grow">${r.items ? `<a href="#/item/${+r.items.id}"><b>${esc(r.items.title)}</b></a>` : '<b>Deleted item</b>'}<br>${esc(r.reason)} <span class="hint">${ago(r.created_at)}</span>
  <div class="acts">${r.items ? `<button type="button" class="btn small danger" data-rm="${+r.items.id}">Delete post</button><button type="button" class="btn small danger" data-block="${esc(r.items.owner)}">Block owner</button>` : ''}<button type="button" class="btn small ghost" data-ok="${+r.id}">Mark resolved</button></div></div></div>`; }).join('') || '<div class="empty"><h3>No open reports</h3></div>'));
 $$('[data-rm]').forEach(b => b.onclick = async () => { if (await confirmBox('Delete this post?', 'It will be removed for everyone.', 'Delete', true)) { await run(db.from('items').delete().eq('id', +b.dataset.rm)); admin(); } });
 $$('[data-block]').forEach(b => b.onclick = async () => { if (await confirmBox('Block this user?', 'Their posts will be hidden and they can not post, ask or chat.', 'Block', true)) { await run(db.from('profiles').update({ blocked: true }).eq('id', b.dataset.block)); toast('User blocked'); } });
 $$('[data-ok]').forEach(b => b.onclick = async () => { await run(db.from('reports').update({ resolved: true }).eq('id', +b.dataset.ok)); admin(); });
}

/* ---------- static pages ---------- */
function why() {
 view(`<article class="prose"><h1 style="font-size:2.1rem">Why we give</h1>
 <p>Freelo is built on a simple idea from our faith and our culture: what you don't use can change someone's day. These words from the Holy Quran and the Hadith remind us why giving matters, and how to give with respect.</p>
 ${SLIDES.map(s => `<aside class="ayah"><div class="hint" style="font-weight:700">${s.kind === 'Quran' ? 'From the Holy Quran' : 'From the Hadith'}</div>${s.ar ? `<div class="ar" lang="ar">${s.ar}</div>` : ''}<p style="margin:0">${esc(s.mean)}</p><div class="ref">${esc(s.ref)}</div></aside>`).join('')}
 <p class="hint">English meanings are simple explanations, not word-for-word translations. Please check with a scholar for detailed understanding.</p>
 <p><a class="btn" href="#/give">Give an item</a></p></article>`);
}
function rules() {
 view(`<article class="prose"><h1 style="font-size:2.1rem">Rules and safety</h1>
 <h2>How Freelo works</h2><ul><li>Everything on Freelo is free. Posts asking for money are removed.</li><li>People ask for an item. The giver chooses one person, and a chat opens between them.</li><li>Nobody has to explain why they need something.</li><li>Each person can receive up to 5 items a month, so things reach more people.</li><li>Posts disappear after 30 days unless the giver shows them again.</li></ul>
 <h2>Not allowed</h2><p>Medicines, drugs, tobacco, alcohol, weapons and fireworks, ID cards, SIMs and bank cards, stolen, fake or pirated items, wild animals, and anything illegal in Pakistan.</p>
 <h2>For givers</h2><ul><li>Be honest about defects. Never give anything unsafe.</li><li>Don't share your home address in the post. Agree on a public place in the chat.</li><li>Give with respect. Don't photograph people or post about them. The Quran teaches us not to ruin charity by reminding people of it or hurting them (Al-Baqarah 2:264).</li></ul>
 <h2>For receivers</h2><ul><li>Items are given as they are, with no guarantee from Freelo or the giver. Check every item yourself, especially electronics, appliances, baby items and food.</li><li>Only ask for what you really need, and come on time.</li><li>Cancel your request if you no longer need it, so someone else can get it.</li></ul>
 <h2>Staying safe</h2><ul><li>Meet in a public place in daylight and bring someone with you.</li><li>Never send money, even for "delivery". Report anyone who asks.</li><li>Use the Report button on any post or chat that feels wrong.</li></ul>
 <p>Read our <a href="/privacy.html">privacy policy</a>.</p>
 <p><a class="btn" href="#/">Start browsing</a></p></article>`);
}

/* ---------- router ---------- */
function route() { const h = (location.hash.split('#')[1] || '').split('?')[0]; const [, name = '', id = ''] = h.split('/'); return { name: name || 'browse', id: id.replace(/\D/g, '') }; }
function go() {
 const { name, id } = route();
 $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === name));
 document.body.classList.toggle('in-chat', name === 'chat');
 if (dlg.open) dlg.close();
 const pages = { browse, item: () => item(+id), give, mine, chats, chat: () => chat(+id), profile: prof, admin, rules, why };
 (pages[name] || browse)();
 app.focus({ preventScroll: true });
}
addEventListener('hashchange', go);
async function afterAuth() {
 await loadProfile();
 let back = ''; try { back = sessionStorage.getItem('freelo-back') || ''; if (user) sessionStorage.removeItem('freelo-back'); } catch {}
 if (user && back && back !== location.hash) { location.hash = back; return; }
 go();
}
paintCity(); paintMe();
db.auth.getSession().then(async ({ data }) => {
 user = data.session?.user || null; ready = true;
 if (location.search) history.replaceState(null, '', location.pathname + location.hash);
 await afterAuth();
});
db.auth.onAuthStateChange((ev, s) => {
 if (!ready || ev === 'INITIAL_SESSION') return;
 const was = user?.id; user = s?.user || null;
 if (user && dlg.open) dlg.close();
 if (was !== user?.id) { if (live && !user) { db.removeChannel(live); live = null; } setTimeout(afterAuth); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && user) badges(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
