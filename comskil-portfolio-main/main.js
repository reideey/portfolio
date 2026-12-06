// COMSKIL e-Portfolio: scroll-driven "desktop → meeting → showreel → stop presenting → desktop" sequence.
// The stage is designed around a 1280x760 core, scaled by the window's short side and stretched to fill it;
// centred content is offset by OX/OY so edge elements hug the real window edges. Scroll progress (0..1) drives every frame.

const $ = (id) => document.getElementById(id);
const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => 1 - Math.pow(1 - v, 3);
const lerp = (a, b, v) => a + (b - a) * v;
const ACCENT = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();

// ---------- content (replace the placeholders) ----------
// [memoji picture, name] for each gallery tile, in SLOTS order.
const PEOPLE = [['img/people/memoji-3.png', 'Classmate'], ['img/people/memoji-4.png', 'Classmate'], ['img/people/sir-rich.png', 'Sir Rich'], ['img/people/memoji-5.png', 'Classmate'], ['img/people/ms-edwina.png', 'Ms. Edwina']];
const OUTPUTS = window.OUTPUTS; // edit outputs.js
const MESSAGES = [
  ['Marcus Uno', "Starting COMSKIL, I wasn't expecting much. I thought it would just be a regular communication course. It turned out to be more than that: the activities, group tasks, reflections and this portfolio were things I really enjoyed, and they challenged the way I used to communicate."],
  ['Marcus Uno', 'This output was honestly the hardest, since I had to look back at the mistakes I made across all my outputs and reflect on them, like how I tended to be a passive participant in group work. But it was a huge learning experience.'],
  ['Marcus Uno', "COMSKIL taught me how to communicate better, especially in professional and academic settings: writing concise, results-focused work, backing my points with evidence, and coordinating with my groupmates. Most of all, it taught me how to spot my mistakes, reflect on them and improve. It's been a great course, and I enjoyed every part of it."],
  ['Marcus Uno', 'Thanks for joining my meeting! Signing off.'],
];
const DOCK = ['#5B8FD6', '#D9D2C7', '#4CB66B', '#2A2A2E', '#E8A33D', 'meet', '#8C8C94', '#F2D25C', '#B7643F'];

// ---------- layout constants (stage px) ----------
const GX = 84, GY = 90, TW = 360, TH = 203, GAP = 16;
const SLOTS = [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1]];
const YOU = { l: GX + TW + GAP, t: GY + TH + GAP, w: TW, h: TH };
const PANEL = { l: 260, t: 140, w: 760, h: 430 };
const WIN0 = { l: 250, t: 100, w: 780, h: 560 };
// Stage size in design px and the offset of the 1280x760 core inside it; set by fit().
let SW = 1280, SH = 760, OX = 0, OY = 0;
const N = OUTPUTS.length;
// Meeting part of the scroll, as fractions of total progress.
const QA = 0.22, QB = 0.88;

// ---------- build repeated elements ----------
const wrap = $('stageWrap');
const tiles = PEOPLE.map(([pic, name]) => {
  const el = document.createElement('div');
  el.className = 'tile';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<img class="avatar" src="${pic}" alt=""><span class="tag">${name}</span>
    <span class="clap"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#FFD166" stroke-width="1.5" stroke-linecap="round"><path d="M7 1v3M2.5 3l2 2M11.5 3l-2 2M3 9a4 4 0 0 0 8 0"/></svg>Applause</span>`;
  wrap.appendChild(el);
  return { el, clap: el.querySelector('.clap') };
});
// Webcam videos: the first panel starts as your tile (intro), the last one turns back into it (outro).
// Each plays muted while its tile shows; a click restarts it with sound.
const CAMS = { 0: { src: 'video/intro', name: 'introduction' }, [OUTPUTS.length - 1]: { src: 'video/outro', name: 'final reflection', still: true } };
// still: show the poster (the video's last frame) instead of playing muted; it plays only with sound.
const camLabel = (vid, name) => (vid.muted ? `Play my ${name} with sound` : `Mute my ${name}`);
function setCamSound(vid, name, on) {
  vid.muted = !on; vid.loop = !on;
  vid.parentNode.classList.toggle('cam-on', on);
  if (on) { vid.currentTime = 0; vid.play().catch(() => {}); }
  vid.parentNode.querySelector('.sound-pill').textContent = on ? 'Sound on · click to mute' : 'Click for sound';
  vid.parentNode.setAttribute('aria-label', camLabel(vid, name));
}
// One fixed-strength glass layer between the tiles and the panels; only its opacity animates.
// (Animating a blur radius per element left smeared "echo" edges in Chrome.)
const glass = document.createElement('div');
glass.className = 'reel-glass';
wrap.appendChild(glass);
const panels = OUTPUTS.map((o, i) => {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'panel';
  el.style.backgroundColor = o.tone;
  el.setAttribute('aria-label', `Output ${i + 1}: ${o.title}. Open output`);
  el.innerHTML = `<span class="media"></span><span class="tag"></span><span class="view-pill" aria-hidden="true">View output ↗</span>`;
  const cam = CAMS[i];
  let vid = null;
  if (cam) {
    el.insertAdjacentHTML('afterbegin', `<video class="intro-cam" src="${cam.src}.mp4" poster="${cam.src}-poster.jpg" muted loop playsinline preload="metadata"></video><span class="sound-pill" aria-hidden="true">Click for sound</span>`);
    vid = el.querySelector('video');
    if (cam.still) {
      el.classList.add('still');
      el.insertAdjacentHTML('beforeend', `<span class="play-cta" aria-hidden="true"><span class="play-btn"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span><span class="play-label">Watch my ${cam.name}</span></span>`);
      vid.addEventListener('loadedmetadata', () => {
        const d = Math.round(vid.duration);
        el.querySelector('.play-label').textContent = `Watch my ${cam.name} · ${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}`;
      }, { once: true });
    }
    vid.addEventListener('ended', () => { setCamSound(vid, cam.name, false); if (cam.still) vid.load(); else vid.play().catch(() => {}); });
  }
  // Centre panel opens the Output view; a side panel first slides to the centre.
  el.addEventListener('click', () => {
    if (vid && el.classList.contains('is-cam')) {
      setCamSound(vid, cam.name, vid.muted);
      if (cam.still && vid.muted) vid.load(); // muting a still tile goes back to its poster
    }
    else if (Math.abs(i - lastC) < 0.3) window.openOutput(i, { fromPanel: true });
    else goTo(reelP(i));
  });
  wrap.appendChild(el);
  return { el, media: el.querySelector('.media'), tag: el.querySelector('.tag'), vid, camName: cam && cam.name, still: cam && cam.still };
});
let lastC = 0; // carousel position from the last frame, used by panel clicks
// Scroll progress at which output i sits in the centre of the carousel.
const reelP = (i) => QA + (0.18 + (i / (N - 1)) * 0.32) * (QB - QA);
const msgs = MESSAGES.map(([from, text]) => {
  const el = document.createElement('div');
  const mine = from === 'Marcus Uno';
  el.className = 'msg';
  el.style.alignItems = mine ? 'flex-end' : 'flex-start';
  el.innerHTML = `<span class="from">${from}</span><span class="bubble" style="${mine ? `background:${ACCENT};color:#0A0A0A` : 'background:#2A2A30;color:#EDEDED'}">${text}</span>`;
  $('chatList').appendChild(el);
  return el;
});
const dock = DOCK.map((bg, i) => {
  const el = document.createElement('span');
  el.className = 'dock-icon' + (bg === 'meet' ? ' meet' : '');
  if (bg !== 'meet') el.style.background = bg;
  el.innerHTML = (bg === 'meet'
    ? '<svg width="26" height="26" viewBox="0 0 20 20" fill="none" stroke="#fff" stroke-width="1.6"><rect x="2" y="5" width="11" height="10" rx="2"/><path d="M13 9l5-3v8l-5-3"/></svg>'
    : '') + '<span class="run"></span>';
  $('dock').appendChild(el);
  return { el, run: el.querySelector('.run'), meet: bg === 'meet', always: i % 3 === 0 };
});
const meetIcon = dock.find((d) => d.meet);

// ---------- frame ----------
function render(P0) {
  const g = (a, b) => clamp((P0 - a) / (b - a));

  // desktop prelude and bookend
  const notif = ease(g(0.01, 0.04));
  const toDock = ease(g(0.03, 0.07));
  const winOpen = ease(g(0.07, 0.1));
  const toStart = ease(g(0.1, 0.13));
  const zoom = ease(g(0.14, 0.21));
  const back = ease(g(0.89, 0.93));
  const tick = g(0.94, 0.96);
  const summit = ease(g(0.96, 1));

  // meeting timeline on its own 0..1
  const p = clamp((P0 - QA) / (QB - QA));
  const seg = (a, b) => clamp((p - a) / (b - a));
  const t = seg(0, 0.18), e = ease(t);
  const c = seg(0.18, 0.5) * (N - 1);
  const toastIn = ease(seg(0.5, 0.56));
  const s = seg(0.6, 0.72);
  const s1 = ease(clamp(s / 0.5)), s2 = ease(clamp((s - 0.5) / 0.5));
  const k = seg(0.74, 0.88), ke = ease(clamp(k / 0.3));
  const L = ease(seg(0.92, 0.98));

  const deskOp = Math.max(1 - g(0.17, 0.22), back);
  const meetingLayer = 1 - deskOp;

  // tiles
  // After "Stop presenting" your tile stays in the spotlight; the gallery returns as the chat slides in.
  const out = t < 1 ? e : 1 - ke;
  const tout = t < 1 ? t : 1 - ke;
  tiles.forEach(({ el, clap }, i) => {
    const [col, row] = SLOTS[i];
    el.style.cssText = `left:${OX + GX + col * (TW + GAP)}px;top:${OY + GY + row * (TH + GAP)}px;width:${TW}px;height:${TH}px;transform:translate(${(col - 1) * 90 * out}px,${(row - 0.5) * 60 * out}px) scale(${1 - 0.06 * out})`;
    clap.style.opacity = clamp((k - 0.1 - i * 0.05) * 5);
  });

  // panels: clickable only while the showreel is on screen and the Output view is closed
  const reelOp = clamp((t - 0.7) / 0.3) * (1 - clamp(s * 3));
  const reelLive = reelOp > 0.95 && !window.ovIsOpen;
  lastC = c;
  panels.forEach(({ el, media, tag, vid, camName, still }, i) => {
    const d = (i - c) * (1 - s1);
    const ad = Math.abs(d);
    let box = PANEL, op = clamp(1.6 - ad * 0.5), r = 22, isYou = false;
    if (i === 0 && t < 1) {
      box = { l: lerp(YOU.l, PANEL.l, e), t: lerp(YOU.t, PANEL.t, e), w: lerp(YOU.w, PANEL.w, e), h: lerp(YOU.h, PANEL.h, e) };
      op = 1; r = lerp(12, 22, e); isYou = t < 0.5;
    } else if (t < 1) {
      op *= clamp((t - 0.6) / 0.4);
    } else if (i === N - 1 && s > 0) {
      box = { l: lerp(PANEL.l, YOU.l, ke), t: lerp(PANEL.t, YOU.t, ke), w: lerp(PANEL.w, YOU.w, ke), h: lerp(PANEL.h, YOU.h, ke) };
      r = lerp(22, 12, ke); isYou = s2 > 0.5;
    } else if (s > 0) {
      op *= 1 - s1;
    }
    el.style.left = OX + box.l + 'px'; el.style.top = OY + box.t + 'px';
    el.style.width = box.w + 'px'; el.style.height = box.h + 'px';
    el.style.borderRadius = r + 'px';
    el.style.opacity = op;
    el.style.zIndex = 10 - Math.round(ad);
    el.style.borderColor = i === 0 && t < 0.2 ? ACCENT : '#FFFFFF14';
    el.style.transform = `translateX(${d * 700}px) translateZ(${-ad * 260}px) rotateY(${Math.max(-50, Math.min(50, -d * 38))}deg)`;
    const cover = !isYou && OUTPUTS[i].cover;
    el.style.backgroundImage = cover ? `url("${OUTPUTS[i].cover}")` : 'none';
    media.textContent = isYou || cover ? '' : `[Cover image — ${OUTPUTS[i].title}]`;
    const cam = !!vid && isYou && meetingLayer > 0.5 && !window.ovIsOpen;
    if (vid) {
      vid.style.opacity = isYou ? 1 : 0;
      if (cam && vid.paused && !(vid.muted && (reduced || still))) vid.play().catch(() => {});
      else if (!cam && !vid.paused) vid.pause();
      if (el.classList.contains('is-cam') !== cam) {
        el.classList.toggle('is-cam', cam);
        el.setAttribute('aria-label', cam ? camLabel(vid, camName) : `Output ${i + 1}: ${OUTPUTS[i].title}. Open output`);
      }
    }
    const live = (reelLive && ad < 1.6) || cam;
    el.style.pointerEvents = live ? 'auto' : 'none';
    el.tabIndex = live ? 0 : -1;
    el.classList.toggle('is-center', reelLive && Math.abs(i - c) < 0.3);
    tag.textContent = i === 0 ? 'Marcus Uno · presenting' : 'Marcus Uno';
    tag.style.opacity = i === 0 ? 1 - clamp(t * 2) : (i === N - 1 ? clamp((s2 - 0.5) * 2) : 0);
  });

  // chat messages
  msgs.forEach((el, i) => {
    const v = clamp((k - 0.2 - i * 0.14) * 8);
    el.style.opacity = v;
    el.style.display = v > 0 ? '' : 'none'; // unsent messages take no room, so the newest sits at the bottom
    el.style.transform = `translateY(${(1 - v) * 12}px)`;
  });

  // meeting chrome
  const meetingOp = (t < 1 ? 1 - clamp(t * 2) : clamp((s2 - 0.5) * 2)) * meetingLayer;
  // The meeting stays behind the showreel, seen through the glass layer.
  glass.style.opacity = clamp(tout * 1.6);
  $('meetTop').style.opacity = Math.max(meetingOp, meetingLayer * clamp(t * 2));
  $('meetTop').style.transform = `translateY(${(1 - Math.max(meetingOp, meetingLayer * clamp(t * 2))) * 30}px)`;
  $('controls').style.opacity = meetingOp;
  $('controls').style.transform = `translateY(${(1 - meetingOp) * 30}px)`;
  $('stageWrap').style.transform = `translateX(${-170 * ke}px) scale(${1 - 0.26 * ke})`;
  $('reelHead').style.opacity = reelOp;
  $('reelLabel').style.opacity = reelOp;
  const idx = Math.round(c);
  $('labelTitle').textContent = `Output 0${idx + 1} · ${OUTPUTS[idx].title}`;
  $('labelCount').textContent = `${idx + 1} / ${N}`;
  $('chat').style.opacity = ke;
  $('chat').style.transform = `translateX(${(1 - ke) * 380}px)`;
  $('toast').style.opacity = toastIn * (1 - clamp(s * 3));
  $('toast').style.transform = `translateY(${(toastIn - 1) * 60}px)`;
  setButton($('stopBtn'), toastIn > 0.9 && s === 0, s > 0);
  setButton($('leaveBtn'), k > 0.5 && L === 0 && back === 0 && meetingOp > 0.5, L > 0);
  $('endCard').style.opacity = L;

  // desktop
  const desk = $('desk');
  desk.style.opacity = deskOp;
  const blur = zoom * (1 - back);
  desk.style.filter = blur > 0.001 ? `blur(${blur * 14}px) brightness(${1 - 0.6 * blur})` : 'none';
  $('summit').style.opacity = summit;
  $('appName').textContent = P0 >= 0.07 && back < 0.5 ? 'Meeting' : 'Files';
  $('notif').style.opacity = notif * (1 - g(0.07, 0.09));
  $('notif').style.transform = `translateX(${(1 - notif) * 380}px)`;
  $('hint').style.opacity = 1 - g(0, 0.03);
  $('fin').style.opacity = summit;
  $('replayBtn').style.pointerEvents = summit > 0.9 ? 'auto' : 'none';
  meetIcon.el.classList.toggle('hop', notif > 0.5 && P0 < 0.07 && !reduced);
  meetIcon.el.style.filter = P0 >= 0.07 && P0 < 0.08 ? 'brightness(.6)' : 'none';
  dock.forEach((d) => { d.run.style.opacity = d.meet ? (P0 >= 0.07 && back < 1 ? 1 : 0) : (d.always ? 1 : 0); });
  const done = tick > 0.5;
  $('remCount').textContent = done ? '2' : '3';
  $('check').classList.toggle('done', done);
  $('remText').classList.toggle('struck', done);

  // join window
  const W = { l: lerp(OX + WIN0.l, 0, zoom), t: lerp(OY + WIN0.t, 0, zoom), w: lerp(WIN0.w, SW, zoom), h: lerp(WIN0.h, SH, zoom) };
  const win = $('win');
  win.style.cssText = `left:${W.l}px;top:${W.t}px;width:${W.w}px;height:${W.h}px;border-radius:${lerp(12, 0, zoom)}px;opacity:${winOpen * (1 - g(0.19, 0.23))};transform:scale(${lerp(0.92, 1, winOpen)})`;
  win.querySelectorAll('.fade-in-win').forEach((n) => { n.style.opacity = 1 - zoom; });
  $('startBtn').classList.toggle('pressed', P0 >= 0.13);

  // cursor
  const MEET_ICON = { x: SW / 2 + 62, y: SH - 46 };
  const START_PT = { x: OX + WIN0.l + WIN0.w - 84, y: OY + WIN0.t + WIN0.h - 38 };
  let cx = lerp(OX + 980, MEET_ICON.x, toDock), cy = lerp(OY + 420, MEET_ICON.y, toDock);
  if (P0 >= 0.1) { cx = lerp(MEET_ICON.x, START_PT.x, toStart); cy = lerp(MEET_ICON.y, START_PT.y, toStart); }
  const cur = $('cursor');
  cur.style.left = cx + 'px'; cur.style.top = cy + 'px';
  cur.style.opacity = g(0.02, 0.03) * (1 - g(0.14, 0.16));
}

function setButton(btn, active, pressed) {
  btn.style.pointerEvents = active ? 'auto' : 'none';
  btn.tabIndex = active ? 0 : -1;
  btn.classList.toggle('pressed', pressed);
}

// ---------- scroll, smoothing, scaling ----------
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let target = 0, current = 0, raf = 0;
const progress = () => clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));

function tick() {
  // Ease toward the scroll position for a gliding feel; snap when close or when reduced motion is on.
  current = reduced ? target : lerp(current, target, 0.12);
  if (Math.abs(target - current) < 0.0002) current = target;
  render(current);
  raf = current === target ? 0 : requestAnimationFrame(tick);
}
function onScroll() {
  target = progress();
  if (!raf) raf = requestAnimationFrame(tick);
  clearTimeout(magnetT);
  magnetT = setTimeout(magnet, 180);
}
// Magnet: when scrolling stops between the tiles-to-carousel transition and the last output,
// glide to the nearest output so it sits centred (and clickable).
let magnetT = 0;
function magnet() {
  if (window.ovIsOpen || document.documentElement.classList.contains('intro-on')) return;
  const p = (target - QA) / (QB - QA);
  // Rest points: the intro tile, each output, and the outro tile right after "Stop presenting".
  let pp;
  if (p >= 0 && p < 0.09) pp = QA;
  else if (p >= 0.09 && p <= 0.52) pp = reelP(Math.round(clamp((p - 0.18) / 0.32) * (N - 1)));
  else if (p >= 0.66 && p < 0.76) pp = qTo(0.73);
  else return;
  if (Math.abs(pp - target) * (document.documentElement.scrollHeight - innerHeight) > 2) goTo(pp);
}
function fit() {
  const s = Math.min(innerWidth / 1280, innerHeight / 760);
  SW = innerWidth / s; SH = innerHeight / s;
  OX = (SW - 1280) / 2; OY = (SH - 760) / 2;
  const stage = $('stage');
  stage.style.width = SW + 'px'; stage.style.height = SH + 'px';
  stage.style.transform = `translate(-50%, -50%) scale(${s})`;
  $('stageWrap').style.transformOrigin = `${SW / 2}px ${SH / 2}px`;
  render(current);
}

// Jump the page to progress pp without the glide (used when the Output view changes output).
function syncTo(pp) {
  scrollTo({ top: pp * (document.documentElement.scrollHeight - innerHeight), behavior: 'auto' });
  target = current = progress();
  render(current);
}
const goTo = (pp) => scrollTo({ top: pp * (document.documentElement.scrollHeight - innerHeight), behavior: reduced ? 'auto' : 'smooth' });
const qTo = (q) => QA + q * (QB - QA);
$('stopBtn').addEventListener('click', () => goTo(qTo(0.73)));
$('leaveBtn').addEventListener('click', () => goTo(qTo(1)));
$('replayBtn').addEventListener('click', () => goTo(0));

addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', fit);
fit();
target = current = progress();
render(current);

// ---------- tips overlay ----------
// Shows on load; two clicks close together on the start screen open it again.
const tips = $('tips');
let clickTimes = [], lastFocus = null;
function openTips() {
  if (!tips.hidden) return;
  lastFocus = document.activeElement;
  tips.hidden = false;
  requestAnimationFrame(() => tips.classList.add('show'));
  $('tipsClose').focus();
}
function closeTips() {
  if (tips.hidden) return;
  tips.classList.remove('show');
  setTimeout(() => { tips.hidden = true; }, reduced ? 0 : 250);
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
document.addEventListener('click', (ev) => {
  if (!tips.hidden || ev.target.closest('button, a')) return;
  if (current > 0.03 || document.documentElement.classList.contains('intro-on')) { clickTimes = []; return; } // start screen only
  const now = performance.now();
  clickTimes = clickTimes.filter((t) => now - t < 800).concat(now);
  if (clickTimes.length >= 2) { clickTimes = []; openTips(); }
});
$('tipsClose').addEventListener('click', closeTips);
tips.addEventListener('click', (ev) => { if (ev.target === tips) closeTips(); });
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') closeTips(); });
addEventListener('scroll', () => { if (current > 0.03) closeTips(); }, { passive: true });
// Show the card on first load at the start screen (not when opening a shared #output-N link).
// With the laptop intro on, intro.js opens the tips after the zoom instead.
window.openTips = openTips;
if (current < 0.03 && !/^#output-\d+$/.test(location.hash) && !document.documentElement.classList.contains('intro-on')) openTips();

// Expose for quick testing in the console: render at any progress, e.g. __seek(0.5)
window.__seek = (v) => { goTo(clamp(v)); };
