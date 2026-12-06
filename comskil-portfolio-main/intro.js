// Intro: a laptop that turns toward the cursor. Clicking it zooms into the screen,
// which shows the title screen, then hands over to the desktop underneath.
// Model: CC BY 4.0 by jackbaeten (credit is in index.html). Logo removed here.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const root = document.documentElement;
const intro = document.getElementById('intro');
const openBtn = document.getElementById('introOpen');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Mesh indices in models/laptop.glb (the file has scrambled names, so these were found by inspection).
const SCREEN = 56, LOGO = 57;

let renderer, scene, camera, pivot, screenInfo, raf = 0;
let state = 'loading'; // loading | idle | zooming | done
const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
// Hover: the laptop grows 5% while the mouse is over it.
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(9, 9);
let hoverScale = 1;

function finish() {
  state = 'done';
  cancelAnimationFrame(raf);
  intro.classList.remove('show');
  intro.classList.remove('zooming');
  root.classList.remove('intro-on');
  setTimeout(() => { if (state === 'done') intro.hidden = true; }, reduced ? 0 : 400);
  if (window.openTips) window.openTips();
}

// Anything goes wrong (no WebGL, model fails to load): skip straight to the desktop.
function bail(err) {
  console.warn('Intro skipped:', err);
  state = 'done';
  intro.hidden = true;
  root.classList.remove('intro-on');
  if (window.openTips) window.openTips();
}

async function setup() {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  intro.prepend(renderer.domElement);

  scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 500);

  const [gltf, wall] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('models/laptop.glb'),
    new THREE.TextureLoader().loadAsync('img/screen.jpg'),
  ]);

  const model = gltf.scene;
  const meshes = [];
  model.traverse((o) => o.isMesh && meshes.push(o));

  meshes[LOGO].visible = false;

  // Put the title screen in place of the model's own picture.
  wall.colorSpace = THREE.SRGBColorSpace;
  const scr = meshes[SCREEN];
  scr.material = new THREE.MeshBasicMaterial({ map: wall, toneMapped: false });

  // Center the model on a pivot so it turns about its middle.
  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  model.position.sub(center);
  pivot = new THREE.Group();
  pivot.add(model);
  scene.add(pivot);
  scene.updateMatrixWorld(true);

  // Soft contact shadow on the floor under the laptop (stays put while the laptop turns).
  const g = document.createElement('canvas');
  g.width = g.height = 128;
  const ctx = g.getContext('2d'), grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(70,55,40,0.85)');
  grad.addColorStop(1, 'rgba(70,55,40,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const size = box.getSize(new THREE.Vector3());
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(size.x * 1.5, size.z * 1.1),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(g), transparent: true, depthWrite: false, toneMapped: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = box.min.y - center.y - 0.3;
  scene.add(shadow);

  // Screen plane: center, normal (facing the viewer) and up direction, from its tilted bounding box.
  const sb = new THREE.Box3().setFromObject(scr);
  const ss = sb.getSize(new THREE.Vector3());
  const tilt = Math.atan2(ss.z, ss.y);
  screenInfo = {
    center: sb.getCenter(new THREE.Vector3()),
    normal: new THREE.Vector3(0, Math.sin(tilt), Math.cos(tilt)),
    up: new THREE.Vector3(0, Math.cos(tilt), -Math.sin(tilt)),
    w: ss.x,
    h: Math.hypot(ss.y, ss.z),
    size: box.getSize(new THREE.Vector3()),
  };

  // The model's own screen UVs are rotated, so project fresh ones straight onto the screen plane,
  // cropping the wallpaper to the screen's shape like background-size: cover.
  const geo = scr.geometry.clone();
  scr.updateWorldMatrix(true, false);
  const pos = geo.attributes.position, uv = new Float32Array(pos.count * 2), p = new THREE.Vector3();
  const imgAspect = wall.image.width / wall.image.height, scrAspect = screenInfo.w / screenInfo.h;
  const sx = Math.min(1, scrAspect / imgAspect), sy = Math.min(1, imgAspect / scrAspect);
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i).applyMatrix4(scr.matrixWorld).sub(screenInfo.center);
    const u = p.x / screenInfo.w + 0.5, v = p.dot(screenInfo.up) / screenInfo.h + 0.5;
    uv[i * 2] = 0.5 + (u - 0.5) * sx;
    uv[i * 2 + 1] = 0.5 + (v - 0.5) * sy;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  scr.geometry = geo;

  resize();
  addEventListener('resize', resize);
  state = 'idle';
  intro.classList.add('ready');
  loop();
}

// Camera pose for the idle view.
function startPose() {
  const s = screenInfo.size;
  const aspect = camera.aspect;
  // Fit the laptop's width (wider screens) or height (phones) with some margin.
  const fitW = (s.x * 0.5) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / aspect;
  const fitH = (s.y * 0.5) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  // Portrait phones: let the laptop use more of the narrow width.
  const d = Math.max(fitW / (aspect < 1 ? 0.78 : 0.48), fitH / 0.54);
  return {
    pos: new THREE.Vector3(0, d * 0.28, d),
    look: new THREE.Vector3(0, -s.y * 0.16, 0),
    up: new THREE.Vector3(0, 1, 0),
  };
}

// Camera pose with the screen filling the window (in pivot space, pivot at rest).
function endPose() {
  const { center, normal, up, w, h } = screenInfo;
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const d = Math.min((h / 2) / t, (w / 2) / (t * camera.aspect)) * 0.97;
  return { pos: center.clone().addScaledVector(normal, d), look: center.clone(), up: up.clone() };
}

function setPose(p) {
  camera.position.copy(p.pos);
  camera.up.copy(p.up);
  camera.lookAt(p.look);
}

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  if (state !== 'zooming') setPose(state === 'done' ? endPose() : startPose());
}

let zoom = null;
function loop(now = performance.now()) {
  raf = requestAnimationFrame(loop);
  if (state === 'idle') {
    if (!finePointer && !reduced) { pointer.tx = Math.sin(now / 2600) * 0.5; pointer.ty = Math.sin(now / 3700) * 0.25; }
    const k = reduced ? 1 : 0.06;
    pointer.x += (pointer.tx - pointer.x) * k;
    pointer.y += (pointer.ty - pointer.y) * k;
    pivot.rotation.y = reduced ? 0 : pointer.x * 0.45;
    pivot.rotation.x = reduced ? 0 : pointer.y * 0.18;
    ray.setFromCamera(ndc, camera);
    const over = finePointer && ray.intersectObject(pivot, true).length > 0;
    hoverScale += ((over ? 1.05 : 1) - hoverScale) * (reduced ? 1 : 0.12);
    pivot.scale.setScalar(hoverScale);
  } else if (state === 'zooming') {
    const t = Math.min(1, (now - zoom.t0) / zoom.dur);
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const k = zoom.dir > 0 ? e : 1 - e;
    pivot.rotation.y = zoom.ry * (1 - k);
    pivot.rotation.x = zoom.rx * (1 - k);
    pivot.scale.setScalar(1 + (zoom.sc - 1) * (1 - k));
    const a = zoom.a, b = zoom.b;
    camera.position.lerpVectors(a.pos, b.pos, k);
    camera.up.lerpVectors(a.up, b.up, k).normalize();
    camera.lookAt(new THREE.Vector3().lerpVectors(a.look, b.look, k));
    // Fade the canvas out over the last part of the zoom in (and in over the first part of a replay).
    intro.style.setProperty('--fade', zoom.dir > 0 ? Math.max(0, (t - 0.8) / 0.2) : Math.max(0, 1 - t / 0.2));
    if (t >= 1) {
      intro.style.removeProperty('--fade');
      if (zoom.dir > 0) { renderer.render(scene, camera); return finish(); }
      state = 'idle';
      intro.classList.remove('zooming');
    }
  }
  renderer.render(scene, camera);
}

function open() {
  if (state !== 'idle') return;
  if (reduced) return finish();
  intro.classList.add('zooming');
  state = 'zooming';
  zoom = { t0: performance.now(), dur: 1500, dir: 1, a: startPose(), b: endPose(), ry: pivot.rotation.y, rx: pivot.rotation.x, sc: hoverScale };
}

// Replay from the end of the site: come back out of the screen to the laptop.
function replay() {
  if (!renderer || state !== 'done') return;
  scrollTo(0, 0);
  intro.hidden = false;
  root.classList.add('intro-on');
  requestAnimationFrame(() => intro.classList.add('show'));
  pointer.x = pointer.y = pointer.tx = pointer.ty = 0;
  if (reduced) { state = 'idle'; setPose(startPose()); loop(); return; }
  intro.classList.add('zooming');
  state = 'zooming';
  hoverScale = 1;
  zoom = { t0: performance.now(), dur: 1500, dir: -1, a: startPose(), b: endPose(), ry: 0, rx: 0, sc: 1 };
  loop();
  openBtn.focus();
}

addEventListener('pointermove', (ev) => {
  if (ev.pointerType !== 'mouse') return;
  pointer.tx = (ev.clientX / innerWidth) * 2 - 1;
  pointer.ty = (ev.clientY / innerHeight) * 2 - 1;
  ndc.set(pointer.tx, -pointer.ty);
});
intro.addEventListener('click', (ev) => { if (!ev.target.closest('a')) open(); });
document.getElementById('replayBtn').addEventListener('click', replay);

// Scrolling on past the very end goes back to the laptop (a firm push, so a stray tick at the bottom doesn't).
const atEnd = () => state === 'done' && !window.ovIsOpen && scrollY >= document.documentElement.scrollHeight - innerHeight - 2;
let push = 0, pushT = 0, touchY = null;
const pushOn = (amount) => {
  const now = performance.now();
  if (now - pushT > 400) push = 0;
  pushT = now;
  push += amount;
  if (push > 240) { push = 0; replay(); }
};
addEventListener('wheel', (ev) => { if (ev.deltaY > 0 && atEnd()) pushOn(ev.deltaMode ? ev.deltaY * 40 : ev.deltaY); }, { passive: true });
addEventListener('touchstart', (ev) => { touchY = atEnd() ? ev.touches[0].clientY : null; }, { passive: true });
addEventListener('touchmove', (ev) => { if (touchY !== null && touchY - ev.touches[0].clientY > 90) { touchY = null; replay(); } }, { passive: true });
addEventListener('keydown', (ev) => { if (['ArrowDown', 'PageDown', ' ', 'End'].includes(ev.key) && atEnd() && !ev.target.closest('input, textarea, button')) replay(); });

if (root.classList.contains('intro-on')) {
  history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  intro.hidden = false;
  intro.classList.add('show');
  openBtn.focus({ preventScroll: true });
  setup().catch(bail);
}
