// YAZYAZ — 3D Türkçe hızlı yazma oyunu
(() => {
const T = THREE, G = window.GLYPHS, $ = id => document.getElementById(id);
const TOUCH = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 && !matchMedia('(pointer: fine)').matches;
if (TOUCH) document.body.classList.add('touch');
const Z_START = -36, Z_END = 2.2; // kelimelerin doğduğu ve ekrana çarptığı derinlik
T.ColorManagement.legacyMode = false;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Kelimeler ----------
const WORDS = [...new Set(('kar buz dağ taş toz kum yol göz kol ışık ateş uzay kedi gece ay ses saz çay süt bal '+
'roket lazer bomba savaş zafer kılıç şimşek gölge kanat motor pilot radar hedef nişan kaçış cesur hızlı güçlü '+
'yıldız gezegen fırtına kuyruk yaratık canavar ejderha kartal şahin aslan kaplan yılan örümcek böcek deniz dalga bulut yağmur '+
'orman ağaç çiçek güneş sabah akşam zaman saat dakika saniye klavye ekran kablo sinyal enerji plazma galaksi meteor '+
'yörünge uydu kaptan komutan savunma saldırı kombo puan rekor şampiyon oyuncu bölüm görev ödül hazine '+
'altın gümüş elmas yakut zümrüt büyü iksir kalkan çekirdek patlama kıvılcım fırlatma gökyüzü yıldırım koruma çarpışma '+
'şövalye savaşçı muhafız kahraman tehlike macera keşif sınır kayıp ışınlama kale kule köprü çekiç balta zırh miğfer '+
'volkan buzul çöl vadi nehir göl ada liman gemi yelken pusula harita kitap kalem defter okul masa kapı pencere '+
'şeker çikolata simit börek kahve limon portakal çilek kiraz elma armut üzüm karpuz').split(' ').concat(window.KELIMELER || []))]
  .map(w => w.toLocaleUpperCase('tr')).filter(w => [...w].every(c => G.g[c]));

// ---------- Renk temaları (kombo ile değişir) ----------
const PAL = [
  { at: 0,  bg: 0xe8e0d3, floor: 0xd8cdbd, letter: 0x2a2a2f, key: 0x2c2c31, hemi: 0xfff4e4, gnd: 0xb8a890, sun: 0xffffff, rim: 0,   acc: 0xe3341f, hud: '#1d1d22' },
  { at: 10, bg: 0xe7c2b2, floor: 0xd4a594, letter: 0x2a2124, key: 0x2b2326, hemi: 0xffdccd, gnd: 0xa86f60, sun: 0xffe4d8, rim: .6,  acc: 0xe3341f, hud: '#1d1416' },
  { at: 25, bg: 0x3b1210, floor: 0x2b0b0a, letter: 0xf3e3db, key: 0x211416, hemi: 0x9a3a28, gnd: 0x200606, sun: 0xff9a80, rim: 1.6, acc: 0xff3a1a, hud: '#ffe9e2' },
  { at: 50, bg: 0x2c1640, floor: 0x1c0d2c, letter: 0xf1e7ff, key: 0x1d1426, hemi: 0x7a40c0, gnd: 0x12061e, sun: 0xe2b0ff, rim: 2.2, acc: 0xff3de0, hud: '#f6e8ff' }
];
const palFor = c => { let p = PAL[0]; for (const q of PAL) if (c >= q.at) p = q; return p; };
const cur = { bg: new T.Color(PAL[0].bg), floor: new T.Color(PAL[0].floor), letter: new T.Color(PAL[0].letter), key: new T.Color(PAL[0].key),
  hemi: new T.Color(PAL[0].hemi), gnd: new T.Color(PAL[0].gnd), sun: new T.Color(PAL[0].sun), acc: new T.Color(PAL[0].acc), rim: 0 };
const tmpC = new T.Color();

// ---------- Sahne ----------
const R = new T.WebGLRenderer({ antialias: true });
R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
$('stage').appendChild(R.domElement);
const scene = new T.Scene();
scene.background = cur.bg.clone(); scene.fog = new T.Fog(cur.bg.clone(), 42, 110);
const cam = new T.PerspectiveCamera(52, 1, .1, 300);
const camBase = new T.Vector3(0, 3.9, 10.5), look = new T.Vector3(0, 2.1, -10);
function resize() { const vv = window.visualViewport, w = innerWidth, h = Math.round(vv ? vv.height : innerHeight), a = w / h; R.setSize(w, h); cam.aspect = a;
  document.documentElement.style.setProperty('--vh', h + 'px'); if (TOUCH) scrollTo(0, 0);
  camBase.set(0, 3.9 + Math.max(0, 1.5 - a) * 2.5, 10.5 + Math.max(0, 1.5 - a) * 10); cam.updateProjectionMatrix();
  // ekranın genişliğine göre kelimelerin sığacağı alan
  const hw = Math.tan(26 * Math.PI / 180) * a * (camBase.z - 2.2); HALF = Math.min(6.6, hw * .92); MAXW = Math.min(9, hw * 1.7); }
addEventListener('resize', resize); window.visualViewport && visualViewport.addEventListener('resize', resize);

const hemi = new T.HemisphereLight(cur.hemi, cur.gnd, .95); scene.add(hemi);
const sun = new T.DirectionalLight(0xffffff, 1.35); sun.position.set(7, 16, 10); sun.target.position.set(0, 0, -25);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 40, bottom: -40, near: 1, far: 140 }); sun.shadow.bias = -.0006;
scene.add(sun, sun.target);
const rim = new T.PointLight(0xff3a1a, 0, 80, 1.6); rim.position.set(0, 7, -22); scene.add(rim);

const floorMat = new T.MeshStandardMaterial({ color: cur.floor, roughness: 1 });
const floor = new T.Mesh(new T.PlaneGeometry(400, 400), floorMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
// kalkan çizgisi
const lineMat = new T.MeshBasicMaterial({ color: cur.acc, transparent: true, opacity: .35 });
const shieldLine = new T.Mesh(new T.PlaneGeometry(30, .12), lineMat); shieldLine.rotation.x = -Math.PI / 2; shieldLine.position.set(0, .01, Z_END); scene.add(shieldLine);

// ---------- Harf geometrileri ----------
const SIZE = 2.1;
let capH = 0; for (const c of G.g.H.c) for (let i = 2; i < c.length; i += 2) capH = Math.max(capH, c[i]);
const S = SIZE / capH, gcache = {};
function glyph(ch) {
  if (gcache[ch]) return gcache[ch];
  const g = G.g[ch], sp = new T.ShapePath();
  for (const c of g.c) { const v = c.slice(1).map(n => n * S);
    if (c[0] === 'M') sp.moveTo(v[0], v[1]); else if (c[0] === 'L') sp.lineTo(v[0], v[1]);
    else if (c[0] === 'Q') sp.quadraticCurveTo(v[0], v[1], v[2], v[3]); else if (c[0] === 'C') sp.bezierCurveTo(v[0], v[1], v[2], v[3], v[4], v[5]); }
  const geo = new T.ExtrudeGeometry(sp.toShapes(), { depth: SIZE * .42, curveSegments: 5, bevelEnabled: true, bevelThickness: .05, bevelSize: .035, bevelSegments: 2 });
  geo.computeBoundingBox(); const b = geo.boundingBox;
  geo.translate(-(b.min.x + b.max.x) / 2, 0, -SIZE * .21);
  return gcache[ch] = { geo, adv: g.a * S, w: b.max.x - b.min.x };
}
const matLetter = new T.MeshStandardMaterial({ color: cur.letter, roughness: .55, metalness: .05 });
const matNext = new T.MeshStandardMaterial({ color: cur.letter, roughness: .5, emissive: cur.acc, emissiveIntensity: .9 });
const matChunk = new T.MeshStandardMaterial({ color: cur.letter, roughness: .6 });
const matChunkAcc = new T.MeshStandardMaterial({ color: cur.acc, emissive: cur.acc, emissiveIntensity: .6, roughness: .5 });
// çatlak dokusu: yazılan harf kaybolmaz, üzerinde parlayan çatlaklar belirir
// çatlak dokuları: aynı çatlak deseni iki kez çizilir
//  - map: beyaz zemin, koyu çizgi -> açık renkli harflerde çatlak koyu görünür
//  - emissiveMap: siyah zemin, beyaz çizgi -> koyu harflerde çatlak parlar
function crackTex(seed) {
  let r = seed * 9301 + 49297; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const lines = [];
  const branch = (px, py, ang, len, wdt, depth) => { let pts = [[px, py]];
    for (let k = 0; k < len; k++) { ang += (rnd() - .5) * .9; px += Math.cos(ang) * 9; py += Math.sin(ang) * 9; pts.push([px, py]);
      if (depth < 2 && rnd() < .12) { lines.push([pts, wdt]); pts = [[px, py]]; branch(px, py, ang + (rnd() < .5 ? -1 : 1) * (.6 + rnd() * .6), len * .5 | 0, wdt * .6, depth + 1); } }
    lines.push([pts, wdt]); };
  const cx = 90 + rnd() * 76, cy = 90 + rnd() * 76; for (let k = 0; k < 6; k++) branch(cx, cy, k / 6 * Math.PI * 2 + rnd() * .6, 9 + rnd() * 8 | 0, 5, 0);
  const draw = (bg, fg, extra) => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    x.fillStyle = bg; x.fillRect(0, 0, 256, 256); x.strokeStyle = fg; x.lineCap = 'round'; x.lineJoin = 'round';
    for (const [pts, w] of lines) { x.lineWidth = w + extra; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(.55, .55); t.offset.set(-.25, -.1); return t; };
  const map = draw('#fff', '#1a0a0a', 1.5); map.encoding = T.sRGBEncoding;
  return { map, emis: draw('#000', '#fff', 0) };
}
const crackMats = [1, 2, 3].map(i => { const t = crackTex(i); return new T.MeshStandardMaterial({ color: cur.letter, roughness: .65, map: t.map, emissive: cur.acc, emissiveMap: t.emis, emissiveIntensity: 1.6 }); });
const lum = c => .3 * c.r + .59 * c.g + .11 * c.b; // harf rengi açık mı koyu mu

// ---------- Dokular ----------
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
const smokeTex = canvasTex(128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.55, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); });
const texCache = {};
function comicTex(txt, fill, stroke) {
  const key = txt + fill + stroke; if (texCache[key]) return texCache[key];
  const fs = 150, m = document.createElement('canvas').getContext('2d'); m.font = `${fs}px "Bungee"`;
  const w = Math.ceil(m.measureText(txt).width + fs * .8), h = Math.ceil(fs * 1.6);
  const t = canvasTex(w, h, x => { x.font = `${fs}px "Bungee"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.setTransform(1, 0, -.18, 1, h * .09, 0);
    x.lineWidth = fs * .2; x.strokeStyle = '#140a08'; x.strokeText(txt, w / 2 + 8, h / 2 + 9);
    x.lineWidth = fs * .15; x.strokeStyle = stroke; x.strokeText(txt, w / 2, h / 2);
    x.fillStyle = fill; x.fillText(txt, w / 2, h / 2); });
  return texCache[key] = { t, ar: w / h };
}

// ---------- Klavye ----------
const ROWS = ['QWERTYUIOPĞÜ', 'ASDFGHJKLŞİ', 'ZXCVBNMÖÇ'], KP = .98;
const kb = new T.Group(); kb.position.set(0, 0, 3.1); kb.scale.setScalar(.74); scene.add(kb);
const keys = {}, keyGeo = new T.BoxGeometry(.86, .34, .86), capGeo = new T.PlaneGeometry(.6, .6);
const kbBase = new T.Mesh(new T.BoxGeometry(12.9, .3, 4.5), new T.MeshStandardMaterial({ color: 0x1a1a1e, roughness: .7 }));
kbBase.position.set(0, .15, .45); kbBase.castShadow = kbBase.receiveShadow = true; kb.add(kbBase);
function addKey(ch, x, z, w = 1) {
  const mat = new T.MeshStandardMaterial({ color: cur.key, roughness: .45, emissive: new T.Color(0), emissiveIntensity: 1 });
  const k = new T.Mesh(keyGeo, mat); k.scale.x = w; k.position.set(x, .47, z); k.castShadow = k.receiveShadow = true; kb.add(k);
  if (ch !== ' ') { const lt = canvasTex(128, 128, (x2) => { x2.font = '92px "Bungee"'; x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.fillStyle = '#f2ede6'; x2.fillText(ch, 64, 70); });
    const lab = new T.Mesh(capGeo, new T.MeshBasicMaterial({ map: lt, transparent: true, opacity: .9 })); lab.rotation.x = -Math.PI / 2; lab.position.y = .175; k.add(lab); k.userData.lab = lab; }
  keys[ch] = { m: k, mat, p: 0, bad: 0, hint: 0, x, z };
}
ROWS.forEach((r, ri) => { const off = [0, .3, .75][ri]; [...r].forEach((ch, i) => addKey(ch, (i - 5.5) * KP + off, (ri - 1) * KP)); });
addKey(' ', .3, 2 * KP, 6.4);
function relabel() { // etiketleri font yüklendikten sonra yeniden çiz
  for (const ch in keys) { const lab = keys[ch].m.userData.lab; if (!lab) continue; const t = lab.material.map, x = t.image.getContext('2d');
    x.clearRect(0, 0, 128, 128); x.font = '92px "Bungee"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f2ede6'; x.fillText(ch, 64, 70); t.needsUpdate = true; } }

// ---------- Ses ----------
let ac = null, out = null, NB = null, muted = false;
function A() { ctx(); return muted ? null : ac; }
// Telefonlarda ses kilidini aç: ilk dokunuşta ses motorunu başlat, kısa bir sessiz ses çal.
// iPhone'da sessiz moddayken bile efektler duyulsun diye sessiz bir <audio> döngüsü de çalıyoruz.
let unlocked = false, silentEl = null;
function unlockAudio() {
  if (unlocked) return; ctx(); if (!ac) return;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  try { const b = ac.createBuffer(1, 1, 22050), src = ac.createBufferSource(); src.buffer = b; src.connect(ac.destination); src.start(0); } catch (e) {}
  if (ac.state === 'suspended') ac.resume();
  if (TOUCH && !silentEl) { try { const el = silentEl = new Audio('data:audio/wav;base64,UklGRvQHAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YdAHAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA=='); el.loop = true; el.setAttribute('playsinline', ''); el.play().catch(() => {}); } catch (e) {} }
  if (ac.state === 'running') unlocked = true;
}
for (const ev of ['pointerdown', 'touchend', 'keydown']) addEventListener(ev, unlockAudio, true);
document.addEventListener('visibilitychange', () => { if (!document.hidden && ac && ac.state !== 'running') ac.resume(); });
function ctx() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); const comp = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = 1; out.connect(comp).connect(ac.destination);
  NB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { ac = null; } }
  if (ac && ac.state === 'suspended') ac.resume(); return ac; }
function tone(type, f1, f2, dur, vol, t0 = 0) { const a = A(); if (!a) return; const t = a.currentTime + t0, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + .02); }
function noise(ft, f1, f2, q, dur, vol, t0 = 0) { const a = A(); if (!a) return; const t = a.currentTime + t0, n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  n.buffer = NB; f.type = ft; f.Q.value = q; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  n.connect(f).connect(g).connect(out); n.start(t, Math.random() * .5); n.stop(t + dur + .02); }
function rubble(n, spread, vol) { for (let i = 0; i < n; i++) noise('bandpass', 1400 + Math.random() * 1400, 700, 1, .04 + Math.random() * .04, vol * (.5 + Math.random() * .5), .03 + Math.random() * spread); }
function snap(vol) { noise('highpass', 1600, 900, .7, .02, vol); } // vuruşun önde duyulan ilk "çat" anı
const SFX = {
  key() { tone('sine', 170, 55, .06, .5); noise('bandpass', 1700 + Math.random() * 300, 1100, 1, .022, .22); },
  // harf kırılması: önde net bir çat + tok gövde + çıtırtı + moloz
  crack() { const p = 1 - Math.min(combo, 60) * .003;
    snap(.6);
    tone('sine', 115 * p, 42, .16, .95);
    noise('bandpass', 950 * p, 450, .8, .12, .8);
    noise('lowpass', 2200 * p, 320, .8, .14, .55);
    noise('bandpass', 2600, 1800, 1.2, .05, .3);
    rubble(3, .1, .3); },
  boom(big) { snap(.8); noise('lowpass', big ? 2600 : 2200, 60, .8, big ? .75 : .5, 1); tone('sine', 85, 26, big ? .7 : .45, 1);
    noise('bandpass', 700, 200, .9, .28, .7); rubble(big ? 9 : 6, .3, .32); },
  miss() { tone('square', 120, 70, .12, .14); noise('bandpass', 800, 300, 1, .08, .3); },
  hurt() { snap(.7); noise('lowpass', 1600, 45, .9, .85, 1); tone('sine', 75, 22, .6, 1); rubble(7, .4, .3); },
  up() { [0, .07, .14, .21].forEach((d, i) => tone('triangle', 262 * Math.pow(1.26, i), 266 * Math.pow(1.26, i), .16, .25, d)); },
  clear() { [0, .1, .2, .3, .42].forEach((d, i) => tone('triangle', 196 * Math.pow(1.19, i), 198 * Math.pow(1.19, i), .2, .22, d)); }
};
try { muted = localStorage.getItem('ka-sfx') === '0'; } catch (e) {}
function sfxBtns() { for (const id of ['snd', 'snd2', 'snd3']) $(id).textContent = 'Efekt: ' + (muted ? 'kapalı' : 'açık'); }
for (const id of ['snd', 'snd2', 'snd3']) $(id).onclick = e => { muted = !muted; try { localStorage.setItem('ka-sfx', muted ? '0' : '1'); } catch (er) {} sfxBtns(); e.currentTarget.blur(); };
sfxBtns();

// ---------- Oyun durumu ----------
let state = 'menu', words = [], target = null, chunks = [], puffs = [], pops = [], rings = [], confetti = [];
let score = 0, shownScore = 0, wave = 1, shield = 100, combo = 0, maxCombo = 0, correct = 0, errors = 0, startT = 0;
let toSpawn = 0, spawnT = 0, waveGap = 0, shake = 0, stop = 0, punch = 0, flash = 0, clock = 0;
const waveUsed = new Set();
const pad = (n, l) => String(n).padStart(l, '0');
const box = new T.BoxGeometry(1, 1, 1), plane = new T.PlaneGeometry(.18, .1);

function lenRange(L, short) { return short ? [3, 5] : [Math.min(3 + Math.floor(L / 2), 7), Math.min(4 + L, 11)]; }
function pickWord() {
  if (mode === 'daily') return dailyList[dailyIdx] || null; // günlük: herkese aynı sıra
  // ileri levellerde arada bir (yaklaşık 4'te 1) kısa kelime gelsin
  const L = lv(), short = L >= 5 && Math.random() < .25, [mn, mx] = lenRange(L, short), used = new Set(words.filter(w => !w.dead).map(w => w.text[0]));
  const ok = w => !used.has(w[0]) && !waveUsed.has(w);
  let pool = WORDS.filter(w => w.length >= mn && w.length <= mx && ok(w));
  if (!pool.length) pool = WORDS.filter(ok);
  if (!pool.length) { waveUsed.clear(); pool = WORDS.filter(w => !used.has(w[0])); } // liste tükenirse baştan
  if (!pool.length) return null;
  const w = pool[Math.random() * pool.length | 0]; waveUsed.add(w); return w;
}
const MAX_LV = 12; // zorluk bu levelde tavan yapar
// ---------- Modlar ----------
let mode = 'level', playT = 0, runKills = 0, dailyList = [], dailyIdx = 0, dailyDate = '';
const DAILY_SEC = 60;
// o anki zorluk: level modunda level, sonsuzda her 20 sn'de bir, günlükte 3'ten başlayıp her 12 sn'de bir artar
function lv() { if (mode === 'level') return wave; if (mode === 'endless') return Math.min(MAX_LV, 1 + Math.floor(playT / 20)); return Math.min(MAX_LV, 3 + Math.floor(playT / 12)); }
// Türkiye saatiyle bugünün tarihi (YYYY-AA-GG) ve gece yarısına kalan süre
const todayTR = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
function msToMidnightTR() { const n = Date.now() + 3 * 3600e3, d = new Date(n); d.setUTCHours(24, 0, 0, 0); return d - n; }
const fmtHMS = ms => { const t = Math.max(0, Math.floor(ms / 1000)); return pad(t / 3600 | 0, 2) + ':' + pad((t / 60 | 0) % 60, 2) + ':' + pad(t % 60, 2); };
const fmtMS = sec => (sec / 60 | 0) + ':' + pad(Math.floor(sec % 60), 2);
// tarihe göre hep aynı sayıları veren rastgele üreteç
function seeded(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
function buildDaily(date) {
  const r = seeded('yazyaz-' + date), list = [], used = new Set();
  for (let i = 0; i < 160; i++) {
    const L = Math.min(MAX_LV, 3 + Math.floor(i / 5)), short = L >= 5 && r() < .25, [mn, mx] = lenRange(L, short), recent = list.slice(-3).map(w => w[0]);
    let pool = WORDS.filter(w => w.length >= mn && w.length <= mx && !used.has(w) && !recent.includes(w[0]));
    if (!pool.length) pool = WORDS.filter(w => !used.has(w));
    const w = pool[r() * pool.length | 0]; used.add(w); list.push(w);
  }
  return list;
}
const Daily = {
  key: 'yazyaz-gunluk',
  get() { try { const d = JSON.parse(localStorage.getItem(this.key) || 'null'); return d && d.date === todayTR() ? d : null; } catch (e) { return null; } },
  set(d) { try { localStorage.setItem(this.key, JSON.stringify(d)); } catch (e) {} }
};
const ROWS_Y = [1.0, 3.8]; let MAXW = 9, HALF = 6.6;
function spawnWord() {
  const text = pickWord(); if (!text) return false;
  const gap = SIZE * .05, gs = [...text].map(glyph);
  const raw = gs.reduce((a, g) => a + g.adv, 0) + gap * (gs.length - 1), sc = Math.min(1, MAXW / raw), total = raw * sc;
  // ekranda başka bir kelimeyle üst üste binmeyecek bir yer bul (önce alt sıra, sonra üst sıra)
  let x0 = null, row = 0;
  for (const r of [0, 1]) {
    const lim = Math.max(0, HALF - total / 2);
    for (let t = 0; t < 14 && x0 === null; t++) {
      const c = (Math.random() * 2 - 1) * lim;
      if (!words.some(o => !o.dead && o.row === r && Math.abs(o.x0 - c) < (o.w + total) / 2 + .9)) { x0 = c; row = r; }
    }
    if (x0 !== null) break;
  }
  if (x0 === null) { waveUsed.delete(text); return false; }
  const grp = new T.Group(); let cx = -raw / 2;
  const letters = gs.map(g => { const m = new T.Mesh(g.geo, matLetter); m.castShadow = true; m.position.x = cx + g.adv / 2; cx += g.adv + gap; grp.add(m); return m; });
  grp.scale.setScalar(sc);
  const w = { text, grp, letters, typed: 0, x0, row, sc, z: Z_START, sp: (6.9 + (Math.min(lv(), MAX_LV) - 1) * 1.53) * (Z_END - Z_START) / 72.9 /* level 1 ~10,5 sn, level 12'de ~3 sn ile tavan */, born: 0, ph: Math.random() * 6, kick: 0, jit: 0, w: total, dead: false };
  grp.position.set(x0, ROWS_Y[row], w.z); scene.add(grp); words.push(w); if (mode === 'daily') dailyIdx++; return true;
}
function setTarget(w) {
  if (target) for (const m of target.letters) if (m.material === matNext) m.material = matLetter;
  target = w; if (w && w.typed < w.letters.length) w.letters[w.typed].material = matNext;
}

// ---------- Efektler ----------
const V = new T.Vector3();
function addShake(v) { if (!RM) shake = Math.min(1.4, shake + v); }
// uzaktaki efektleri biraz büyüt; kamera geri çekildiyse (dar ekran) bunu hesaba kat
function fxScale(pos, ref) { return Math.min(2.2, Math.max(1, (pos.distanceTo(camBase) - (camBase.z - 10.5)) / ref)); }
function chunkBurst(pos, n, spd, size, accFrac = .25) {
  const f = fxScale(pos, 18); spd *= f; size *= f;
  for (let i = 0; i < n; i++) {
    const m = new T.Mesh(box, Math.random() < accFrac ? matChunkAcc : matChunk); const s = size * (.35 + Math.random() * .8);
    m.scale.set(s * (.6 + Math.random() * .8), s * (.6 + Math.random() * .8), s * (.6 + Math.random() * .8));
    m.position.set(pos.x + (Math.random() - .5) * SIZE * .7, pos.y + Math.random() * SIZE, pos.z + (Math.random() - .5) * .5);
    m.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); m.castShadow = true; scene.add(m);
    const a = Math.random() * Math.PI * 2;
    chunks.push({ m, vx: Math.cos(a) * spd * (.4 + Math.random()), vy: spd * (.5 + Math.random() * 1.1), vz: spd * (-.35 + Math.random() * .75), rx: (Math.random() - .5) * 14, ry: (Math.random() - .5) * 14, life: 1 + Math.random() * .6, s0: m.scale.clone() });
  }
  while (chunks.length > 450) { const c = chunks.shift(); scene.remove(c.m); }
}
function smoke(pos, n, big = 1) {
  big *= fxScale(pos, 16);
  for (let i = 0; i < n; i++) { const mat = new T.SpriteMaterial({ map: smokeTex, color: 0xffffff, transparent: true, depthWrite: false, opacity: .7 });
    const s = new T.Sprite(mat); s.position.set(pos.x + (Math.random() - .5) * 1.4 * big, pos.y + Math.random() * 1.2 * big, pos.z + .4); scene.add(s);
    puffs.push({ s, mat, life: 0, dur: .5 + Math.random() * .35, s0: (.5 + Math.random() * .6) * big, s1: (1.8 + Math.random() * 1.2) * big, vx: (Math.random() - .5) * 2, vy: .8 + Math.random() }); }
}
function pop(txt, pos, h, fill = '#ffffff', stroke = '#d71e12', dur = .8) {
  h *= fxScale(pos, 14);
  const tx = comicTex(txt, fill, stroke), mat = new T.SpriteMaterial({ map: tx.t, transparent: true, depthTest: false, depthWrite: false });
  mat.rotation = (Math.random() - .5) * .5; const s = new T.Sprite(mat); s.position.copy(pos); s.renderOrder = 10; scene.add(s);
  pops.push({ s, mat, life: 0, dur, h, ar: tx.ar, vy: 1.1 });
}
function ring(pos) { const mat = new T.MeshBasicMaterial({ color: cur.acc, transparent: true, opacity: .9, side: T.DoubleSide, depthWrite: false });
  const m = new T.Mesh(new T.RingGeometry(.85, 1, 48), mat); m.position.copy(pos); m.lookAt(cam.position); scene.add(m); rings.push({ m, mat, life: 0 }); }
function confettiBurst(pos, n) { const cols = [0xff3de0, 0xffffff, 0xb05cff, 0xff8a3d];
  for (let i = 0; i < n; i++) { const m = new T.Mesh(plane, new T.MeshBasicMaterial({ color: cols[i % 4], side: T.DoubleSide }));
    m.position.copy(pos); scene.add(m); const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 7;
    confetti.push({ m, vx: Math.cos(a) * s, vy: 4 + Math.random() * 8, vz: Math.sin(a) * s * .5 + 2, r: (Math.random() - .5) * 20, life: 2.2 }); } }
const HIT = ['ÇAT!', 'KÜT!', 'PAT!', 'TAK!', 'ŞAK!', 'KIRT!', 'ÇIT!'], KILL = ['BUM!', 'GÜM!', 'PAF!', 'ÇATIRT!', 'BAM!'];
const STREAK = { 10: 'SÜPER!', 25: 'ALEV ALEV!', 50: 'DURDURULAMAZ!', 100: 'EFSANE!', 150: 'TANRISAL!' };

function breakLetter(w, i) {
  // harf yerinde kalır, çatlar; küçük parçalar kopar
  const m = w.letters[i]; m.getWorldPosition(V);
  m.material = crackMats[Math.random() * crackMats.length | 0]; m.userData.cr = 1; m.userData.bx = m.position.x;
  m.rotation.z = (Math.random() - .5) * .14; m.position.y = -.05 - Math.random() * .06;
  V.y += SIZE * .4; chunkBurst(V, 3 + Math.min(combo, 40) / 12, 3.2, .2, .5); smoke(V, 1, .55);
  if (combo > 0 && combo % 8 === 0) pop(HIT[Math.random() * HIT.length | 0], popSpot(w), .75, '#ffffff', '#d71e12', .45);
  w.kick = 1; w.z -= .35; SFX.crack(); addShake(.12 + Math.min(combo, 50) * .006); punch = Math.max(punch, .25);
}
// efekt yazılarını kelimenin yanına ve altına koy ki arkadan gelen kelimeleri kapatmasın
function popSpot(w, side = 0) { const s = side || (Math.random() < .5 ? -1 : 1);
  return new T.Vector3(w.grp.position.x + s * (w.w / 2 + 1.1), Math.max(.6, w.grp.position.y - .2), w.grp.position.z + .5); }
function killWord(w, good) {
  w.dead = true; V.set(w.grp.position.x, w.grp.position.y + SIZE * .5, w.grp.position.z);
  // bütün harfler duvar gibi parçalanır
  for (const m of w.letters) { m.getWorldPosition(V); V.y += SIZE * .1; chunkBurst(V, good ? 11 : 9, 7, .42, good ? .4 : .6); }
  V.set(w.grp.position.x, w.grp.position.y + SIZE * .5, w.grp.position.z);
  chunkBurst(V, good ? 8 : 20, 8, .45, .4); smoke(V, good ? 6 : 9, 1.6); ring(V);
  const big = w.text.length >= 7 || combo >= 25;
  if (good) { runKills++; const mult = 1 + Math.floor(combo / 10), p = w.text.length * 10 * mult; score += p;
    const side = Math.random() < .5 ? -1 : 1;
    pop(KILL[Math.random() * KILL.length | 0], popSpot(w, side), big ? 1.5 : 1.2, '#ffffff', '#d71e12', .6);
    pop('+' + p, popSpot(w, -side), .7, '#ff4a2a', '#ffffff', .6);
    if (combo >= 50) confettiBurst(V, 40); stop = big ? .1 : .06; punch = 1; addShake(big ? .9 : .55); SFX.boom(big);
  } else { stop = .14; punch = 1.4; addShake(1.4); SFX.hurt(); pop('AH!', popSpot(w), 1.4, '#ffffff', '#222', .7); }
  scene.remove(w.grp); if (target === w) target = null;
  // ekranda başka kelime kalmadıysa sıradaki hemen gelsin
  if (state === 'play' && toSpawn > 0 && !words.some(o => !o.dead)) spawnT = Math.min(spawnT, .1);
}

// ---------- Yazma ----------
function pressKey(ch, ok) { const k = keys[ch]; if (!k) return; if (ok) k.p = 1; else k.bad = 1; }
function onKey(raw) {
  if (state !== 'play') return; A();
  const K = raw.toLocaleUpperCase('tr');
  if (!target) { const c = words.filter(w => !w.dead && w.text[w.typed] === K).sort((a, b) => b.z - a.z); if (c.length) setTarget(c[0]); }
  if (target && target.text[target.typed] === K) {
    pressKey(K, true); SFX.key(); correct++; combo++; maxCombo = Math.max(maxCombo, combo);
    const mult = 1 + Math.floor(combo / 10); score += 5 * mult;
    const w = target; breakLetter(w, w.typed); w.typed++;
    if (w.typed >= w.letters.length) killWord(w, true); else { w.letters[w.typed].material = matNext; }
    if (STREAK[combo]) { banner(STREAK[combo], 'small'); SFX.up(); addShake(.4); }
    $('combo').classList.remove('bump'); void $('combo').offsetWidth; $('combo').classList.add('bump');
  } else {
    pressKey(K, false); SFX.miss(); errors++; combo = 0; flash = .5; addShake(.25); if (target) target.jit = 1;
  }
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (!$('board').hidden) { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); closeBoard(); } return; }
  if (e.key === 'Escape') { e.preventDefault(); if (state === 'play') pause(); else if (state === 'pause') resume(); return; }
  if (state === 'pause') { if (e.key === 'Enter') { e.preventDefault(); resume(); } return; }
  if (state !== 'play') { if (e.key === 'Enter') { e.preventDefault(); if (state === 'over' && mode === 'daily') $('overMenu').click(); else if (!$('over').hidden) $('again').click(); else start('level'); } return; }
  if (e.key === 'Backspace') { if (e.target !== kin) e.preventDefault(); setTarget(null); return; }
  if (e.target === kin) return; // mobilde harfler yazı kutusundan okunur
  if (e.key.length === 1 && e.key !== ' ') { e.preventDefault(); onKey(e.key); }
});

// ---------- Mobil: telefonun kendi klavyesi ----------
const kin = $('kin');
let kprev = '', composing = false;
function mobileKeys() { if (!TOUCH) return; kin.value = ''; kprev = ''; kin.focus({ preventScroll: true }); }
kin.addEventListener('compositionstart', () => { composing = true; });
kin.addEventListener('compositionend', () => { composing = false; setTimeout(() => { if (!composing) { kin.value = ''; kprev = ''; } }, 0); });
kin.addEventListener('input', () => {
  const v = kin.value, add = v.startsWith(kprev) ? v.slice(kprev.length) : (v.length > kprev.length ? v.slice(-1) : '');
  kprev = v; for (const ch of add) if (ch.trim()) onKey(ch);
  if (!composing && v.length > 24) { kin.value = ''; kprev = ''; }
});
kin.addEventListener('blur', () => { if (TOUCH && state === 'play') pause(); }); // klavye kapanınca oyun durur
if (TOUCH) { kb.visible = false; R.domElement.addEventListener('pointerdown', () => { if (state === 'play') mobileKeys(); }); }

// ---------- Akış ----------
let bannerT = 0;
function banner(txt, cls = '') { const b = $('banner'); b.textContent = txt; b.className = ''; void b.offsetWidth; b.className = 'show ' + cls;
  // animasyonu kapalı bilgisayarlarda (Windows'ta "Animasyon efektleri" kapalıyken) yazı ekranda kalmasın: süre dolunca kesin kaldır
  clearTimeout(bannerT); bannerT = setTimeout(() => { b.className = ''; }, 1700); }
function startWave(n) { wave = n; waveUsed.clear(); toSpawn = 6 + n; spawnT = 1.6; waveGap = 0; banner('LEVEL ' + n); $('wave').textContent = n; }
function start(m = mode) {
  if (m === 'daily' && Daily.get()) { showMenu(); return; } // günlük: günde tek hak
  mode = m; A(); for (const w of words) scene.remove(w.grp); words = []; target = null;
  score = shownScore = 0; shield = 100; combo = maxCombo = correct = errors = 0; startT = performance.now(); playT = 0; runKills = 0;
  state = 'play'; $('menu').hidden = true; $('over').hidden = true;
  if (mode === 'level') { $('waveLbl').textContent = 'LEVEL'; startWave(1); }
  else {
    wave = 1; waveUsed.clear(); toSpawn = Infinity; spawnT = 1.2; waveGap = 0;
    if (mode === 'daily') { dailyDate = todayTR(); dailyList = buildDaily(dailyDate); dailyIdx = 0; saveDailyProgress(); $('waveLbl').textContent = 'KALAN'; banner('GÜNLÜK · 60 SN'); }
    else { $('waveLbl').textContent = 'SÜRE'; banner('SONSUZ'); }
  }
  mobileKeys();
}
function saveDailyProgress(done = false) {
  const min = Math.max(1 / 60, playT / 60);
  Daily.set({ date: dailyDate, score, kills: runKills, wpm: Math.round(correct / 5 / min), acc: Math.round(100 * correct / Math.max(1, correct + errors)), combo: maxCombo, done });
}
// ---------- Skor tablosu (şimdilik bu bilgisayarda; ileride sunucuya bağlanacak) ----------
const Scores = {
  keys: { level: 'ka3d-scores', endless: 'yazyaz-sonsuz' },
  async top(m) { try { const l = JSON.parse(localStorage.getItem(this.keys[m]) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } },
  async add(m, entry) { const l = await this.top(m); l.push(entry); l.sort((a, b) => b.score - a.score); const t = l.slice(0, 10);
    try { localStorage.setItem(this.keys[m], JSON.stringify(t)); } catch (e) {} return t; }
};
const qualifies = (l, sc) => sc > 0 && (l.length < 10 || sc > l[l.length - 1].score);
// ---------- Ortak skor tablosu (Supabase) ----------
// Bu anahtar herkese açık "publishable" anahtardır; tabloda sadece okuma ve ekleme izni var (RLS).
const SB_URL = 'https://njeyszvhbgprummzjzds.supabase.co', SB_KEY = 'sb_publishable_KMhBWU2GLJXbycCLvAXu-A_ebs14aqx';
let online = true;
const Online = {
  async top(m, day) {
    let q = `${SB_URL}/rest/v1/scores?select=id,name,score,level,time_s,wpm,acc,combo&mode=eq.${m}&order=score.desc,created_at.asc&limit=10`;
    if (m === 'daily') q += `&day=eq.${day}`;
    const r = await fetch(q, { headers: { apikey: SB_KEY } }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json();
  },
  async add(row) {
    const r = await fetch(`${SB_URL}/rest/v1/scores`, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=representation' }, body: JSON.stringify(row) });
    if (!r.ok) throw new Error('HTTP ' + r.status); return r.json();
  }
};
// önce sunucudan dene; bağlantı yoksa bu cihazdaki tabloya düş
async function fetchTop(m) {
  try { const rows = await Online.top(m, todayTR()); online = true; return rows; }
  catch (e) { online = false; return m === 'daily' ? [] : (await Scores.top(m)).map(e => ({ ...e, level: e.wave, time_s: e.time })); }
}
async function submitScore(m, row) {
  try { const r = await Online.add(row); online = true; return r[0] && r[0].id; }
  catch (e) { online = false; if (m === 'daily') return null;
    const id = 'l' + Date.now(); await Scores.add(m, { id, name: row.name, score: row.score, wave: row.level, time: row.time_s, wpm: row.wpm, acc: row.acc, combo: row.combo }); return id; }
}
const netText = () => online ? 'Herkesin skorları · ilk 10' : 'Sunucuya ulaşılamadı: skorlar bu cihazda tutuluyor';
const C4 = { level: 'Level', endless: 'Süre', daily: 'Doğr.' };
function renderBoard(tbody, list, m, hiId) {
  tbody.closest('table').querySelector('.c4').textContent = C4[m];
  tbody.textContent = '';
  if (list === null) { const td = tbody.insertRow().insertCell(); td.colSpan = 5; td.className = 'empty'; td.textContent = 'Yükleniyor…'; return; }
  if (!list.length) { const td = tbody.insertRow().insertCell(); td.colSpan = 5; td.className = 'empty'; td.textContent = 'Henüz skor yok. İlk sen ol!'; return; }
  list.forEach((e, i) => { const tr = tbody.insertRow(); if (hiId != null && e.id === hiId) tr.className = 'me';
    const c4 = m === 'endless' ? fmtMS(e.time_s || 0) : m === 'daily' ? '%' + (e.acc ?? 0) : (e.level ?? '');
    [i + 1, e.name, pad(e.score, 5), c4, e.wpm ?? ''].forEach(v => { tr.insertCell().textContent = String(v); }); });
}
let lastRun = null;
async function gameOver(reason = 'shield') {
  if (state === 'over') return;
  state = 'over'; for (const w of words) if (!w.dead) { if (reason === 'time') { w.dead = true; w.grp.getWorldPosition(V); chunkBurst(V, 10, 5, .35); scene.remove(w.grp); } else killWord(w, false); }
  target = null; if (reason === 'time') { SFX.clear(); banner('SÜRE BİTTİ!', 'good'); }
  const min = Math.max(1 / 60, playT / 60), wpm = Math.min(300, Math.round(correct / 5 / min)), acc = Math.round(100 * correct / Math.max(1, correct + errors));
  lastRun = { mode, score, level: mode === 'level' ? wave : null, time_s: Math.round(Math.min(playT, mode === 'daily' ? DAILY_SEC : 36000)), wpm, acc, combo: Math.min(100000, maxCombo), day: mode === 'daily' ? dailyDate : null };
  $('overTitle').innerHTML = reason === 'time' ? 'SÜRE<br>BİTTİ' : 'OYUN<br>BİTTİ';
  $('fs').textContent = pad(score, 5); $('fw').textContent = wpm; $('fa').textContent = '%' + acc; $('fc').textContent = 'x' + maxCombo;
  const daily = mode === 'daily'; $('dailyBox').hidden = !daily; $('again').hidden = daily; $('entry').hidden = true;
  renderBoard($('overBoard'), null, mode); $('overNote').textContent = '';
  if (daily) {
    saveDailyProgress(true);
    $('fbL').textContent = 'Kelime'; $('fb').textContent = runKills; $('fvL').textContent = 'Süre'; $('fv').textContent = fmtMS(Math.min(playT, DAILY_SEC));
    const d = new Date(dailyDate + 'T12:00:00Z').toLocaleDateString('tr-TR');
    $('share').textContent = `YAZYAZ Günlük · ${d}\n⚡ ${score} puan · ${runKills} kelime\n⌨️ ${wpm} kelime/dk · %${acc} doğruluk\nyazyaz.cihang.dev`;
  } else { $('fvL').textContent = mode === 'endless' ? 'Süre' : 'Level'; $('fv').textContent = mode === 'endless' ? fmtMS(playT) : wave; $('fbL').textContent = 'Rekor'; $('fb').textContent = pad(score, 5); }
  setTimeout(() => { $('over').hidden = false; $(daily ? 'copyShare' : 'again').focus(); }, 900);
  const list = await fetchTop(mode); if (state !== 'over') return;
  if (!daily) $('fb').textContent = pad(Math.max(score, list[0] ? list[0].score : 0), 5);
  const dd = daily ? Daily.get() : null, q = qualifies(list, score) && !(dd && dd.submitted) && (online || !daily);
  $('entryMsg').textContent = daily ? 'Günlük sıralamaya girdin! İsmini yaz:' : "İlk 10'a girdin! İsmini yaz:";
  $('entry').hidden = !q; renderBoard($('overBoard'), list, mode); $('overNote').textContent = netText();
  if (q) { let nm = ''; try { nm = localStorage.getItem('ka-name') || ''; } catch (e) {} $('pname').value = nm; setTimeout(() => $('pname').focus(), 950); }
}
let saving = false;
async function saveName() {
  if (!lastRun || $('entry').hidden || saving) return; saving = true; $('save').disabled = true;
  const name = ($('pname').value.trim() || 'İsimsiz').slice(0, 14); try { localStorage.setItem('ka-name', name); } catch (e) {}
  const m = lastRun.mode, id = await submitScore(m, { ...lastRun, name });
  if (m === 'daily') { const d = Daily.get(); if (d) { d.submitted = true; Daily.set(d); } }
  $('entry').hidden = true; renderBoard($('overBoard'), await fetchTop(m), m, id); $('overNote').textContent = netText();
  saving = false; $('save').disabled = false; (m === 'daily' ? $('overMenu') : $('again')).focus();
}
$('save').onclick = saveName;
$('pname').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); saveName(); } e.stopPropagation(); });
let boardMode = 'level';
async function openBoard(m = boardMode) { boardMode = m; renderBoard($('boardBody'), null, m); $('boardNote').textContent = '';
  fetchTop(m).then(l => { if (boardMode === m) { renderBoard($('boardBody'), l, m); $('boardNote').textContent = netText() + (m === 'daily' ? ' · bugün' : ''); } });
  for (const b of document.querySelectorAll('.tab')) b.classList.toggle('on', b.dataset.m === m); $('menu').hidden = true; $('board').hidden = false; $('back').focus(); }
function closeBoard() { $('board').hidden = true; showMenu(); }
for (const b of document.querySelectorAll('.tab')) b.onclick = () => openBoard(b.dataset.m);
$('showBoard').onclick = () => openBoard(); $('back').onclick = closeBoard;
$('start').onclick = () => start('level'); $('mEndless').onclick = () => start('endless'); $('mDaily').onclick = () => start('daily');
$('again').onclick = () => start(mode); $('overMenu').onclick = () => { $('over').hidden = true; for (const w of words) scene.remove(w.grp); words = []; state = 'menu'; showMenu(); };
$('again').addEventListener('click', () => { if (!$('entry').hidden) saveName(); }, true);
$('overMenu').addEventListener('click', () => { if (!$('entry').hidden) saveName(); }, true);
$('copyShare').onclick = async () => { const t = $('share').textContent; let ok = false;
  try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { const r = document.createRange(); r.selectNodeContents($('share')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); try { ok = document.execCommand('copy'); } catch (er) {} }
  $('copyShare').textContent = ok ? 'KOPYALANDI ✓' : 'Seçip kopyala'; };
// ana menü ve günlük durum
function showMenu() { $('menu').hidden = false; refreshDaily(); $('start').focus(); }
function refreshDaily() {
  const d = Daily.get(), btn = $('mDaily'); btn.disabled = !!d; btn.textContent = d ? 'GÜNLÜK ✓' : 'GÜNLÜK';
  $('dailyStat').textContent = d ? `Bugünkü skorun: ${d.score} · Yeni günlük ${fmtHMS(msToMidnightTR())} sonra` : '60 saniye · günde tek hak · her gece 00:00’da yenilenir';
  if (!$('over').hidden) $('nextDaily').textContent = 'Yeni günlük ' + fmtHMS(msToMidnightTR()) + ' sonra';
}
setInterval(() => { if (!$('menu').hidden || !$('over').hidden) refreshDaily(); }, 1000);
refreshDaily();
let pausedAt = 0;
function pause() { state = 'pause'; pausedAt = performance.now(); $('pause').hidden = false; }
function resume() { state = 'play'; startT += performance.now() - pausedAt; $('pause').hidden = true; mobileKeys(); }
$('pauseBtn').onclick = () => { if (state === 'play') pause(); };
$('resume').onclick = resume; $('tomenu').onclick = () => { if (mode === 'daily') saveDailyProgress(true); for (const w of words) scene.remove(w.grp); words = []; target = null; state = 'menu'; $('pause').hidden = true; showMenu(); };
addEventListener('blur', () => { if (state === 'play') pause(); });


// ---------- Güncelleme ----------
const ease = (a, b, k) => a + (b - a) * k;
function update(dt, rdt) {
  clock += dt;
  if (state === 'play') {
    playT += rdt;
    if (mode === 'daily') { if (Math.floor(playT) !== Math.floor(playT - rdt)) saveDailyProgress(); if (playT >= DAILY_SEC) { gameOver('time'); return; } }
    if (toSpawn > 0) { spawnT -= dt; if (spawnT <= 0 && spawnWord()) { toSpawn--; spawnT = Math.max(.85, 2.7 - Math.min(lv(), MAX_LV) * .16) * (.75 + Math.random() * .5); } }
    else if (mode === 'level' && !words.some(w => !w.dead)) { if (waveGap === 0) { waveGap = 2.4; banner('BÖLÜM TAMAMLANDI!', 'good'); SFX.clear(); shield = Math.min(100, shield + 25); } else if ((waveGap -= dt) <= 0) startWave(wave + 1); }
  }
  for (const w of words) { if (w.dead) continue;
    w.z += w.sp * dt * (state === 'play' ? 1 : 0); w.born = Math.min(1, w.born + dt * 7);
    w.kick = Math.max(0, w.kick - dt * 6); w.jit = Math.max(0, w.jit - dt * 4);
    w.grp.position.set(w.x0 + Math.sin(clock * 40) * w.jit * .25, ROWS_Y[w.row] + Math.sin(clock * 2 + w.ph) * .15, w.z);
    w.grp.scale.setScalar(w.sc * (1 + w.kick * .08) * (1 - Math.pow(1 - w.born, 3)));
    for (const m of w.letters) if (m.userData.cr > 0) { m.userData.cr = Math.max(0, m.userData.cr - dt * 5); m.position.x = m.userData.bx + Math.sin(clock * 70) * m.userData.cr * .07; } w.grp.rotation.y = Math.sin(clock * 1.3 + w.ph) * .06 - w.grp.position.x * .015;
    if (state === 'play' && w.z > Z_END) { const dmg = 12 + w.text.length * 2; killWord(w, false); combo = 0; shield -= dmg; flash = 1; lineMat.opacity = 1; if (shield <= 0) { shield = 0; gameOver('shield'); } }
  }
  words = words.filter(w => !w.dead);
  for (const c of chunks) { c.life -= dt; c.vy -= 22 * dt; c.m.position.x += c.vx * dt; c.m.position.y += c.vy * dt; c.m.position.z += c.vz * dt;
    if (c.m.position.y < c.m.scale.y * .5) { c.m.position.y = c.m.scale.y * .5; c.vy *= -.35; c.vx *= .7; c.vz *= .7; c.rx *= .6; c.ry *= .6; }
    c.m.rotation.x += c.rx * dt; c.m.rotation.y += c.ry * dt; if (c.life < .5) c.m.scale.copy(c.s0).multiplyScalar(Math.max(0, c.life / .5)); if (c.life <= 0) scene.remove(c.m); }
  chunks = chunks.filter(c => c.life > 0);
  for (const p of puffs) { p.life += dt; const k = p.life / p.dur; p.s.scale.setScalar(ease(p.s0, p.s1, 1 - Math.pow(1 - Math.min(k, 1), 3))); p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.mat.opacity = .7 * (1 - k); if (k >= 1) { scene.remove(p.s); p.mat.dispose(); } }
  puffs = puffs.filter(p => p.life < p.dur);
  for (const p of pops) { p.life += rdt; const k = p.life / p.dur, a = Math.min(1, p.life / .12), sc = p.h * (p.life < .12 ? .3 + .85 * Math.sin(a * Math.PI * .5) : 1 + .15 * (1 - Math.min(1, (p.life - .12) / .15)));
    p.s.scale.set(sc * p.ar, sc, 1); p.s.position.y += p.vy * rdt; p.mat.opacity = k > .6 ? 1 - (k - .6) / .4 : 1; if (k >= 1) { scene.remove(p.s); p.mat.dispose(); } }
  pops = pops.filter(p => p.life < p.dur);
  for (const r of rings) { r.life += dt; const k = r.life / .45; r.m.scale.setScalar(1 + k * 6); r.mat.opacity = .9 * (1 - k); if (k >= 1) { scene.remove(r.m); r.m.geometry.dispose(); r.mat.dispose(); } }
  rings = rings.filter(r => r.life < .45);
  for (const c of confetti) { c.life -= dt; c.vy -= 9 * dt; c.vx *= .985; c.m.position.x += c.vx * dt; c.m.position.y += c.vy * dt; c.m.position.z += c.vz * dt; c.m.rotation.x += c.r * dt; c.m.rotation.y += c.r * .7 * dt; if (c.life <= 0 || c.m.position.y < 0) { scene.remove(c.m); c.m.material.dispose(); c.life = 0; } }
  confetti = confetti.filter(c => c.life > 0);
  // klavye
  const nextCh = target && target.typed < target.text.length ? target.text[target.typed] : null;
  for (const ch in keys) { const k = keys[ch]; k.p = Math.max(0, k.p - rdt * 5); k.bad = Math.max(0, k.bad - rdt * 4);
    k.hint = ease(k.hint, ch === nextCh ? 1 : 0, Math.min(1, rdt * 12));
    k.m.position.y = .47 - .14 * Math.max(k.p, k.bad);
    k.mat.color.copy(cur.key).lerp(cur.acc, k.p * .85);
    k.mat.emissive.copy(cur.acc).multiplyScalar(k.p * .9 + k.hint * (.22 + .12 * Math.sin(clock * 8)));
    if (k.bad > 0) k.mat.color.lerp(tmpC.set(0x8a8a90), k.bad * .8); }
  kb.position.x = Math.sin(clock * 60) * flash * .06;
}

function applyPalette(rdt) {
  const p = palFor(combo), k = 1 - Math.exp(-rdt * 3);
  cur.bg.lerp(tmpC.set(p.bg), k); cur.floor.lerp(tmpC.set(p.floor), k); cur.letter.lerp(tmpC.set(p.letter), k); cur.key.lerp(tmpC.set(p.key), k);
  cur.hemi.lerp(tmpC.set(p.hemi), k); cur.gnd.lerp(tmpC.set(p.gnd), k); cur.sun.lerp(tmpC.set(p.sun), k); cur.acc.lerp(tmpC.set(p.acc), k); cur.rim = ease(cur.rim, p.rim, k);
  scene.background.copy(cur.bg); scene.fog.color.copy(cur.bg); floorMat.color.copy(cur.floor);
  matLetter.color.copy(cur.letter);
  // sıradaki harf: her sahnede belli olsun diye vurgu renginin kendisi, hafif nabız gibi parlar
  matNext.color.copy(cur.acc); matNext.emissive.copy(cur.acc); matNext.emissiveIntensity = .25 + .2 * Math.sin(clock * 9);
  matChunk.color.copy(cur.letter); matChunkAcc.color.copy(cur.acc); matChunkAcc.emissive.copy(cur.acc);
  // çatlamış harf: vurgu rengine doğru boyanır; açık harflerde çatlaklar koyu çizgi, koyu harflerde parlayan çizgi
  const light = Math.min(1, Math.max(0, (lum(cur.letter) - .15) / .5));
  for (const cm of crackMats) { cm.color.copy(cur.letter).lerp(cur.acc, .12 + light * .23); cm.emissive.copy(cur.acc); cm.emissiveIntensity = 1.6 - light * 1.3; }
  hemi.color.copy(cur.hemi); hemi.groundColor.copy(cur.gnd); sun.color.copy(cur.sun); rim.color.copy(cur.acc); rim.intensity = cur.rim * 2.2;
  lineMat.color.copy(cur.acc); lineMat.opacity = ease(lineMat.opacity, .3 + .1 * Math.sin(clock * 3), Math.min(1, rdt * 3));
  document.documentElement.style.setProperty('--hud', p.hud);
}

// ---------- HUD ----------
function hud(rdt) {
  shownScore = score - shownScore < 2 ? score : Math.round(ease(shownScore, score, Math.min(1, rdt * 12)));
  $('score').textContent = pad(shownScore, 5); $('combo').textContent = 'x' + combo; $('combo').style.opacity = combo > 1 ? 1 : .35;
  const accN = correct + errors ? Math.round(100 * correct / (correct + errors)) : 100; $('acc').textContent = '%' + accN; $('accBox').classList.toggle('low', accN < 85);
  if (state === 'play' || state === 'pause') {
    if (mode === 'endless') $('wave').textContent = fmtMS(playT);
    else if (mode === 'daily') { const left = Math.max(0, Math.ceil(DAILY_SEC - playT)); $('wave').textContent = left; $('wave').classList.toggle('hot', left <= 10); }
    else $('wave').classList.remove('hot');
  }
  $('shield').style.width = shield + '%'; $('shield').classList.toggle('low', shield <= 30);
  $('flash').style.opacity = flash * .45;
}

// ---------- Döngü ----------
let last = performance.now();
function frame(now) {
  const rdt = Math.min(.05, (now - last) / 1000); last = now; let dt = rdt; if (stop > 0) { stop -= rdt; dt = 0; }
  if (state !== 'pause') { update(dt, rdt); applyPalette(rdt); hud(rdt); }
  shake *= Math.exp(-rdt * 7); if (shake < .002) shake = 0; punch *= Math.exp(-rdt * 9); flash = Math.max(0, flash - rdt * 2.5);
  const s = shake * shake * 1.2;
  cam.position.set(camBase.x + (Math.random() - .5) * s, camBase.y + (Math.random() - .5) * s, camBase.z + (Math.random() - .5) * s * .5);
  cam.lookAt(look); cam.rotateZ((Math.random() - .5) * s * .05);
  cam.fov = 52 - punch * 2.2; cam.updateProjectionMatrix();
  R.render(scene, cam); requestAnimationFrame(frame);
}
resize(); requestAnimationFrame(frame);
// menüde arka planda süzülen birkaç kelime
for (let i = 0; i < 3; i++) if (spawnWord()) { const w = words[words.length - 1]; w.z = -30 + i * 9; w.born = 1; }
window.__ka = () => words.filter(w => !w.dead).sort((a, b) => b.z - a.z).map(w => [w.text.slice(w.typed), w.z]);
document.fonts && document.fonts.load('92px "Bungee"', 'ĞŞİÇÖÜ').then(() => { relabel(); for (const k in texCache) delete texCache[k]; });
})();
