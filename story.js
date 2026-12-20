/* MAXIS — scroll-driven 3D cleaning story + 3D "choose your robot" stage. Needs THREE (r128). */
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lang = () => document.documentElement.lang || 'fr';

let glOK = !!window.THREE;
if (glOK) { try { const c = document.createElement('canvas'); glOK = !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { glOK = false; } }
if (!glOK) { document.body.classList.add('nogl'); }

/* ---------- shared robot builders ---------- */
function mat(c, o = {}) { return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .45, metalness: .05 }, o)); }
function brush() {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.11, .004, .006), mat(0x222222)); b.rotation.y = i * Math.PI * 2 / 3; b.position.x = 0; g.add(b); }
  return g;
}
function homeRobot(body = 0xf4f4f2) {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(.17, .172, .075, 64), mat(body, { roughness: .3 }));
  shell.position.y = .0475; shell.castShadow = true; g.add(shell);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(.163, .17, .006, 64), mat(0xe6e6e3, { roughness: .2 }));
  top.position.y = .088; g.add(top);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(.1725, .1725, .022, 64, 1, true, -.9, 1.8), mat(0x1d2433, { roughness: .25 }));
  band.position.y = .045; band.rotation.y = Math.PI / 2; g.add(band);
  const tur = new THREE.Mesh(new THREE.CylinderGeometry(.045, .048, .025, 40), mat(0xdedfdc, { roughness: .2, metalness: .3 }));
  tur.position.set(.06, .1, 0); tur.castShadow = true; g.add(tur);
  const led = new THREE.Mesh(new THREE.TorusGeometry(.045, .004, 8, 48), new THREE.MeshBasicMaterial({ color: 0x3fd6e8 }));
  led.rotation.x = Math.PI / 2; led.position.set(.06, .113, 0); g.add(led);
  const glow = new THREE.Mesh(new THREE.RingGeometry(.172, .2, 64), new THREE.MeshBasicMaterial({ color: 0x3fd6e8, transparent: true, opacity: .0, side: THREE.DoubleSide }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = .004; g.add(glow);
  const b1 = brush(), b2 = brush(); b1.position.set(.12, .006, .1); b2.position.set(.12, .006, -.1); g.add(b1, b2);
  g.userData = { led, glow, brushes: [b1, b2] };
  return g;
}
function station() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(.42, .02, .44), mat(0xe9e9e6, { roughness: .35 })); base.position.set(0, .01, 0); base.receiveShadow = true; g.add(base);
  const tower = new THREE.Mesh(new THREE.BoxGeometry(.36, .44, .2), mat(0xf6f6f4, { roughness: .3 })); tower.position.set(-.13, .24, 0); tower.castShadow = true; g.add(tower);
  const win = new THREE.Mesh(new THREE.BoxGeometry(.005, .16, .12), mat(0x2a3346, { roughness: .1, metalness: .4 })); win.position.set(.051, .3, 0); g.add(win);
  const lite = new THREE.Mesh(new THREE.BoxGeometry(.006, .012, .08), new THREE.MeshBasicMaterial({ color: 0x3fd6e8 })); lite.position.set(.052, .44, 0); g.add(lite);
  // rotate so tower is behind the robot when robot faces +x
  return g;
}
function proRobot() {
  const g = new THREE.Group(), dk = mat(0x2b303b, { roughness: .35, metalness: .2 }), dk2 = mat(0x1b1f27, { roughness: .5 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(.78, .5, .6), dk); body.position.y = .33; body.castShadow = true; g.add(body);
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .5, 48, 1, false, -Math.PI / 2, Math.PI), dk); nose.position.set(.39, .33, 0); nose.castShadow = true; g.add(nose);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(.7, .06, .54), dk2); lid.position.y = .61; g.add(lid);
  const sensor = new THREE.Mesh(new THREE.CylinderGeometry(.07, .08, .09, 40), mat(0x30384a, { roughness: .2, metalness: .5 })); sensor.position.set(.3, .68, 0); g.add(sensor);
  const lidar = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .05, 40), mat(0x3a6aa8, { roughness: .1, metalness: .6 })); lidar.position.set(.3, .75, 0); g.add(lidar);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(.02, .03, .34), new THREE.MeshBasicMaterial({ color: 0xffffff })); bar.position.set(.69, .36, 0); g.add(bar);
  const vent = new THREE.Mesh(new THREE.BoxGeometry(.02, .05, .2), dk2); vent.position.set(.69, .24, 0); g.add(vent);
  const cam = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .02, 24), mat(0x0e1118, { roughness: .1 })); cam.rotation.z = Math.PI / 2; cam.position.set(.69, .48, 0); g.add(cam);
  const led = new THREE.Mesh(new THREE.BoxGeometry(.01, .012, .62), new THREE.MeshBasicMaterial({ color: 0x3fd6e8 })); led.position.set(.0, .585, 0); g.add(led);
  [[-.25, .31], [-.25, -.31], [.25, .31], [.25, -.31]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .05, 24), dk2); w.rotation.x = Math.PI / 2; w.position.set(x, .08, z); g.add(w); });
  const brushes = [];
  [.2, -.2].forEach(z => { const b = new THREE.Group(); for (let i = 0; i < 24; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(.2, .006, .006), mat(0x15171c)); s.rotation.y = i * Math.PI / 12; s.position.y = .01; b.add(s); } b.position.set(.62, .02, z); g.add(b); brushes.push(b); });
  g.userData = { brushes };
  return g;
}

/* ================= STORY ================= */
function initStory() {
  const cv = $('#gl'), sec = $('#top'), pin = sec.querySelector('.stk');
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio, 1.6)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .92;
  const S = new THREE.Scene(); S.background = new THREE.Color(0xdcd6cc); S.fog = new THREE.Fog(0xdcd6cc, 12, 22);
  const cam = new THREE.PerspectiveCamera(40, 1, .05, 60);

  S.add(new THREE.HemisphereLight(0xffffff, 0xd8cfc0, .75));
  const sun = new THREE.DirectionalLight(0xfff3e2, 1.15); sun.position.set(3.5, 6, 4); sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -4.5, right: 4.5, top: 4, bottom: -4, near: .5, far: 20 }); sun.shadow.bias = -.0004; sun.shadow.radius = 4; S.add(sun);
  const fill = new THREE.PointLight(0xcfe9ff, .35, 12); fill.position.set(-2, 2.2, 2); S.add(fill);

  const W = 6.4, D = 5, PX = 160; // floor meters, px per meter for textures
  // wood floor texture
  const fc = document.createElement('canvas'); fc.width = W * PX; fc.height = D * PX; const fx = fc.getContext('2d');
  fx.fillStyle = '#cfae86'; fx.fillRect(0, 0, fc.width, fc.height);
  const ph = .19 * PX;
  for (let r = 0; r * ph < fc.height; r++) { let x = -(r * 97 % 400); while (x < fc.width) { const len = (1.1 + ((r * 31 + x) % 7) / 6) * PX; const l = 72 + ((r * 13 + Math.floor(x)) % 9) - 4; fx.fillStyle = `hsl(32,38%,${l}%)`; fx.fillRect(x + 1, r * ph + 1, len - 2, ph - 2);
    for (let k = 0; k < 6; k++) { fx.strokeStyle = `rgba(120,80,40,${.05 + k * .01})`; fx.beginPath(); const yy = r * ph + 3 + Math.random() * (ph - 6); fx.moveTo(x + 4, yy); fx.bezierCurveTo(x + len * .3, yy + 3, x + len * .6, yy - 3, x + len - 4, yy); fx.stroke(); } x += len; } }
  const ftex = new THREE.CanvasTexture(fc); ftex.encoding = THREE.sRGBEncoding; ftex.anisotropy = 8;
  const floorM = mat(0xffffff, { map: ftex, roughness: .62, metalness: .02 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorM); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; S.add(floor);
  // outer ground
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), mat(0xe2ddd3, { roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.002; S.add(ground);
  // walls
  const wallM = mat(0xe7e1d6, { roughness: .95 });
  const wb = new THREE.Mesh(new THREE.BoxGeometry(W + .2, 2.6, .1), wallM); wb.position.set(0, 1.3, -D / 2 - .05); wb.receiveShadow = true; S.add(wb);
  const wl = new THREE.Mesh(new THREE.BoxGeometry(.1, 2.6, D), wallM); wl.position.set(-W / 2 - .05, 1.3, 0); wl.receiveShadow = true; S.add(wl);
  const skirt = mat(0xffffff, { roughness: .5 });
  const s1 = new THREE.Mesh(new THREE.BoxGeometry(W, .08, .02), skirt); s1.position.set(0, .04, -D / 2 + .01); S.add(s1);
  const s2 = new THREE.Mesh(new THREE.BoxGeometry(.02, .08, D), skirt); s2.position.set(-W / 2 + .01, .04, 0); S.add(s2);
  // window glow on back wall
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.5), new THREE.MeshBasicMaterial({ color: 0xfdfbf6 })); win.position.set(1.7, 1.45, -D / 2 + .002); S.add(win);
  const frameM = mat(0x2a2f3a, { roughness: .4 });
  [[1.7, 2.2, 2.24, .04], [1.7, .7, 2.24, .04], [.6, 1.45, .04, 1.54], [2.8, 1.45, .04, 1.54], [1.7, 1.45, .03, 1.5]].forEach(([x, y, w, h]) => { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, .03), frameM); f.position.set(x, y, -D / 2 + .02); S.add(f); });

  // rug
  const rc = document.createElement('canvas'); rc.width = 512; rc.height = 360; const rx = rc.getContext('2d');
  rx.fillStyle = '#ece4d6'; rx.fillRect(0, 0, 512, 360); rx.strokeStyle = '#c9b89c'; rx.lineWidth = 6; rx.strokeRect(18, 18, 476, 324);
  rx.lineWidth = 2; for (let i = 0; i < 9; i++) { rx.beginPath(); rx.moveTo(40 + i * 54, 40); rx.lineTo(70 + i * 54, 320); rx.stroke(); }
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), mat(0xffffff, { map: new THREE.CanvasTexture(rc), roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(.5, .003, -.35); rug.receiveShadow = true; S.add(rug);
  rug.material.map.encoding = THREE.sRGBEncoding;

  // sofa (raised on legs)
  const sofaM = mat(0xb9bcbe, { roughness: .9 }), legM = mat(0x3a2e24, { roughness: .5 });
  const sofa = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.4, .26, .9), sofaM); seat.position.y = .3; sofa.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.4, .5, .2), sofaM); back.position.set(0, .6, -.35); sofa.add(back);
  [-1.15, 1.15].forEach(x => { const a = new THREE.Mesh(new THREE.BoxGeometry(.16, .42, .9), sofaM); a.position.set(x, .38, 0); sofa.add(a); });
  [-.5, .5].forEach(x => { const c = new THREE.Mesh(new THREE.BoxGeometry(1.0, .12, .7), mat(0xc8cacb, { roughness: .95 })); c.position.set(x, .49, .06); sofa.add(c); });
  [[-1.1, -.38], [1.1, -.38], [-1.1, .38], [1.1, .38]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.025, .02, .17, 12), legM); l.position.set(x, .085, z); sofa.add(l); });
  sofa.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  sofa.position.set(.5, 0, -1.95); S.add(sofa);
  // coffee table
  const tbl = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.1, .04, .6), mat(0x8a6a4a, { roughness: .4 })); top.position.y = .4; tbl.add(top);
  [[-.5, -.25], [.5, -.25], [-.5, .25], [.5, .25]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .4, 10), legM); l.position.set(x, .2, z); tbl.add(l); });
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(.06, .045, .2, 24), mat(0xf2f0ea, { roughness: .3 })); vase.position.set(.3, .52, 0); tbl.add(vase);
  const book = new THREE.Mesh(new THREE.BoxGeometry(.3, .04, .22), mat(0x23324f)); book.position.set(-.2, .44, .05); tbl.add(book);
  tbl.traverse(o => { if (o.isMesh) o.castShadow = true; }); tbl.position.set(.5, 0, -.35); S.add(tbl);
  // plant
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.2, .16, .42, 28), mat(0xe8e4dc, { roughness: .6 })); pot.position.set(2.7, .21, -2.05); pot.castShadow = true; S.add(pot);
  for (let i = 0; i < 9; i++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(.16 + Math.random() * .08, 12, 10), mat(0x4f7a4a, { roughness: .8 })); lf.scale.y = 1.6; lf.position.set(2.7 + (Math.random() - .5) * .45, .75 + Math.random() * .55, -2.05 + (Math.random() - .5) * .45); lf.castShadow = true; S.add(lf); }
  // low cabinet on left wall (raised)
  const cab = new THREE.Group();
  const cb = new THREE.Mesh(new THREE.BoxGeometry(.42, .38, 1.7), mat(0xf6f4ef, { roughness: .5 })); cb.position.y = .35; cab.add(cb);
  [[-.15, -.75], [.15, -.75], [-.15, .75], [.15, .75]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .16, 8), legM); l.position.set(x, .08, z); cab.add(l); });
  cab.traverse(o => { if (o.isMesh) o.castShadow = true; }); cab.position.set(-W / 2 + .25, 0, .7); S.add(cab);

  // dock + robot
  const DOCK = new THREE.Vector3(-2.75, 0, 1.95);
  const st = station(); st.position.copy(DOCK); st.rotation.y = 0; st.position.x -= .12; S.add(st);
  st.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const bot = homeRobot(); S.add(bot);

  // dirt layer
  const dc = document.createElement('canvas'); dc.width = fc.width; dc.height = fc.height; const dx = dc.getContext('2d');
  const base = document.createElement('canvas'); base.width = dc.width; base.height = dc.height; const bx = base.getContext('2d');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 60; i++) { const x = rnd() * base.width, y = rnd() * base.height, r = 40 + rnd() * 120; const gr = bx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(120,110,95,.2)'); gr.addColorStop(1, 'rgba(110,95,75,0)'); bx.fillStyle = gr; bx.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 9000; i++) { const x = rnd() * base.width, y = rnd() * base.height, s = rnd() < .93 ? .6 + rnd() * 1.1 : 1.8 + rnd() * 1.6; const g = 45 + rnd() * 45; bx.fillStyle = `rgba(${g},${g * .9},${g * .8},${.5 + rnd() * .45})`; bx.beginPath(); bx.ellipse(x, y, s, s * (.5 + rnd() * .5), rnd() * 3, 0, 7); bx.fill(); }
  bx.lineWidth = 1; for (let i = 0; i < 120; i++) { const x = rnd() * base.width, y = rnd() * base.height; bx.strokeStyle = 'rgba(40,32,25,.5)'; bx.beginPath(); bx.moveTo(x, y); bx.quadraticCurveTo(x + rnd() * 30 - 15, y + rnd() * 30 - 15, x + rnd() * 40 - 20, y + rnd() * 40 - 20); bx.stroke(); }
  for (let i = 0; i < 26; i++) { const x = rnd() * base.width, y = rnd() * base.height, r = 18 + rnd() * 30; bx.fillStyle = 'rgba(130,120,105,.14)'; bx.beginPath(); bx.ellipse(x, y, r, r * .6, rnd() * 3, 0, 7); bx.fill(); }
  const dtex = new THREE.CanvasTexture(dc); dtex.encoding = THREE.sRGBEncoding;
  const dirt = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: dtex, transparent: true, roughness: 1, depthWrite: false })); dirt.rotation.x = -Math.PI / 2; dirt.position.y = .006; dirt.receiveShadow = true; S.add(dirt);
  // shine overlay
  const shine = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  shine.rotation.x = -Math.PI / 2; shine.position.y = .007; S.add(shine);

  // lidar outline + scan ring
  const outM = new THREE.LineBasicMaterial({ color: 0x18b9cc, transparent: true, opacity: 0 });
  const rect = (x, z, w, d) => { const g = new THREE.BufferGeometry().setFromPoints([[x, z], [x + w, z], [x + w, z + d], [x, z + d], [x, z]].map(([a, b]) => new THREE.Vector3(a, .02, b))); return new THREE.Line(g, outM); };
  const outline = new THREE.Group(); outline.add(rect(-W / 2, -D / 2, W, D), rect(-.7, -2.4, 2.4, .9), rect(-.05, -.65, 1.1, .6), rect(-W / 2, -.15, .42, 1.7), rect(2.5, -2.25, .4, .4)); S.add(outline);
  const gridM = new THREE.LineBasicMaterial({ color: 0x18b9cc, transparent: true, opacity: 0 });
  const gpts = []; for (let x = -W / 2; x <= W / 2 + .01; x += .4) gpts.push(new THREE.Vector3(x, .015, -D / 2), new THREE.Vector3(x, .015, D / 2)); for (let z = -D / 2; z <= D / 2 + .01; z += .4) gpts.push(new THREE.Vector3(-W / 2, .015, z), new THREE.Vector3(W / 2, .015, z));
  const grid = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gpts), gridM); S.add(grid);
  const scan = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 96), new THREE.MeshBasicMaterial({ color: 0x18b9cc, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); scan.rotation.x = -Math.PI / 2; scan.position.y = .02; S.add(scan);

  // path: dock -> lawnmower -> dock
  const pts = [new THREE.Vector2(DOCK.x + .25, DOCK.z), new THREE.Vector2(DOCK.x + .25, 2.2)];
  const xs = -2.85, xe = 2.85, step = .3; let dir = 1;
  for (let z = 2.2; z >= -2.2; z -= step) { const a = dir > 0 ? xs : xe, b = dir > 0 ? xe : xs; pts.push(new THREE.Vector2(a, z), new THREE.Vector2(b, z)); dir *= -1; }
  const cleanEnd = pts.length;
  { const lp = pts[pts.length - 1]; pts.push(new THREE.Vector2(lp.x, -1.35), new THREE.Vector2(-2.3, -1.35), new THREE.Vector2(-2.3, DOCK.z), new THREE.Vector2(DOCK.x + .25, DOCK.z)); }
  // dense sampling
  const P = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(a.distanceTo(b) / .04)); for (let k = 0; k < n; k++) P.push(a.clone().lerp(b, k / n)); } P.push(pts[pts.length - 1].clone());
  const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1]));
  let cleanLen = 0; { let acc = 0; for (let i = 0; i < cleanEnd - 1; i++) acc += pts[i].distanceTo(pts[i + 1]); cleanLen = acc; }
  const total = cum[cum.length - 1];
  const at = d => { d = clamp(d, 0, total); let lo = 0, hi = cum.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= d) lo = m; else hi = m; } const t = (d - cum[lo]) / Math.max(1e-6, cum[hi] - cum[lo]); return { p: P[lo].clone().lerp(P[hi], t), i: lo }; };
  const toPx = v => [(v.x + W / 2) * PX, (v.y + D / 2) * PX];

  let lastDrawn = -1;
  function drawDirt(dist) {
    const dd = Math.min(dist, cleanLen + .01); if (Math.abs(dd - lastDrawn) < .004) return; lastDrawn = dd;
    dx.globalCompositeOperation = 'source-over'; dx.clearRect(0, 0, dc.width, dc.height); dx.drawImage(base, 0, 0);
    if (dd > 0) { dx.globalCompositeOperation = 'destination-out'; dx.lineCap = 'round'; dx.lineJoin = 'round'; dx.lineWidth = .36 * PX; dx.beginPath();
      const end = at(dd); const [sx, sy] = toPx(P[0]); dx.moveTo(sx, sy); for (let i = 1; i <= end.i; i++) { const [x, y] = toPx(P[i]); dx.lineTo(x, y); } const [ex, ey] = toPx(end.p); dx.lineTo(ex, ey); dx.stroke(); }
    dtex.needsUpdate = true;
  }

  // camera keyframes [progress, pos, target]
  const K = [
    [0, [3.2, 4.6, 5.8], [-.2, 0, -.6]],
    [.12, [-.5, 1.1, 4.1], [-2.5, .05, 1.6]],
    [.3, [2.6, 3.6, 3.6], [-.2, 0, -.4]],
    [.47, [2.4, .42, 1.6], [.4, .14, -.6]],
    [.62, [-.6, .65, 2.2], [.6, .05, -.2]],
    [.8, [-2.2, 2.0, 3.0], [.4, 0, -.2]],
    [.93, [3.4, 5.2, 6.0], [-.6, 0, -.8]],
    [1, [3.4, 5.2, 6.0], [-.6, 0, -.8]]];
  const v3 = a => new THREE.Vector3(...a);
  function camAt(s, rpos) {
    let i = 0; while (i < K.length - 2 && s > K[i + 1][0]) i++;
    const [a, pa, ta] = K[i], [b, pb, tb] = K[i + 1], t = ease(clamp((s - a) / Math.max(1e-4, b - a)));
    const pos = v3(pa).lerp(v3(pb), t), tgt = v3(ta).lerp(v3(tb), t);
    tgt.lerp(rpos, .35);
    if (size[0] < 700) { pos.sub(tgt).multiplyScalar(1.45).add(tgt); pos.y += .5; }
    return { pos, tgt };
  }

  // HUD + panels
  const sps = $$('.sp'), steps = $$('.steps i'), hs = $('#hs'), ha = $('#ha'), hb = $('#hb'), hint = $('#hint');
  const HS = { fr: ['Sur sa base', 'Cartographie', 'Nettoyage', 'Lavage', 'Retour à la base', 'En charge'], ar: ['على القاعدة', 'رسم الخريطة', 'التنظيف', 'الغسل', 'العودة إلى القاعدة', 'قيد الشحن'], en: ['On dock', 'Mapping', 'Cleaning', 'Mopping', 'Returning', 'Charging'] };
  let S0 = 0, target = 0, cur = 0, heading = 0, size = [0, 0];

  function resize() { const w = pin.clientWidth, h = pin.clientHeight; if (w === size[0] && h === size[1]) return; size = [w, h]; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < 700 ? 58 : 40; if (w < 700) cam.setViewOffset(w, h, 0, h * .2, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
  function progress() { const r = sec.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); }

  function update(s, t) {
    // robot distance along path
    const startS = .1, cleanS = .86, homeS = .95;
    let dist;
    if (s < startS) dist = 0;
    else if (s < cleanS) dist = ((s - startS) / (cleanS - startS)) * cleanLen;
    else dist = cleanLen + clamp((s - cleanS) / (homeS - cleanS)) * (total - cleanLen);
    const a = at(dist), b = at(dist + .12);
    const h = Math.atan2(-(b.p.y - a.p.y), b.p.x - a.p.x);
    if (dist > 0 && dist < total - .05) { let dh = h - heading; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI; heading += dh * .25; }
    else if (dist <= 0 || dist >= total - .05) heading += (Math.PI - heading) * .1;
    bot.position.set(a.p.x, 0, a.p.y); bot.rotation.y = heading;
    const moving = s > startS && s < homeS;
    bot.userData.brushes.forEach(br => br.rotation.y += moving ? .35 : 0);
    bot.userData.glow.material.opacity = moving ? .35 + .15 * Math.sin(t * 6) : 0;
    bot.userData.led.material.color.setHex(moving ? 0x3fd6e8 : (s >= homeS ? 0x7fdc9f : 0xdfe7ee));
    drawDirt(dist);
    // mapping visuals
    const map = clamp((s - .16) / .06) * (1 - clamp((s - .4) / .08));
    outM.opacity = map * .9; gridM.opacity = map * .22;
    scan.material.opacity = map * (1 - ((t * .6) % 1)) * .8; const sc = .2 + ((t * .6) % 1) * 3.2; scan.scale.set(sc, sc, 1); scan.position.set(bot.position.x, .02, bot.position.z);
    // shine (mop phase)
    const sh = clamp((s - .6) / .2);
    floorM.roughness = .62 - sh * .42; shine.material.opacity = sh * .06;
    // camera
    const { pos, tgt } = camAt(s, bot.position); cam.position.copy(pos); cam.lookAt(tgt);
    // panels
    sps.forEach(p => p.classList.toggle('on', s >= +p.dataset.a && s < +p.dataset.b));
    const si = s < .14 ? 0 : s < .37 ? 1 : s < .59 ? 2 : s < .82 ? 3 : 4; steps.forEach((e, i) => e.classList.toggle('on', i === si));
    hint.style.opacity = s < .02 ? 1 : 0;
    const L = HS[lang()] || HS.fr; const ph = s < startS ? 0 : s < .36 ? 1 : s < .6 ? 2 : s < cleanS ? 3 : s < homeS ? 4 : 5;
    hs.textContent = L[ph];
    const m2 = Math.round(clamp(dist / cleanLen) * W * D); ha.textContent = m2 + ' m²';
    hb.textContent = Math.round(100 - clamp(dist / total) * 18) + '%';
  }

  let visible = true, raf = 0, last = performance.now();
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) loop(); }, { rootMargin: '100px' }).observe(sec);
  function loop() {
    raf = 0; if (!visible) return;
    const now = performance.now(), t = now / 1000; last = now;
    resize(); target = progress(); cur += (target - cur) * (rm ? 1 : .12); if (Math.abs(target - cur) < .0003) cur = target;
    update(cur, t); R.render(S, cam);
    raf = requestAnimationFrame(loop);
  }
  addEventListener('resize', resize); resize(); loop();
  document.addEventListener('mx-lang', () => update(cur, performance.now() / 1000));
}

if (glOK) { try { initStory(); } catch (e) { console.error(e); document.body.classList.add('nogl'); } }
})();
