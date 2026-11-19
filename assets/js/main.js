/* OK Shoots — main.js
   Needs gsap, ScrollTrigger and Lenis (loaded before this file). */

import { initHeroGL } from './hero-gl.js';

/* ============================================================
   YOUR DETAILS. Change these, nothing else needs touching.
   ============================================================ */
const SITE = {
  email: 'hello@example.com',   // shown on the contact form and used for "Send by email"
  whatsapp: '',                 // digits only with country code, e.g. 27821234567. Leave empty to hide.
  instagram: '',                // handle without the @
  youtube: '',                  // full channel URL
  tiktok: '',                   // full profile URL
  timeZone: 'Africa/Johannesburg',
};

const CATEGORY = {
  automotive: 'Automotive',
  weddings: 'Weddings and events',
  commercial: 'Brand and commercial',
  photography: 'Photography',
};

/* ============================================================ */

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const html = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

gsap.registerPlugin(ScrollTrigger);

const brand = new URLSearchParams(location.search).get('brand') === 'bridging' ? 'bridging' : 'ok';
html.dataset.brand = brand;
if (brand === 'bridging') document.title = 'Bridging Media | Automotive videographer and photographer in Pretoria';

/* ---------- smooth scroll ---------- */
let lenis = null;
function initScroll() {
  if (reduce || typeof Lenis === 'undefined') return;
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const goTo = (target, opts = {}) => {
  if (lenis) lenis.scrollTo(target, { duration: 1.5, easing: (t) => 1 - Math.pow(1 - t, 4), ...opts });
  else if (typeof target === 'number') window.scrollTo(0, target);
  else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
};
const lockScroll = (on) => {
  if (lenis) on ? lenis.stop() : lenis.start();
  else html.style.overflow = on ? 'hidden' : '';
};

/* ---------- hero: wordmark that responds to the cursor ---------- */
const WM_MIN = 70, WM_MAX = 125;

function initWordmark(hero) {
  const h1 = $('.wordmark', hero);
  const text = (brand === 'bridging' && h1.dataset.textBridging) || h1.dataset.text;
  h1.textContent = '';
  const letters = [];
  [...text].forEach((ch) => {
    const el = document.createElement('span');
    if (ch === ' ') { el.className = 'wm-space'; h1.append(el); return; }
    el.className = 'wm-ch';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<i>${ch}</i>`;
    h1.append(el);
    letters.push(el.firstChild);
  });

  const n = letters.length;
  const cur = new Array(n).fill(104);
  let centers = [];
  let W = 1;

  const setW = (i, v) => letters[i].style.setProperty('--w', v.toFixed(1));

  const fit = () => {
    h1.style.fontSize = '100px';
    letters.forEach((_, i) => setW(i, WM_MAX));
    const parent = h1.parentElement;
    W = parent.clientWidth;
    const total = [...h1.children].reduce((a, c) => a + c.getBoundingClientRect().width, 0);
    h1.style.fontSize = (100 * W / total * 0.997).toFixed(2) + 'px';
    letters.forEach((_, i) => setW(i, 104));
    centers = letters.map((l) => { const r = l.getBoundingClientRect(); return r.left + r.width / 2; });
    letters.forEach((_, i) => setW(i, cur[i]));
  };

  let mx = -1e5;
  if (finePointer) {
    hero.addEventListener('pointermove', (e) => { mx = e.clientX; }, { passive: true });
    hero.addEventListener('pointerleave', () => { mx = -1e5; });
  }

  let visible = true;
  ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom top', onToggle: (s) => { visible = s.isActive; } });

  const tick = (time) => {
    if (!visible) return;
    const t = time;
    for (let i = 0; i < n; i++) {
      const base = 106 + 11 * Math.sin(t * 0.9 + i * 0.7);
      let target = base;
      if (mx > -1e4) {
        const d = Math.abs(mx - (centers[i] || 0)) / (W * 0.17);
        const k = Math.max(0, 1 - d);
        target = base + (k * k * (3 - 2 * k)) * (WM_MAX - base);
      }
      cur[i] += (target - cur[i]) * 0.1;
      setW(i, Math.min(WM_MAX, Math.max(WM_MIN, cur[i])));
    }
  };

  document.fonts.ready.then(() => {
    fit();
    if (!reduce) gsap.ticker.add(tick);
  });
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(fit, 150); });

  return letters;
}

/* ---------- hero: log to graded divider ---------- */
function initGrade(hero) {
  const log = $('.grade', hero);
  const handle = $('.grade__handle', hero);
  const REST = 0.06;
  let x = 1;

  const set = (v) => {
    x = Math.min(0.985, Math.max(0.015, v));
    log.style.clipPath = `inset(0 ${((1 - x) * 100).toFixed(2)}% 0 0)`;
    handle.style.left = (x * 100).toFixed(2) + '%';
    handle.setAttribute('aria-valuenow', Math.round(x * 100));
    handle.classList.toggle('is-left', x < 0.1);
  };
  set(1);

  let dragging = false;
  const pos = (e) => set(e.clientX / hero.clientWidth);
  handle.addEventListener('pointerdown', (e) => { dragging = true; handle.setPointerCapture(e.pointerId); gsap.killTweensOf(state); pos(e); });
  handle.addEventListener('pointermove', (e) => { if (dragging) pos(e); });
  const end = () => { dragging = false; };
  handle.addEventListener('pointerup', end);
  handle.addEventListener('pointercancel', end);
  handle.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 0.15 : 0.04;
    if (e.key === 'ArrowLeft') { set(x - step); e.preventDefault(); }
    if (e.key === 'ArrowRight') { set(x + step); e.preventDefault(); }
  });

  const state = { x: 1 };
  return {
    sweep() {
      if (reduce) { set(REST); return; }
      state.x = 1;
      gsap.to(state, { x: REST, duration: 2.6, ease: 'power3.inOut', delay: 0.45, onUpdate: () => set(state.x) });
    },
  };
}

/* ---------- hero: media (generated light, or your own reel) ---------- */
function initHeroMedia(hero) {
  const media = $('.hero__media', hero);
  const src = hero.dataset.video;
  if (src) {
    const v = document.createElement('video');
    v.className = 'hero__video';
    v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true;
    v.setAttribute('aria-hidden', 'true');
    if (hero.dataset.poster) v.poster = hero.dataset.poster;
    v.src = src;
    v.addEventListener('canplay', () => v.classList.add('is-on'), { once: true });
    media.append(v);
    $('.hero__gl', hero)?.remove();
    new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause())).observe(hero);
  } else {
    initHeroGL($('.hero__gl', hero), { reduce });
  }
}

/* ---------- hero: timecode ---------- */
function initTimecode() {
  const el = $('.tc');
  if (!el || reduce) return;
  const start = performance.now();
  let last = -1;
  const pad = (v) => String(v).padStart(2, '0');
  gsap.ticker.add(() => {
    const f = Math.floor((performance.now() - start) / (1000 / 24));
    if (f === last) return;
    last = f;
    const s = Math.floor(f / 24);
    el.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f % 24)}`;
  });
}

/* ---------- hero intro (the one orchestrated moment) ---------- */
function introHero(letters, grade) {
  const rest = ['.hero__lede', '.hero__actions', '.tc'];
  const handle = $('.grade__handle');
  if (reduce) { html.classList.add('is-ready'); grade.sweep(); return; }
  gsap.set(letters, { yPercent: 115 });
  gsap.set(rest, { opacity: 0, y: 18 });
  gsap.set(handle, { opacity: 0 });
  html.classList.add('is-ready');
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .to(handle, { opacity: 1, duration: 0.6 }, 0.2)
    .to(letters, { yPercent: 0, duration: 1.5, stagger: 0.055 }, 0.5)
    .to(rest, { opacity: 1, y: 0, duration: 1.1, stagger: 0.09 }, 1.1);
  grade.sweep();
}

/* ---------- statement: words light up as you scroll ---------- */
function initStatement() {
  const p = $('.statement__text');
  if (!p) return;
  const words = p.textContent.trim().split(/\s+/);
  p.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' ');
  if (reduce) return;
  gsap.fromTo($$('.w', p), { opacity: 0.16 }, {
    opacity: 1, ease: 'none', stagger: 0.12,
    scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 52%', scrub: true },
  });
}

/* ---------- placeholder art ---------- */
function fillPlaceholder(ph, label) {
  if (!ph || ph.dataset.ready) return;
  ph.dataset.ready = '1';
  for (let i = 0; i < 4; i++) {
    const s = document.createElement('i');
    s.style.top = (12 + Math.random() * 76).toFixed(1) + '%';
    s.style.animationDuration = (3.5 + Math.random() * 5).toFixed(1) + 's';
    s.style.animationDelay = (-Math.random() * 8).toFixed(1) + 's';
    s.style.width = (30 + Math.random() * 40).toFixed(0) + '%';
    ph.append(s);
  }
  if (label) {
    const tag = document.createElement('span');
    tag.className = 'ph-tag';
    tag.textContent = label;
    ph.append(tag);
  }
}

/* ---------- work cards ---------- */
function initWork() {
  const cards = $$('.card');

  cards.forEach((card) => {
    const d = card.dataset;
    const zoom = $('.card__zoom', card);
    const ph = $('.ph', zoom);

    if (d.poster) {
      const img = new Image();
      img.src = d.poster; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      zoom.prepend(img);
      ph?.remove();
    } else {
      fillPlaceholder(ph, 'Placeholder. Add your footage.');
      card.classList.add('is-ph');
    }

    if (d.preview) {
      const v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
      v.setAttribute('aria-hidden', 'true');
      zoom.append(v);
      const start = () => { if (!v.src) v.src = d.preview; v.play().then(() => v.classList.add('is-on')).catch(() => {}); };
      const stop = () => { v.pause(); v.classList.remove('is-on'); };
      if (finePointer) {
        card.addEventListener('pointerenter', start);
        card.addEventListener('pointerleave', stop);
        card.addEventListener('focus', start);
        card.addEventListener('blur', stop);
      } else {
        new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.6 }).observe(card);
      }
    }

    if (reduce) return;
    const media = $('.card__media', card);
    gsap.fromTo(media, { clipPath: 'inset(0 100% 0 0)' }, {
      clipPath: 'inset(0 0% 0 0)', duration: 1.2, ease: 'expo.out', clearProps: 'clipPath',
      scrollTrigger: { trigger: card, start: 'top 92%', once: true },
    });
    gsap.fromTo($('.card__inner', card), { yPercent: -4 }, {
      yPercent: 4, ease: 'none',
      scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // filters
  const btns = $$('.filters button');
  btns.forEach((b) => b.addEventListener('click', () => {
    if (b.getAttribute('aria-pressed') === 'true') return;
    btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const cat = b.dataset.filter;
    const apply = () => {
      cards.forEach((c) => { c.hidden = cat !== 'all' && c.dataset.cat !== cat; });
      const shown = cards.filter((c) => !c.hidden);
      ScrollTrigger.refresh();
      if (!reduce) gsap.fromTo(shown, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out', clearProps: 'opacity,transform' });
    };
    if (reduce) apply();
    else gsap.to(cards.filter((c) => !c.hidden), { opacity: 0, y: 12, duration: 0.25, ease: 'power2.in', onComplete: apply });
  }));
}

/* ---------- stills: horizontal scroll ---------- */
function initStills() {
  const stills = $$('.still');
  stills.forEach((s, i) => {
    s.dataset.slug = 'still-' + (i + 1);
    const ph = $('.ph', s);
    const img = s.dataset.poster || s.dataset.full;
    if (img) {
      const el = new Image();
      el.src = img; el.alt = s.dataset.title || ''; el.loading = 'lazy'; el.decoding = 'async';
      s.prepend(el);
      ph?.remove();
    } else {
      fillPlaceholder(ph, 'Placeholder');
    }
  });

  const section = $('.stills');
  const track = $('.stills__track');
  if (!section || !track) return;

  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
    html.classList.add('js-pin');
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 24);
    gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true },
    });
    return () => html.classList.remove('js-pin');
  });
}

/* ---------- project viewer ---------- */
function initViewer() {
  const viewer = $('.viewer');
  const mediaBox = $('.viewer__media', viewer);
  const titleEl = $('.viewer__title', viewer);
  const descEl = $('.viewer__desc', viewer);
  const metaEl = $('.viewer__meta', viewer);
  const countEl = $('.viewer__count', viewer);
  const closeBtn = $('.viewer__close', viewer);
  const navBtns = $$('.viewer__nav button', viewer);

  let current = null;   // { el, list }
  let opener = null;
  let pushed = false;
  let isOpen = false;

  const listFor = (el) => {
    if (el.classList.contains('still')) return $$('.still');
    if (el.classList.contains('card')) return $$('.card:not([hidden])');
    return [el];
  };
  const bySlug = (slug) => $(`[data-slug="${CSS.escape(slug)}"]`);
  const slugOf = (el) => el.dataset.slug || '';

  const info = (el) => {
    const d = el.dataset;
    return {
      title: d.title || $('.card__title', el)?.textContent || 'Project',
      cat: CATEGORY[d.cat] || '',
      year: d.year || '', client: d.client || '', role: d.role || '', desc: d.desc || '',
      yt: /^[\w-]{6,20}$/.test(d.yt || '') ? d.yt : '',
      vimeo: /^\d{5,}$/.test(d.vimeo || '') ? d.vimeo : '',
      src: d.src || '', poster: d.poster || '', full: d.full || '',
      photo: d.type === 'photo',
    };
  };

  function buildMedia(d, autoplay, el) {
    mediaBox.replaceChildren();
    mediaBox.style.setProperty('--ar', '16 / 9');
    mediaBox.style.setProperty('--ar-n', '1.7778');

    if (d.photo && (d.full || d.poster)) {
      const img = new Image();
      img.alt = d.title; img.decoding = 'async';
      img.addEventListener('load', () => {
        const r = img.naturalWidth / img.naturalHeight;
        mediaBox.style.setProperty('--ar', `${img.naturalWidth} / ${img.naturalHeight}`);
        mediaBox.style.setProperty('--ar-n', r.toFixed(4));
      });
      img.src = d.full || d.poster;
      mediaBox.append(img);
      return;
    }

    if (d.src) {
      const v = document.createElement('video');
      v.controls = true; v.playsInline = true; v.preload = 'metadata'; v.autoplay = autoplay;
      if (d.poster) v.poster = d.poster;
      v.src = d.src;
      mediaBox.append(v);
      return;
    }

    if (d.yt || d.vimeo) {
      const url = d.yt
        ? `https://www.youtube-nocookie.com/embed/${d.yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1`
        : `https://player.vimeo.com/video/${d.vimeo}?autoplay=1&dnt=1`;
      const load = () => {
        const f = document.createElement('iframe');
        f.src = url; f.title = d.title; f.allow = 'autoplay; fullscreen; picture-in-picture';
        mediaBox.replaceChildren(f);
      };
      if (autoplay) { load(); return; }
      const wrap = document.createElement('div');
      wrap.className = 'player';
      const poster = d.poster || (d.yt ? `https://i.ytimg.com/vi/${d.yt}/maxresdefault.jpg` : '');
      if (poster) wrap.style.backgroundImage = `url("${poster}")`;
      const btn = document.createElement('button');
      btn.className = 'player__play'; btn.type = 'button'; btn.setAttribute('aria-label', 'Play ' + d.title);
      btn.innerHTML = '<span>Play</span>';
      btn.addEventListener('click', load);
      wrap.append(btn);
      mediaBox.append(wrap);
      return;
    }

    // nothing set yet: show placeholder art with instructions
    const box = document.createElement('div');
    box.className = 'viewer__ph';
    const ph = document.createElement('div');
    ph.className = 'ph';
    ph.style.cssText = el.getAttribute('style') || '';
    fillPlaceholder(ph, d.photo ? 'No image set for this still yet. Add data-full to it in index.html.' : 'No video set for this project yet. Add data-yt, data-vimeo or data-src to it in index.html.');
    box.append(ph);
    mediaBox.append(box);
  }

  function fill(el, autoplay) {
    const d = info(el);
    titleEl.textContent = d.title;
    descEl.textContent = d.desc;
    descEl.hidden = !d.desc;
    const rows = [['Type', d.cat], ['Year', d.year], ['Client', d.client], ['Role', d.role]].filter((r) => r[1]);
    metaEl.replaceChildren(...rows.map(([k, v]) => {
      const row = document.createElement('div');
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      row.append(dt, dd);
      return row;
    }));
    const list = current.list;
    const i = list.indexOf(el);
    countEl.textContent = list.length > 1 ? `${i + 1} of ${list.length}` : '';
    navBtns.forEach((b) => { b.hidden = list.length < 2; });
    buildMedia(d, autoplay, el);
  }

  function originRect(el) {
    const src = $('.card__media', el) || el;
    return src.getBoundingClientRect();
  }

  function open(el, { push = true, gesture = true } = {}) {
    if (isOpen) return;
    opener = el;
    current = { el, list: listFor(el) };
    isOpen = true;
    viewer.hidden = false;
    viewer.scrollTop = 0;
    fill(el, gesture);
    lockScroll(true);

    if (push) { try { history.pushState({ v: 1 }, '', '#/' + slugOf(el)); pushed = true; } catch (e) { /* sandboxed frames may refuse; the viewer still works */ } }

    if (!reduce) {
      const f = mediaBox.getBoundingClientRect();
      const o = originRect(el);
      const from = `inset(${o.top - f.top}px ${f.right - o.right}px ${f.bottom - o.bottom}px ${o.left - f.left}px)`;
      gsap.fromTo(viewer, { backgroundColor: 'rgba(30,32,36,0)' }, { backgroundColor: 'rgba(30,32,36,1)', duration: 0.45, ease: 'power2.out' });
      gsap.fromTo(mediaBox, { clipPath: from }, { clipPath: 'inset(0px 0px 0px 0px)', duration: 1, ease: 'expo.inOut', clearProps: 'clipPath' });
      gsap.from('.viewer__bar, .viewer__info > *', { opacity: 0, y: 24, duration: 0.8, stagger: 0.08, delay: 0.45, ease: 'power3.out', clearProps: 'all' });
    }
    closeBtn.focus({ preventScroll: true });
  }

  function finishClose() {
    viewer.hidden = true;
    mediaBox.replaceChildren();
    isOpen = false;
    lockScroll(false);
    gsap.set(viewer, { clearProps: 'backgroundColor' });
    opener?.focus?.({ preventScroll: true });
  }

  function closeInternal() {
    if (!isOpen) return;
    pushed = false;
    if (reduce) { finishClose(); return; }
    const el = current.el;
    const o = originRect(el);
    const onScreen = o.bottom > 0 && o.top < innerHeight && o.width > 0;
    if (onScreen) {
      const f = mediaBox.getBoundingClientRect();
      const to = `inset(${o.top - f.top}px ${f.right - o.right}px ${f.bottom - o.bottom}px ${o.left - f.left}px)`;
      gsap.to('.viewer__bar, .viewer__info > *', { opacity: 0, duration: 0.25 });
      gsap.to(mediaBox, { clipPath: to, duration: 0.8, ease: 'expo.inOut' });
      gsap.to(viewer, { backgroundColor: 'rgba(30,32,36,0)', duration: 0.5, delay: 0.35, onComplete: () => { gsap.set([mediaBox, '.viewer__bar', '.viewer__info > *'], { clearProps: 'all' }); finishClose(); } });
    } else {
      gsap.to(viewer, { opacity: 0, duration: 0.35, onComplete: () => { gsap.set(viewer, { clearProps: 'opacity' }); finishClose(); } });
    }
  }

  function requestClose() {
    if (!isOpen) return;
    if (history.state && history.state.v === 1) history.back();
    else { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} closeInternal(); }
  }

  function step(dir) {
    const { list, el } = current;
    const next = list[(list.indexOf(el) + dir + list.length) % list.length];
    if (!next || next === el) return;
    current.el = next; opener = next;
    try { history.replaceState({ v: 1 }, '', '#/' + slugOf(next)); } catch (e) {}
    const swap = () => { fill(next, true); gsap.to([mediaBox, '.viewer__info > *'], { opacity: 1, duration: 0.5 }); };
    if (reduce) { fill(next, true); return; }
    gsap.to([mediaBox, '.viewer__info > *'], { opacity: 0, duration: 0.2, onComplete: swap });
  }

  navBtns.forEach((b) => b.addEventListener('click', () => step(Number(b.dataset.dir))));
  closeBtn.addEventListener('click', requestClose);

  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') requestClose();
    else if (e.key === 'ArrowRight' && current.list.length > 1) step(1);
    else if (e.key === 'ArrowLeft' && current.list.length > 1) step(-1);
    else if (e.key === 'Tab') {
      const f = $$('button, a[href], iframe, video[controls], [tabindex="0"]', viewer).filter((x) => !x.hidden && x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
    }
  });

  // Open from any card, still or reel link
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#/"], button.still');
    if (!a) return;
    e.preventDefault();
    const el = a.matches('button.still') ? a : bySlug(a.getAttribute('href').slice(2));
    if (el) open(el, { push: true, gesture: true });
  });

  // Back button and deep links
  const route = (gesture) => {
    const m = location.hash.match(/^#\/([\w-]+)$/);
    if (m) { const el = bySlug(m[1]); if (el && !isOpen) open(el, { push: false, gesture }); }
    else if (isOpen) closeInternal();
  };
  addEventListener('popstate', () => route(false));
  return { routeInitial: () => route(false) };
}

/* ---------- cursor, magnetic buttons ---------- */
function initCursor() {
  if (!finePointer || reduce) return;
  const c = $('.cursor');
  const label = $('.cursor__label');
  const qx = gsap.quickTo(c, 'x', { duration: 0.4, ease: 'power3' });
  const qy = gsap.quickTo(c, 'y', { duration: 0.4, ease: 'power3' });
  addEventListener('pointermove', (e) => { c.classList.add('is-on'); qx(e.clientX); qy(e.clientY); }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor]');
    c.classList.toggle('is-active', !!t);
    if (t) label.textContent = t.dataset.cursor;
  });
  document.documentElement.addEventListener('pointerleave', () => c.classList.remove('is-on'));

  $$('[data-magnet]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4, ease: 'power3.out' });
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)' }));
  });
}

/* ---------- nav ---------- */
function initNav() {
  const nav = $('[data-nav]');
  const menu = $('.menu');
  const btn = $('.nav__menu');

  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => nav.classList.toggle('is-hidden', self.direction === 1 && self.scroll() > 240 && menu.hidden),
  });

  const setMenu = (open) => {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Close' : 'Menu';
    lockScroll(open);
  };
  btn.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (href.startsWith('#/') || href === '#') return;
    const target = href === '#top' ? 0 : $(href);
    if (target === null || target === undefined) return;
    e.preventDefault();
    setTimeout(() => goTo(target, typeof target === 'number' ? {} : { offset: 0 }), menu.hidden ? 0 : 50);
  });
}

/* ---------- contact + footer ---------- */
function initContact() {
  const form = $('[data-brief]');
  const wa = $('[data-whatsapp]');
  const note = $('[data-email-line]');
  if (SITE.email.includes('example.com')) console.warn('OK Shoots: set your real email at the top of assets/js/main.js');

  note.innerHTML = '';
  note.append('Or write to ');
  const a = document.createElement('a');
  a.href = 'mailto:' + SITE.email; a.textContent = SITE.email;
  note.append(a, '.');

  const compose = () => {
    const f = new FormData(form);
    const type = f.get('type');
    const name = (f.get('name') || '').toString().trim();
    const msg = (f.get('msg') || '').toString().trim();
    const text = `Hi, I'd like to talk about shooting ${type}.\n\n${msg}${name ? '\n\n' + name : ''}`;
    return { subject: `Shoot enquiry: ${type}`, text };
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { subject, text } = compose();
    location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  });

  if (SITE.whatsapp) {
    wa.hidden = false;
    const upd = () => { wa.href = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(compose().text)}`; wa.target = '_blank'; wa.rel = 'noopener'; };
    form.addEventListener('input', upd); upd();
  }

  const socials = $('[data-socials]');
  const links = [];
  if (SITE.instagram) links.push(['Instagram', `https://instagram.com/${SITE.instagram}`]);
  if (SITE.youtube) links.push(['YouTube', SITE.youtube]);
  if (SITE.tiktok) links.push(['TikTok', SITE.tiktok]);
  links.forEach(([t, u]) => { const l = document.createElement('a'); l.href = u; l.textContent = t; l.target = '_blank'; l.rel = 'noopener'; socials.append(l); });

  $('[data-copyright-year]').textContent = new Date().getFullYear();
  const clock = $('[data-clock]');
  const fmt = new Intl.DateTimeFormat('en-ZA', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: SITE.timeZone });
  const tick = () => { clock.textContent = fmt.format(new Date()); };
  tick(); setInterval(tick, 30000);
}

/* ---------- boot ---------- */
function boot() {
  initScroll();
  const hero = $('.hero');
  initHeroMedia(hero);
  const letters = initWordmark(hero);
  const grade = initGrade(hero);
  initTimecode();
  initStatement();
  initWork();
  initStills();
  const viewer = initViewer();
  initCursor();
  initNav();
  initContact();

  if (!reduce) {
    gsap.to($('.hero__content'), { yPercent: -8, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  }

  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(() => {
    requestAnimationFrame(() => {
      introHero(letters, grade);
      viewer.routeInitial();
    });
  });
}

if (typeof gsap === 'undefined') {
  html.classList.add('is-ready');
  console.warn('GSAP failed to load; showing the static page.');
} else {
  boot();
}
