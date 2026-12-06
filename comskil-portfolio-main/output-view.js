// Output view: a full-screen, scrolling page for one output (the output itself, then the reflection).
// Opens from a showreel panel; previous/next, close, Esc, the back button and #output-N links all work.

(() => {
  const ov = $('ov'), bg = $('ovBg'), hero = $('ovHero'), refl = $('ovReflection');
  const EASE = 'cubic-bezier(.2,.7,.2,1)';
  let index = -1, lastFocus = null;
  window.ovIsOpen = false;

  const h = (tag, props = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'style') el.style.cssText = v;
      else el.setAttribute(k, v);
    }
    kids.flat().forEach((k) => k && el.append(k));
    return el;
  };
  const icon = (path) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('width', '40'); s.setAttribute('height', '40'); s.setAttribute('viewBox', '0 0 40 40');
    s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.6');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = path;
    return s;
  };
  const ICONS = {
    video: '<circle cx="20" cy="20" r="17"/><path d="M16 13l11 7-11 7z"/>',
    slides: '<rect x="5" y="9" width="30" height="19" rx="2"/><path d="M20 28v5M14 33h12"/>',
    image: '<rect x="7" y="5" width="26" height="30" rx="2"/><path d="M12 13h16M12 19h10M12 25h14"/>',
    pdf: '<path d="M11 5h13l7 7v23H11z"/><path d="M24 5v7h7"/>',
  };
  const placeholder = (o, label, kind, cls = '') =>
    h('div', { class: `ov-ph ${cls}`, style: `--tone:${o.tone}` }, icon(ICONS[kind]), h('span', { text: label }));

  // ---------- media renderers ----------
  function renderMedia(o) {
    // A list of media (e.g. a recording plus its slides) stacks them in one card.
    if (Array.isArray(o.media)) return h('div', { class: 'ov-stack' }, o.media.map((m) => renderMedia({ ...o, media: m })));
    const m = o.media || {};
    if (m.type === 'video') {
      if (m.youtube) {
        return h('iframe', {
          class: 'ov-video', src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(m.youtube)}?rel=0`,
          title: o.title, allow: 'encrypted-media; picture-in-picture; fullscreen', allowfullscreen: '', loading: 'lazy',
        });
      }
      if (m.src) {
        const v = h('video', { class: 'ov-video', src: m.src, poster: m.poster, controls: '', preload: 'metadata', playsinline: '' });
        if (m.captions) v.append(h('track', { kind: 'captions', src: m.captions, srclang: 'en', label: 'English', default: '' }));
        return v;
      }
      return placeholder(o, `[Video — ${o.title}]`, 'video', 'ratio-16x9');
    }
    if (m.type === 'slides') return renderSlides(o, m.slides && m.slides.length ? m.slides : [null, null, null]);
    if (m.type === 'image') {
      return h('div', { class: 'ov-image' }, m.src
        ? h('a', { href: m.src, target: '_blank', rel: 'noopener', 'aria-label': 'Open full size' }, h('img', { src: m.src, alt: m.alt || o.title, loading: 'lazy' }))
        : placeholder(o, `[Infographic — ${o.title}]`, 'image'));
    }
    if (m.type === 'pdf') {
      const page = h('div', { class: 'page' }, m.cover ? h('img', { src: m.cover, alt: `First page of ${o.title}` }) : placeholder(o, '[First page]', 'pdf', 'ratio-page'));
      if (!m.cover) page.firstChild.style.height = '100%';
      const link = h('a', { class: 'btn-link', href: m.src || '#', target: '_blank', rel: 'noopener', 'aria-disabled': m.src ? null : 'true' }, 'Open PDF ↗');
      return h('div', { class: 'ov-pdf' }, page, h('div', { class: 'pdf-side' },
        h('p', { text: 'Read the full document in a new tab.' }), link));
    }
    return placeholder(o, `[${o.title}]`, 'image', 'ratio-16x9');
  }

  function renderSlides(o, slides) {
    const track = h('div', { class: 'ov-track', tabindex: '0', role: 'region', 'aria-label': `${o.title} slides. Use the left and right arrow keys.` },
      slides.map((src, i) => h('div', { class: 'ov-slide' },
        src ? h('img', { src, alt: `Slide ${i + 1}`, loading: 'lazy' }) : placeholder(o, `[Slide ${i + 1}]`, 'slides', 'ratio-16x9'))));
    track.querySelectorAll('.ov-slide > .ov-ph').forEach((p) => { p.style.width = '100%'; p.style.height = '100%'; });
    const count = h('span', { 'aria-live': 'polite', text: `1 / ${slides.length}` });
    const go = (dir) => track.scrollBy({ left: dir * track.clientWidth, behavior: reduced ? 'auto' : 'smooth' });
    const prev = h('button', { class: 'ov-btn ov-arrow', type: 'button', 'aria-label': 'Previous slide' }, '←');
    const next = h('button', { class: 'ov-btn ov-arrow', type: 'button', 'aria-label': 'Next slide' }, '→');
    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    track.addEventListener('keydown', (ev) => {
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); go(-1); }
      if (ev.key === 'ArrowRight') { ev.preventDefault(); go(1); }
    });
    track.addEventListener('scroll', () => {
      count.textContent = `${Math.round(track.scrollLeft / Math.max(1, track.clientWidth)) + 1} / ${slides.length}`;
    }, { passive: true });
    return h('div', { class: 'ov-slides' }, track, h('div', { class: 'ov-slide-ctl' }, prev, count, next));
  }

  // Structured reflection: each part is skipped when its field is empty.
  function renderReflection(o) {
    const block = (label, text, cls) => text && h('div', {}, h('h3', { class: 'ov-label', text: label }), h('p', { class: cls, text }));
    const cols = [block('Pre-task thoughts', o.preTask), block('Objective', o.objective)].filter(Boolean);
    const main = [cols.length && h('div', { class: 'ov-cols' }, cols), block('Growth achieved', o.growth, 'ov-big')].filter(Boolean);
    const skills = (o.skills || []).filter((s) => s && s.name);
    const pic = (src, label) => src && h('img', { class: 'ov-ba-img', src, alt: `${label}: ${o.title}`, loading: 'lazy' });
    const ba = [o.before && h('section', { class: 'ov-card ov-sec ov-before' }, pic(o.beforeImage, 'Before'), block('Before', o.before)),
      o.after && h('section', { class: 'ov-card ov-sec ov-after' }, pic(o.afterImage, 'After'), block('After', o.after))].filter(Boolean);
    return [
      main.length && h('section', { class: 'ov-card ov-sec', 'aria-label': 'Reflection' }, main),
      skills.length && h('section', { class: 'ov-card ov-sec', 'aria-label': 'Skills acquired' },
        h('div', {}, h('h3', { class: 'ov-label', text: 'Skills acquired' }),
          h('ul', { class: 'ov-skills' }, skills.map((s) => h('li', {}, h('b', { text: s.name }), s.desc ? ` · ${s.desc}` : null))))),
      ba.length && h('div', { class: 'ov-ba' }, ba),
    ].filter(Boolean);
  }

  function fill(i) {
    const o = OUTPUTS[i];
    $('ovTitle').textContent = `Output 0${i + 1} · ${o.title}`;
    $('ovSub').textContent = [[o.week, o.topic].filter(Boolean).join(' · '), [o.kind, o.date, o.group].filter(Boolean).join(' · ')].filter(Boolean).join('\n');
    $('ovPillTitle').textContent = `Output 0${i + 1} · ${o.title}`;
    const orig = $('ovOriginal');
    orig.hidden = !o.original;
    if (o.original) orig.href = o.original;
    hero.replaceChildren(renderMedia(o));
    refl.replaceChildren(...renderReflection(o));
    $('ovPrev').disabled = false; $('ovNext').disabled = false;
    ov.scrollTop = 0;
    ring();
  }

  // ---------- open / close ----------
  const fadeTargets = () => [$('ovReflection'), document.querySelector('.ov-meta'), $('ovOriginal'), document.querySelector('.ov-bar')];
  function revealRest(delay = 120) {
    fadeTargets().forEach((el, n) => {
      el.classList.remove('ov-in'); el.classList.add('ov-fade');
      setTimeout(() => { el.classList.add('ov-in'); el.classList.remove('ov-fade'); }, reduced ? 0 : delay + n * 60);
    });
  }

  function openOutput(i, { fromPanel = false, push = true } = {}) {
    if (window.ovIsOpen) return show(i, { push });
    index = i;
    lastFocus = document.activeElement;
    window.ovIsOpen = true;
    document.documentElement.style.overflow = 'hidden';
    fill(i);
    bg.hidden = false; ov.hidden = false;
    if (push) history.pushState({ output: i }, '', `#output-${i + 1}`);

    const panel = panels[i] && panels[i].el;
    if (fromPanel && panel && !reduced) {
      // FLIP: the hero card starts at the panel's on-screen box and grows into place.
      const from = panel.getBoundingClientRect(), to = hero.getBoundingClientRect();
      const tf = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`;
      hero.firstChild.style.opacity = '0';
      // Card keeps the panel's colour while it grows, then settles to the card colour.
      hero.animate([{ transform: tf, backgroundColor: OUTPUTS[i].tone }, { transform: 'none', backgroundColor: OUTPUTS[i].tone, offset: .7 }, { transform: 'none' }], { duration: 650, easing: EASE });
      bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: 'ease' });
      setTimeout(() => { hero.firstChild && hero.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); hero.firstChild.style.opacity = ''; }, 450);
      revealRest(420);
    } else {
      bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduced ? 1 : 300 });
      ov.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduced ? 1 : 300 });
      revealRest(0);
    }
    render(current);
    $('ovClose').focus({ preventScroll: true });
  }

  function show(i, { push = false } = {}) {
    // Swap to another output while open; move the showreel behind so closing lands on it.
    index = (i + OUTPUTS.length) % OUTPUTS.length;
    syncTo(reelP(index));
    fill(index);
    history.replaceState({ output: index }, '', `#output-${index + 1}`);
    if (!reduced) $('ovContent').animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE });
  }

  function closeOutput({ fromPop = false } = {}) {
    if (!window.ovIsOpen) return;
    ov.scrollTop = 0;
    const done = () => {
      ov.hidden = true; bg.hidden = true;
      window.ovIsOpen = false;
      document.documentElement.style.overflow = '';
      hero.replaceChildren(); // stops any playing video
      render(current);
      const back = panels[index] && panels[index].el;
      (back && back.tabIndex === 0 ? back : lastFocus || document.body).focus({ preventScroll: true });
    };
    if (!fromPop && location.hash.startsWith('#output-')) history.replaceState(null, '', location.pathname + location.search);
    const panel = panels[index] && panels[index].el;
    if (reduced || !panel) { done(); return; }
    // Reverse FLIP: shrink the hero card back onto its panel.
    window.ovIsOpen = false; render(current); window.ovIsOpen = true;
    const to = panel.getBoundingClientRect(), from = hero.getBoundingClientRect();
    const tf = `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width}, ${to.height / from.height})`;
    fadeTargets().forEach((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }));
    hero.firstChild && hero.firstChild.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' });
    bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: 'ease', fill: 'forwards' });
    hero.animate([{ transform: 'none' }, { transform: tf }], { duration: 550, easing: EASE, fill: 'forwards' }).onfinish = () => {
      done();
      hero.getAnimations().forEach((a) => a.cancel());
      bg.getAnimations().forEach((a) => a.cancel());
      fadeTargets().forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    };
  }

  // ---------- controls ----------
  function ring() {
    const max = ov.scrollHeight - ov.clientHeight;
    const f = max > 0 ? ov.scrollTop / max : 1;
    $('ovRing').style.strokeDashoffset = String(106.8 * (1 - f));
  }
  ov.addEventListener('scroll', ring, { passive: true });
  $('ovTop').addEventListener('click', () => ov.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));
  $('ovPrev').addEventListener('click', () => show(index - 1));
  $('ovNext').addEventListener('click', () => show(index + 1));
  $('ovClose').addEventListener('click', () => closeOutput());

  document.addEventListener('keydown', (ev) => {
    if (!window.ovIsOpen) return;
    if (ev.key === 'Escape') { ev.preventDefault(); closeOutput(); }
    if (ev.key === 'Tab') {
      // Keep keyboard focus inside the Output view while it's open.
      const items = [...ov.querySelectorAll('a[href]:not([hidden]):not([aria-disabled="true"]), button:not([disabled]), iframe, video, [tabindex="0"]')]
        .filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
    }
  });

  // ---------- links: #output-N ----------
  const fromHash = () => {
    const m = /^#output-(\d+)$/.exec(location.hash);
    const i = m ? Number(m[1]) - 1 : -1;
    return i >= 0 && i < OUTPUTS.length ? i : -1;
  };
  addEventListener('popstate', () => {
    const i = fromHash();
    if (i >= 0) { if (window.ovIsOpen) show(i); else { syncTo(reelP(i)); openOutput(i, { push: false }); } }
    else closeOutput({ fromPop: true });
  });
  const start = fromHash();
  if (start >= 0) { syncTo(reelP(start)); openOutput(start, { push: false }); }

  window.openOutput = openOutput;
})();
