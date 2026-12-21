/* Kirah, rebuilt in 3D from Sarah's character art: black holographic glass, neon eyes, antennas, arms and a pen-nib body. */
window.Kirah = (() => {
  const { T, glass, glow, rrect, slab, canvasTex, sprite, PURPLE, CYAN } = Holo, VIO = 0xb58cff;
  let R, scene, cam, k, props, cloud, shards, roadMesh = null, W = innerWidth, H = innerHeight;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pos = { x: W * .5, y: H * .5, s: 10 }, tgt = { x: W * .5, y: H * .5, s: 10, ry: 0 }, mouse = { x: W / 2, y: H / 2, t: performance.now() };
  const lum = { env: 1, key: 1, rim: 1, eyes: 1, balls: 1, sweep: 0 }, shard = { p: 0, o: 0 };
  let mood = 'idle', moodEnd = 0, spin = 0, boom = -1, outfit = 'none', asleep = false, shown = false, cine = null, vel = { x: 0, y: 0 }, lights = {}, mats = [];
  const g0 = o => { const m = glass(o); mats.push(m); return m };
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); return o };
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function eyeShape() { const s = new T.Shape(); s.moveTo(-.16, -.16); s.lineTo(-.16, .06); s.absarc(0, .06, .16, Math.PI, 0, true); s.lineTo(.16, -.16); s.quadraticCurveTo(.16, -.2, .12, -.2); s.quadraticCurveTo(.1, -.2, .08, -.18); s.quadraticCurveTo(0, -.11, -.08, -.18); s.quadraticCurveTo(-.1, -.2, -.12, -.2); s.quadraticCurveTo(-.16, -.2, -.16, -.16); return new T.ShapeGeometry(s, 20) }
  function ring(r, a0, a1, c, w = .012) { const m = mesh(new T.TorusGeometry(r, w, 6, 48, a1 - a0), glow(c, { transparent: true, opacity: .85 })); m.rotation.z = a0; const g = new T.Group(); g.add(m); return g }

  function buildModel() {
    const g = new T.Group(), body = new T.Group(), head = new T.Group(), eyes = new T.Group(); g.add(body); body.add(head); head.position.y = .78;
    const shell = g0();
    // head: thick glass frame, recessed black screen
    const fr = rrect(2, 1.84, .5); fr.holes.push(rrect(1.46, 1.3, .3, T.Path)); head.add(mesh(slab(fr, .52, .19, 12), shell));
    head.add(mesh(slab(rrect(1.8, 1.64, .42), .34, .1), shell, 0, 0, -.16));
    head.add(mesh(slab(rrect(1.45, 1.29, .28), .2, .09, 8), g0({ color: 0x010103, roughness: .05, metalness: .2, holo: .3, iridescence: .2 }), 0, 0, .12));
    const eg = eyeShape(), hg = new T.TorusGeometry(.17, .065, 12, 28, Math.PI), em = glow(CYAN), mk = x => { const e = new T.Group(); e.position.set(x, .06, .33); const a = mesh(eg, em), h = mesh(hg, em, 0, -.05), s = sprite(0x35d6ff, .95, .55); s.position.z = -.02; e.add(a, h, s); return { e, a, h, s } };
    const L = mk(-.31), Rr = mk(.31); eyes.add(L.e, Rr.e); head.add(eyes);
    // neck light
    const neck = mesh(new T.CylinderGeometry(.3, .34, .2, 32), g0({ color: 0x2a0f55 }), 0, -.98, 0); head.add(neck);
    // antennas with neon balls and orbit rings
    const balls = [], rings = [], ant = sg => {
      const a = new T.Group(); a.position.set(sg * .95, 0, 0); const rod = mesh(new T.CylinderGeometry(.045, .045, .86, 14), shell, sg * .42, 0, 0); rod.rotation.z = Math.PI / 2;
      const bm = glow(0xa5f4ff), b = mesh(new T.SphereGeometry(.2, 40, 28), bm, sg * .98, 0, 0), sh = mesh(new T.SphereGeometry(.205, 32, 24), new T.MeshPhysicalMaterial({ color: 0x6fe0ff, transparent: true, opacity: .35, roughness: .05, clearcoat: 1 }), sg * .98, 0, 0), s = sprite(0x39cfff, 1.15, .6); s.position.x = sg * .98; balls.push({ bm, s, sh });
      const r1 = ring(.36, 0, 3.6, VIO), r2 = ring(.28, 1, 2.6, CYAN); r1.position.x = sg * .46; r2.position.x = sg * .4; r1.rotation.y = r2.rotation.y = Math.PI / 2 - .35 * sg; rings.push(r1.children[0], r2.children[0]); a.add(rod, b, sh, s, r1, r2); head.add(a); return a;
    }; const nL = ant(-1), nR = ant(1);
    // pen-nib body: two halves joined above the slit
    const s = new T.Shape(); s.moveTo(-.6, 0); s.lineTo(.6, 0); s.quadraticCurveTo(.7, 0, .72, -.1); s.lineTo(.86, -.86); s.quadraticCurveTo(.87, -.95, .83, -1.03); s.lineTo(.12, -2.14); s.quadraticCurveTo(.05, -2.22, .035, -2.1); s.lineTo(.03, -1.13); s.absarc(0, -.95, .185, -1.4, -Math.PI + 1.4 - .0, false); s.lineTo(-.03, -1.13); s.lineTo(-.035, -2.1); s.quadraticCurveTo(-.05, -2.22, -.12, -2.14); s.lineTo(-.83, -1.03); s.quadraticCurveTo(-.87, -.95, -.86, -.86); s.lineTo(-.72, -.1); s.quadraticCurveTo(-.7, 0, -.6, 0);
    const nib = new T.Group(); nib.position.y = -.24; nib.add(mesh(slab(s, .26, .075, 8), shell)); body.add(nib);
    // hologram grid printed inside the glass
    const gt = canvasTex(512, 512, (x, w) => { x.strokeStyle = '#9a6bff'; x.lineWidth = 1.5; for (let i = 0; i <= w; i += 22) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, w); x.moveTo(0, i); x.lineTo(w, i); x.stroke() } x.globalCompositeOperation = 'destination-in'; const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, '#fff'); g.addColorStop(.35, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w) });
    const grid = (x, y, z) => { const m = mesh(new T.PlaneGeometry(z, z), new T.MeshBasicMaterial({ map: gt, transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), x, y, .135); nib.add(m); return m }; const grids = [grid(.33, -.42, .72), grid(-.36, -1.12, .5)];
    // arms
    const arm = sg => { const a = new T.Group(); a.position.set(sg * .72, -.5, 0); const c = new T.QuadraticBezierCurve3(new T.Vector3(0, 0, 0), new T.Vector3(sg * .38, -.04, .04), new T.Vector3(sg * .56, -.5, .08)); a.add(mesh(new T.TubeGeometry(c, 28, .165, 18), shell), mesh(new T.SphereGeometry(.165, 20, 14), shell)); const tip = new T.Group(); tip.position.set(sg * .575, -.56, .085); tip.rotation.z = sg * .3; tip.add(mesh(new T.CapsuleGeometry(.165, .12, 8, 22), shell, 0, -.07, 0)); const cuff = mesh(new T.TorusGeometry(.162, .012, 8, 30), glow(PURPLE), 0, .05, 0); cuff.rotation.x = Math.PI / 2; tip.add(cuff); a.add(tip); body.add(a); return { a, tip } }; const aL = arm(-1), aR = arm(1);
    // floating bits
    const bits = new T.Group(), st = new T.Shape(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; i ? st.quadraticCurveTo(0, 0, Math.cos(a) * .15, Math.sin(a) * .15) : st.moveTo(.15, 0) } st.quadraticCurveTo(0, 0, .15, 0); const sg = new T.ShapeGeometry(st, 10);
    [[1.75, 1.55, 1], [-1.55, -1.5, .7], [1.9, -.5, .45]].forEach((p, i) => { const m = mesh(sg, glow(i == 1 ? CYAN : VIO, { transparent: true }), p[0], p[1], .2); m.scale.setScalar(p[2]); m.userData = { b: p, k: 'star', i }; m.add(sprite(PURPLE, .6, .5)); bits.add(m) });
    [[-1.5, .35], [2.1, 1.2], [1.4, 1.9], [-1.8, -.55], [1.75, -1.1]].forEach((p, i) => { const m = mesh(new T.SphereGeometry(.045 + (i % 2) * .02, 14, 10), glow(i % 2 ? CYAN : 0xd9a6ff), p[0], p[1], .3); m.userData = { b: p, k: 'dot', i: i + 3 }; m.add(sprite(i % 2 ? 0x39cfff : PURPLE, .4, .5)); bits.add(m) });
    const orb = [ring(1.25, .2, 2.3, PURPLE, .014), ring(1.12, 3.4, 5.2, CYAN, .01)]; orb.forEach((o, i) => { o.position.y = -1.25; o.rotation.x = Math.PI / 2 - .28 + i * .2; o.rotation.y = i ? -.2 : .25; body.add(o) }); body.add(bits);
    return { g, body, head, eyes, L, R: Rr, em, balls, rings, nL, nR, aL, aR, bits, orb, grids, nib };
  }

  function buildProps() {
    const P = {}, gl = g0({ color: 0x1a0d33 }), tint = g0({ color: 0x3b1391, holo: 1.2 });
    const hel = new T.Group(), dome = mesh(new T.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), tint); dome.scale.set(1.08, .74, .84); const brim = mesh(new T.CylinderGeometry(1.24, 1.28, .08, 48), tint); brim.scale.z = .86; brim.position.z = .1; const rdg = mesh(new T.TorusGeometry(1, .07, 10, 40, Math.PI), glow(VIO)); rdg.rotation.y = Math.PI / 2; rdg.scale.set(.84, .76, 1); hel.add(dome, brim, rdg); hel.position.set(0, .86, 0); hel.rotation.x = -.08; P.helmet = [k.head, hel];
    const cup = new T.Group(); cup.add(mesh(new T.CylinderGeometry(.27, .2, .56, 32), gl), mesh(new T.CylinderGeometry(.3, .3, .08, 32), tint, 0, .31, 0), mesh(new T.CylinderGeometry(.262, .24, .16, 32), glow(PURPLE), 0, -.02, 0)); cup.userData.steam = [0, 1, 2].map(() => { const m = sprite(0xd9c6ff, .4, .5); cup.add(m); return m }); P.coffee = [k.aR.tip, cup];
    const bub = new T.Group(); bub.userData.b = [...Array(10)].map((_, i) => { const m = mesh(new T.SphereGeometry(.1 + (i % 4) * .05, 24, 18), glass({ color: 0x8a5cff, transparent: true, opacity: .34, metalness: 0, holo: 1.8 })); m.userData.o = i / 10; bub.add(m); return m }); P.bubbles = [k.body, bub];
    const hs = new T.Shape(); hs.moveTo(0, -.3); hs.bezierCurveTo(-.5, .05, -.3, .42, 0, .2); hs.bezierCurveTo(.3, .42, .5, .05, 0, -.3); const heart = new T.Group(); heart.add(mesh(slab(hs, .12, .05), tint), sprite(PURPLE, 1.3, .5)); P.heart = [k.aR.tip, heart];
    const sh = new T.Group(), sm = g0({ color: 0x050208, metalness: .8 }); sh.add(mesh(slab(rrect(.58, .42, .14), .05, .04), sm, -.33, 0, 0), mesh(slab(rrect(.58, .42, .14), .05, .04), sm, .33, 0, 0), mesh(new T.BoxGeometry(1.7, .05, .05), glow(PURPLE), 0, .2, 0)); sh.position.set(0, .08, .52); P.shades = [k.head, sh];
    const sign = new T.Group(), tx = canvasTex(720, 260, (x, w, h) => { x.font = '700 92px Unbounded, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#8b3dff'; x.shadowBlur = 34; x.fillStyle = '#e9dcff'; for (let i = 0; i < 3; i++) x.fillText("Let's talk", w / 2, h / 2, w - 60) }); sign.add(mesh(slab(rrect(1.5, .56, .16), .08, .05), gl), mesh(new T.PlaneGeometry(1.4, .505), new T.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false }), 0, 0, .1)); P.sign = [k.aR.tip, sign];
    for (const n of ['coffee', 'heart', 'sign']) { P[n][1].position.set(n === 'sign' ? .1 : .05, -.46, .2); P[n][1].userData.up = 1 }
    for (const n in P) { P[n][0].add(P[n][1]); P[n][1].visible = false; P[n][1].scale.setScalar(.001) } return P;
  }
  function buildCloud() {
    const pts = []; k.g.updateMatrixWorld(true); const v = new T.Vector3();
    k.body.traverse(o => { if (!o.isMesh || o.parent === k.bits) return; let q = o; while (q) { if (!q.visible) return; q = q.parent } const p = o.geometry.attributes.position, st = Math.max(1, Math.floor(p.count / 420)); for (let i = 0; i < p.count; i += st) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); k.g.worldToLocal(v); pts.push(v.x, v.y, v.z) } });
    const g = new T.BufferGeometry(), n = pts.length / 3, col = [], dir = [], cs = [0x8b3dff, 0xb58cff, 0x5a1fd6, 0x8ff1ff].map(c => new T.Color(c)); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    for (let i = 0; i < n; i++) { const c = cs[i % 11 ? i % 3 : 3]; col.push(c.r, c.g, c.b); const t = Math.random() * 6.283, u = Math.random() * 2 - 1, r = 1 + Math.random() * 3.2, q = Math.sqrt(1 - u * u); dir.push(q * Math.cos(t) * r, u * r, q * Math.sin(t) * r) }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); cloud = new T.Points(g, new T.PointsMaterial({ size: 4, sizeAttenuation: false, vertexColors: true, transparent: true, toneMapped: false })); cloud.userData = { base: pts.slice(), dir }; cloud.visible = false; cloud.frustumCulled = false; k.g.add(cloud);
  }
  function buildShards() { const n = 38, g = new T.OctahedronGeometry(.13); g.scale(.8, 2.1, .28); shards = new T.InstancedMesh(g, g0({ flatShading: true, holo: 1.4 }), n); shards.frustumCulled = false; shards.visible = false; shards.userData.d = [...Array(n)].map((_, i) => { const a = i * 2.399, u = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - u * u); return { x: Math.cos(a) * q, y: u, z: Math.sin(a) * q, r: 2 + (i * 7 % 10) * .34, s: .4 + (i * 3 % 7) * .14, w: .2 + (i % 5) * .13, a } }); scene.add(shards) }

  function size() { W = innerWidth; H = innerHeight; R.setSize(W, H); cam.aspect = W / H; cam.position.z = H / 2 / Math.tan(cam.fov * Math.PI / 360); cam.far = cam.position.z * 3; cam.updateProjectionMatrix() }
  function init(canvas) {
    try { R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }) } catch (e) { return false }
    R.setPixelRatio(Math.min(devicePixelRatio || 1, W < 700 ? 1.5 : 1.75)); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.1;
    scene = new T.Scene(); cam = new T.PerspectiveCamera(24, 1, 1, 9000); size(); scene.environment = Holo.env(R);
    const dl = (c, i, x, y, z) => { const l = new T.DirectionalLight(c, i); l.position.set(x, y, z); l.userData.i = i; scene.add(l); return l };
    lights = { key: [dl(0xffffff, 1.6, 1, 2, 4)], rim: [dl(PURPLE, 14, -4, 1, -1), dl(VIO, 9, 4, 1.5, -1)], sweep: dl(0xd9c6ff, 0, 0, 2, 1) };
    k = buildModel(); scene.add(k.g); props = buildProps(); buildCloud(); buildShards(); k.g.visible = false;
    addEventListener('resize', size); addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; wake() }, { passive: true }); for (const n of ['scroll', 'keydown', 'pointerdown']) addEventListener(n, wake, { passive: true });
    requestAnimationFrame(tick); return true;
  }
  function wake() { mouse.t = performance.now(); if (asleep) { asleep = false; setMood('wow', 900); api.onwake && api.onwake() } }
  function setMood(m, ms) { mood = m; moodEnd = performance.now() + (ms || 1500) }

  /* The experience road: a glass tube in the same material, in page pixels */
  function road(pts) {
    if (roadMesh) { scene.remove(roadMesh); roadMesh.geometry.dispose() } roadMesh = null; if (!R || !pts) return;
    const path = new T.CurvePath(); for (const c of pts) path.add(new T.CubicBezierCurve3(...c.map(p => new T.Vector3(p[0], -p[1], 0)))); const seg = Math.min(900, Math.round(path.getLength() / 7)), rs = 14;
    roadMesh = new T.Mesh(new T.TubeGeometry(path, seg, W < 760 ? 7 : 12, rs), road.m ||= g0({ holo: 1.5, roughness: .06, size: 120 })); roadMesh.userData = { seg, rs }; roadMesh.frustumCulled = false; roadMesh.visible = false; scene.add(roadMesh);
  }
  let last = 0, wearing = 'none', hand = 0; const dm = new T.Object3D();
  function tick(ms) {
    requestAnimationFrame(tick); if (document.hidden || !shown) return;
    const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms; const t = calm ? 0 : ms / 1000; Holo.time.value = t;
    if (api.target) api.target(tgt); if (mood !== 'idle' && ms > moodEnd) mood = 'idle';
    if (!calm && !asleep && !cine && ms - mouse.t > 18000) { asleep = true; api.onsleep && api.onsleep() }
    for (const m of mats) m.envMapIntensity = lum.env, m.userData.gain.value = (m.userData.g0 ??= m.userData.gain.value) * (.12 + .88 * lum.rim);
    lights.key[0].intensity = 1.6 * lum.key; lights.rim.forEach(l => l.intensity = l.userData.i * lum.rim); lights.sweep.intensity = lum.sweep > 0 && lum.sweep < 1 ? Math.sin(lum.sweep * Math.PI) * 16 : 0; lights.sweep.position.set((lum.sweep - .5) * 9, 1.6, .6);
    k.em.color.set(CYAN).multiplyScalar(lum.eyes); for (const e of [k.L, k.R]) { e.e.visible = lum.eyes > .02; e.s.material.opacity = .55 * lum.eyes } for (const b of k.balls) { b.bm.color.set(0xa5f4ff).multiplyScalar(.015 + .985 * lum.balls); b.sh.material.opacity = .35 * lum.balls; b.s.material.opacity = (.5 + Math.sin(t * 2.4) * .12) * lum.balls }
    k.g.visible = !cine || cine.on !== false; k.bits.visible = k.orb[0].visible = k.orb[1].visible = lum.balls > .4; for (const r of k.rings) r.visible = lum.balls > .4;
    const f = 1 - Math.pow(.0016, dt), px = pos.x, py = pos.y; if (cine) { pos.x = cine.x * W; pos.y = cine.y * H; pos.s = cine.s * H } else { pos.x += (tgt.x - pos.x) * f; pos.y += (tgt.y - pos.y) * f; pos.s += (tgt.s - pos.s) * f }
    if (!cine) { vel.x += ((pos.x - px) / Math.max(pos.s, 20) - vel.x) * .2; vel.y += ((pos.y - py) / Math.max(pos.s, 20) - vel.y) * .2 }
    const s = pos.s / 4.5; k.g.scale.setScalar(s); k.g.position.set(pos.x - W / 2, H / 2 - pos.y + (Math.sin(t * 1.8) * .025 + .07) * pos.s, 0);
    let dx = (mouse.x - pos.x) / Math.max(260, W * .35), dy = (mouse.y - pos.y) / Math.max(260, H * .45); const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m } if (asleep) { dx = 0; dy = .5 } if (cine) { dx = cine.lx; dy = cine.ly }
    const lerp = (o, p, v, q = .12) => o[p] += (v - o[p]) * q;
    spin = Math.max(0, spin - dt / .9); const sp = spin ? ease(1 - spin) * Math.PI * 2 : 0;
    k.g.rotation.z = -vel.x * 2.2 + (cine ? cine.rz : 0); k.body.rotation.y = sp + dx * .34 + (cine ? cine.ry : tgt.ry || 0); k.body.rotation.x = dy * .12 - vel.y * 1.2 + (cine ? cine.rx : 0);
    lerp(k.head.rotation, 'y', dx * .4); lerp(k.head.rotation, 'x', dy * .3 + (asleep ? .18 : 0)); lerp(k.head.rotation, 'z', asleep ? .16 : mood === 'sad' ? -.12 : -.06 + Math.sin(t * .9) * .05); lerp(k.eyes.position, 'x', dx * .15); lerp(k.eyes.position, 'y', -dy * .12);
    const bl = t % 3.9, blink = bl < .16 ? Math.abs(bl - .08) / .08 : 1, happy = mood === 'happy', open = asleep ? .1 : mood === 'wow' ? 1.3 : mood === 'sad' ? .5 : blink;
    for (const e of [k.L, k.R]) { e.a.visible = !happy; e.h.visible = happy; lerp(e.a.scale, 'y', Math.max(.07, open), .4); e.a.scale.x = mood === 'wow' ? 1.15 : 1 }
    k.nL.rotation.z = Math.sin(t * 1.5) * .07 - vel.y * 2; k.nR.rotation.z = Math.sin(t * 1.5 + 1) * .07 + vel.y * 2; k.rings.forEach((r, i) => r.rotation.z += dt * (i % 2 ? -1.7 : 1.1)); k.orb[0].children[0].rotation.z += dt * .7; k.orb[1].children[0].rotation.z -= dt * .95; k.grids.forEach((g, i) => g.material.opacity = .45 + .4 * Math.sin(t * 1.3 + i * 2));
    for (const b of k.bits.children) { const u = b.userData; b.position.x = u.b[0] + Math.sin(t * .6 + u.i) * .09; b.position.y = u.b[1] + Math.cos(t * .8 + u.i * 2) * .1; if (u.k === 'star') { b.rotation.z = t * .4 + u.i; b.scale.setScalar(u.b[2] * (.8 + .3 * Math.sin(t * 2.2 + u.i * 2))) } }
    const hold = wearing === 'coffee' || wearing === 'heart' || wearing === 'sign', hi = cine ? cine.hand : happy ? 1 : .35; hand += (((hold ? 1 : 0)) - hand) * .12;
    lerp(k.aL.a.rotation, 'z', asleep ? .1 : -1.15 - hi * .75 + Math.sin(t * (happy || hi > .8 ? 11 : 1.6)) * (happy || hi > .8 ? .26 : .08), .16); lerp(k.aR.a.rotation, 'z', hold ? 1.55 + Math.sin(t * 1.5) * .06 : asleep ? -.1 : .12 + Math.sin(t * 1.6 + 1) * .09 + vel.y * 2, .16);
    for (const n in props) { const o = props[n][1], on = n === outfit && boom < 0; if (on) { o.visible = true; wearing = n } const v = o.scale.x + ((on ? 1 : 0) - o.scale.x) * .16; o.scale.setScalar(Math.max(.001, v)); if (o.userData.up) o.rotation.z = -(k.aR.a.rotation.z + k.aR.tip.rotation.z) + (n === 'sign' ? .08 : 0); if (!on && v < .02) { o.visible = false; if (wearing === n) wearing = 'none' } }
    if (props.coffee[1].visible) props.coffee[1].userData.steam.forEach((o, i) => { const q = (t * .5 + i / 3) % 1; o.position.set(Math.sin(q * 6 + i) * .08, .42 + q * .6, 0); o.material.opacity = .5 * Math.sin(q * Math.PI); o.scale.setScalar(.25 + q * .4) });
    if (props.bubbles[1].visible) props.bubbles[1].userData.b.forEach((o, i) => { const q = (t * .22 + o.userData.o) % 1, a = i * 2.4; o.position.set(Math.cos(a) * 1.5 + Math.sin(t + i) * .12, -1.9 + q * 3.6, Math.sin(a) * .7); o.scale.setScalar(Math.sin(q * Math.PI)) });
    if (props.heart[1].visible) props.heart[1].scale.multiplyScalar(1 + Math.max(0, Math.sin(t * 5)) * .06);
    if (boom >= 0) {
      boom += dt; const q = boom < .5 ? 1 - Math.pow(1 - boom / .5, 3) : boom < 1.5 ? 1 : 1 - ease(Math.min(1, (boom - 1.5) / .9)), p = cloud.geometry.attributes.position, b = cloud.userData.base, d = cloud.userData.dir;
      for (let i = 0; i < b.length; i += 3) { const w = q * 2, an = q * (1 + (i % 7) * .2), x = b[i] + d[i] * w, z = b[i + 2] + d[i + 2] * w; p.array[i] = x * Math.cos(an) - z * Math.sin(an); p.array[i + 1] = b[i + 1] + d[i + 1] * w; p.array[i + 2] = x * Math.sin(an) + z * Math.cos(an) } p.needsUpdate = true; cloud.visible = true; k.body.visible = false;
      if (boom > 2.4) { boom = -1; cloud.visible = false; k.body.visible = true; spin = 1; setMood('happy', 1800) }
    }
    // glass shards: burst out of the intro, then orbit her in the opening screen
    const so = shard.o * (cine ? 1 : clamp(1 - scrollY / (H * .6), 0, 1)); shards.visible = so > .02;
    if (shards.visible) { shards.position.copy(k.g.position); shards.scale.setScalar(H / 5.2); shards.userData.d.forEach((d, i) => { const a = t * d.w * .25 + d.a * .02, r = d.r * shard.p, x = d.x * Math.cos(a) - d.z * Math.sin(a), z = d.x * Math.sin(a) + d.z * Math.cos(a); dm.position.set(x * r * 1.5 + dx * z * .3, d.y * r * .8 + Math.sin(t * .7 + i) * .08, z * r * .7 - 1.9); dm.rotation.set(t * d.w + i, t * d.w * .7 + i * 2, i); dm.scale.setScalar(d.s * so); dm.updateMatrix(); shards.setMatrixAt(i, dm.matrix) }); shards.instanceMatrix.needsUpdate = true }
    if (roadMesh && api.roadAt) { const r = api.roadAt(); roadMesh.visible = !!r && r.p > 0 && !api.busy; if (roadMesh.visible) { roadMesh.position.set(r.x - W / 2, H / 2 - r.y, -14); const u = roadMesh.userData; roadMesh.geometry.setDrawRange(0, Math.floor(r.p * u.seg) * u.rs * 6) } }
    R.render(scene, cam);
  }
  const api = {
    init, setMood, pos, lum, shard, road, target: null, busy: false,
    show() { shown = true; k && (k.g.visible = true) }, jump(x, y, s) { pos.x = x; pos.y = y; pos.s = s },
    film(c) { cine = c }, wear(o) { outfit = o || 'none' }, spin() { if (!spin) spin = 1 }, explode() { if (boom < 0) boom = 0 },
    hit(x, y) { return shown && !cine && Math.hypot(x - pos.x, y - pos.y) < pos.s * .4 }, get asleep() { return asleep }, get outfit() { return outfit }, get ready() { return !!k }
  };
  return api;
})();
