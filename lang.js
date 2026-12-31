'use strict';
// a shared link like /need/12 opens the same page as #/need/12
{
  const m = /^\/(need|item)\/(\d+)\/?$/.exec(location.pathname);
  if (m) history.replaceState(null, '', '/' + location.search + '#/' + m[1] + '/' + m[2]);
}
/* language switch: English is the default, Urdu files are fetched only when somebody chooses Urdu */
// first visit: ask which country this is while the scripts are still loading
try {
  if (!localStorage.getItem('freelo-land') && !localStorage.getItem('freelo-land-guess'))
    window.freeloWhere = fetch('/api/where')
      .then(r => (r.ok ? r.json() : {}))
      .catch(() => ({}));
} catch {}
(() => {
  const V = '?v=32',
    root = document.documentElement;
  const get = () => {
    try {
      return localStorage.getItem('freelo-lang');
    } catch {
      return null;
    }
  };
  const set = v => {
    try {
      localStorage.setItem('freelo-lang', v);
    } catch {}
  };
  const asked = /[?&]lang=(ur|en)\b/.exec(location.search);
  if (asked) set(asked[1]);
  let lang = (asked ? asked[1] : get()) === 'ur' ? 'ur' : 'en',
    files = null;
  const mark = () => {
    root.lang = lang;
    root.dir = lang === 'ur' ? 'rtl' : 'ltr';
  };
  const show = () => root.classList.remove('lang-wait');
  function load() {
    return (files =
      files ||
      Promise.all([
        new Promise((ok, no) => {
          const l = document.createElement('link');
          l.rel = 'stylesheet';
          l.href = '/ur.css' + V;
          l.onload = ok;
          l.onerror = no;
          document.head.append(l);
        }),
        new Promise((ok, no) => {
          const s = document.createElement('script');
          s.src = '/ur.js' + V;
          s.onload = ok;
          s.onerror = no;
          document.head.append(s);
        }),
      ]).catch(e => {
        files = null;
        throw e;
      }));
  }
  const ready = () =>
    document.readyState === 'loading'
      ? new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true }))
      : Promise.resolve();
  async function apply() {
    if (lang === 'en') {
      mark();
      window.freeloUrdu?.stop();
      return show();
    }
    try {
      await load();
      await ready();
      if (lang !== 'ur') return;
      mark();
      window.freeloUrdu.start();
    } catch {
      lang = 'en';
      mark();
      alert('اردو نہیں کھل سکی۔ انٹرنیٹ دیکھ کر دوبارہ کوشش کریں۔');
    }
    show();
  }
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-lang]')) return;
    lang = lang === 'ur' ? 'en' : 'ur';
    set(lang);
    apply();
  });
  if (lang === 'ur') {
    mark();
    root.classList.add('lang-wait');
    setTimeout(show, 3500);
    apply();
  }
})();
