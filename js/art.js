// Drawings. The moving ones must never sit near the Quran and Hadith slider.
'use strict';
const ART = () =>
  tone(`<svg class="art" viewBox="0 0 240 200" aria-hidden="true">
 <ellipse cx="120" cy="184" rx="62" ry="8" fill="#24503F" opacity=".1"/>
 <g class="box">
  <path d="M60 92h120v78a8 8 0 0 1-8 8H68a8 8 0 0 1-8-8z" fill="#D9C29A"/><path d="M60 92h120v16H60z" fill="#C9AE80"/>
  <path d="M112 92h16v86h-16z" fill="#E9B949"/><path d="M52 78l68-10 68 10v16H52z" fill="#E6D3AE"/><path d="M112 69l16-1v26h-16z" fill="#E9B949"/>
  <path d="M120 68c-14-18-34-16-32-4 2 9 20 6 32 4zm0 0c14-18 34-16 32-4-2 9-20 6-32 4z" fill="none" stroke="#E9B949" stroke-width="6" stroke-linejoin="round"/>
 </g></svg>`);
// two sets of clothes, so people see somebody who looks like home
const KURTA_PAIR = `<g class="p-left">
  <path d="M70 120q22-12 44 0l6 90H64z" fill="#24503F"/><path d="M74 208h14M100 208h14" stroke="#1B2621" stroke-width="7" stroke-linecap="round"/>
  <path d="M108 128q22 6 36 0" stroke="#24503F" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="146" cy="128" r="6" fill="#C48A5E"/>
  <circle cx="92" cy="92" r="20" fill="#C48A5E"/><path d="M72 88q2-22 22-22t20 20q-8-8-20-7t-22 9z" fill="#2A2420"/>
  <path d="M76 98q2 20 16 22t16-22q-4 8-16 8t-16-8z" fill="#2A2420"/>
  <circle cx="86" cy="91" r="2" fill="#1B2621"/><circle cx="99" cy="91" r="2" fill="#1B2621"/>
  <path d="M86 100q6 5 12 0" stroke="#F7F7F2" stroke-width="2" fill="none" stroke-linecap="round"/>
 </g>
 <g class="p-right">
  <path d="M246 120q22-12 44 0l8 90h-60z" fill="#D9C29A"/><path d="M250 208h14M274 208h14" stroke="#7A5A3A" stroke-width="7" stroke-linecap="round"/>
  <path d="M252 128q-22 6-36 0" stroke="#D9C29A" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="214" cy="128" r="6" fill="#B07850"/>
  <path d="M244 96q24-46 48 0l4 40q-28 10-56 0z" fill="#E9B949"/><circle cx="268" cy="94" r="19" fill="#B07850"/>
  <path d="M248 92q0-26 20-26t20 26q-6-14-20-14t-20 14z" fill="#E9B949"/>
  <circle cx="262" cy="93" r="2" fill="#1B2621"/><circle cx="275" cy="93" r="2" fill="#1B2621"/>
  <path d="M262 101q6 5 12 0" stroke="#1B2621" stroke-width="2" fill="none" stroke-linecap="round"/>
 </g>`;
const SHIRT_PAIR = `<g class="p-left">
  <path d="M70 160h44l3 48h-18l-7-34-7 34H67z" fill="#5B6670"/><path d="M70 208h16M98 208h16" stroke="#1B2621" stroke-width="7" stroke-linecap="round"/>
  <path d="M68 120q24-13 48 0l1 46H67z" fill="#24503F"/>
  <path d="M108 128q22 6 36 0" stroke="#24503F" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="146" cy="128" r="6" fill="#C48A5E"/>
  <circle cx="92" cy="92" r="20" fill="#C48A5E"/><path d="M72 88q2-22 22-22t20 20q-8-8-20-7t-22 9z" fill="#2A2420"/>
  <circle cx="86" cy="91" r="2" fill="#1B2621"/><circle cx="99" cy="91" r="2" fill="#1B2621"/>
  <path d="M86 100q6 5 12 0" stroke="#1B2621" stroke-width="2" fill="none" stroke-linecap="round"/>
 </g>
 <g class="p-right">
  <path d="M284 74q20 2 15 26-2 9-8 12 2-14-9-22z" fill="#6B4630"/>
  <path d="M247 160h42l2 48h-16l-7-34-7 34h-16z" fill="#4A5560"/><path d="M248 208h14M276 208h14" stroke="#7A5A3A" stroke-width="7" stroke-linecap="round"/>
  <path d="M245 120q23-13 46 0l2 46h-50z" fill="#E9B949"/>
  <path d="M252 128q-22 6-36 0" stroke="#E9B949" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="214" cy="128" r="6" fill="#D9A07A"/>
  <circle cx="268" cy="94" r="19" fill="#D9A07A"/><path d="M248 93q-1-27 21-27t19 27q-4-14-17-15-15 1-23 15z" fill="#6B4630"/>
  <circle cx="262" cy="93" r="2" fill="#1B2621"/><circle cx="275" cy="93" r="2" fill="#1B2621"/>
  <path d="M262 101q6 5 12 0" stroke="#1B2621" stroke-width="2" fill="none" stroke-linecap="round"/>
 </g>`;
const PEOPLE = () =>
  tone(`<svg class="people" viewBox="0 0 360 230" aria-hidden="true">
 <ellipse cx="180" cy="214" rx="150" ry="8" fill="#24503F" opacity=".08"/>
${FAITH_LANDS.includes(land) ? KURTA_PAIR : SHIRT_PAIR}
 <g class="gift"><g transform="translate(140 98)">
  <rect x="0" y="10" width="40" height="30" rx="4" fill="#D9C29A"/><rect x="-3" y="4" width="46" height="9" rx="3" fill="#E6D3AE"/>
  <rect x="17" y="4" width="6" height="36" fill="#E9B949"/>
  <path d="M20 4c-6-8-15-7-14-1 1 4 9 3 14 1zm0 0c6-8 15-7 14-1-1 4-9 3-14 1z" fill="none" stroke="#E9B949" stroke-width="3"/>
 </g></g>
 <path class="hrt" d="M180 70c-3-6-12-4-11 3 1 5 11 10 11 10s10-5 11-10c1-7-8-9-11-3z" fill="#E9B949"/>
 <path class="hrt hr2" d="M162 80c-2-4-8-3-7 2 0 3 7 7 7 7s7-4 7-7c1-5-5-6-7-2z" fill="#D9A441"/>
 <path class="hrt hr3" d="M200 82c-2-4-8-3-7 2 0 3 7 7 7 7s7-4 7-7c1-5-5-6-7-2z" fill="#8DB39E"/>
</svg>`);
const CHAT_SCENE = () =>
  tone(`<svg class="scene" viewBox="0 0 320 230" aria-hidden="true">
 <ellipse cx="160" cy="216" rx="110" ry="7" fill="#24503F" opacity=".08"/>
 <rect x="95" y="14" width="130" height="196" rx="22" fill="#24503F"/><rect x="103" y="30" width="114" height="164" rx="12" fill="#F6F7F3"/>
 <g class="bub"><rect x="111" y="44" width="78" height="26" rx="12" fill="#fff"/><path d="M121 57h50" stroke="#C9D3CC" stroke-width="5" stroke-linecap="round"/></g>
 <g class="bub b2"><rect x="133" y="80" width="76" height="26" rx="12" fill="#336B55"/><path d="M143 93h50" stroke="#B7CFC0" stroke-width="5" stroke-linecap="round"/></g>
 <g class="bub b3"><rect x="111" y="116" width="90" height="40" rx="12" fill="#fff"/><path d="M122 130c0-6 9-6 9 0 0 5-4.5 9-4.5 9s-4.5-4-4.5-9z" fill="#E9B949"/><path d="M138 130h52M138 142h34" stroke="#C9D3CC" stroke-width="5" stroke-linecap="round"/></g>
 <circle cx="252" cy="70" r="22" fill="#E9B949" opacity=".25"/><circle cx="68" cy="150" r="16" fill="#8DB39E" opacity=".3"/>
</svg>`);
const SAFE_SCENE = () =>
  tone(`<svg class="scene" viewBox="0 0 320 230" aria-hidden="true">
 <ellipse cx="160" cy="216" rx="110" ry="7" fill="#24503F" opacity=".08"/>
 <circle cx="160" cy="112" r="88" fill="#EAF2EC"/>
 <g class="shield"><path d="M160 40l62 22v46c0 40-27 64-62 74-35-10-62-34-62-74V62z" fill="#24503F"/>
 <path d="M134 110l18 18 36-38" stroke="#E9B949" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
 <path d="M252 60c-3-6-12-4-11 3 1 5 11 10 11 10s10-5 11-10c1-7-8-9-11-3z" fill="#E9B949"/>
 <path d="M66 74c-2-4-8-3-7 2 0 3 7 7 7 7s7-4 7-7c1-5-5-6-7-2z" fill="#8DB39E"/>
</svg>`);
