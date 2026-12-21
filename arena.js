/* Industries: 3D glass blocks falling inside a black holographic glass box */
window.Arena = (() => {
  const { T, glass, glow, rrect, slab, canvasTex } = Holo, M = window.Matter; let host, R, scene, cam, eng, bodies = [], walls, box, W, H, D, grab = null, vis = true, names = [], mx = 0, my = 0, raf = 0, cx = 0, cy = 0, acc = 0, ft = 16, pr = 1, drop = 0;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function label(t, w, h, fs) { const k = 2; return canvasTex(Math.ceil(w * k), Math.ceil(h * k), (x, cw, ch) => { x.font = `600 ${fs * k}px Unbounded, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#8b3dff'; x.shadowBlur = 16 * k; x.fillStyle = '#f1e8ff'; x.fillText(t, cw / 2, ch * .53); x.fillText(t, cw / 2, ch * .53) }) }
  function build() {
    W = host.clientWidth; H = host.clientHeight; D = Math.min(260, W * .3); R.setSize(W, H, false); cam.aspect = W / H; cam.position.z = H / 2 / Math.tan(cam.fov * Math.PI / 360) + D / 2; cam.far = cam.position.z * 3; cam.updateProjectionMatrix();
    if (box) scene.remove(box); box = new T.Group(); scene.add(box); const ln = new T.LineBasicMaterial({ color: 0xa974ff, transparent: true, opacity: .75 }), pane = (w, h, o, x, y, z, rx = 0, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), glass({ transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false, holo: 1.1, size: W * .22 })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); box.add(m); return m };
    box.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(W - 6, H - 6, D)), ln)); pane(W, H, .42, 0, 0, -D / 2); pane(W, D, .6, 0, -H / 2 + 3, 0, -Math.PI / 2); pane(D, H, .42, -W / 2 + 3, 0, 0, 0, Math.PI / 2); pane(D, H, .42, W / 2 - 3, 0, 0, 0, -Math.PI / 2); const fr = pane(W, H, .07, 0, 0, D / 2); fr.renderOrder = 5;
    for (const b of bodies) { scene.remove(b.g); b.g.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose() }) } if (eng) M.Engine.clear(eng); eng = M.Engine.create({ positionIterations: 10 }); eng.gravity.y = 1.15; const st = { isStatic: true, friction: .4 };
    M.Composite.add(eng.world, [M.Bodies.rectangle(W / 2, H + 46, W * 3, 100, st), M.Bodies.rectangle(-46, 0, 100, H * 9, st), M.Bodies.rectangle(W + 46, 0, 100, H * 9, st)]);
    const fs = clamp(W * .019, 13, 23), mc = document.createElement('canvas').getContext('2d'); mc.font = `600 ${fs}px Unbounded, sans-serif`; const mat = [glass({ color: 0x120a22, holo: 1.5, size: 60 }), glass({ color: 0x2a0f5e, holo: 1.4, size: 60 }), glass({ color: 0x07050c, holo: 1.8, size: 60 })];
    bodies = names.map((t, i) => { const w = mc.measureText(t).width + fs * 2.5, h = fs * 2.7, d = fs * 2.2, g = new T.Group(); g.add(new T.Mesh(slab(rrect(w, h, i % 3 == 2 ? fs * .4 : h * .42), d * .7, d * .15, 5), mat[i % 3])); const tx = label(t, w, h, fs); for (const z of [1, -1]) { const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, depthWrite: false })); p.position.z = z * (d / 2 + 1.5); if (z < 0) p.rotation.y = Math.PI; g.add(p) } scene.add(g);
      const b = M.Bodies.rectangle(clamp((i * .618 % 1) * W, w / 2 + 8, W - w / 2 - 8), -60 - i * 66, w, h, { chamfer: { radius: h * .36 }, restitution: .38, friction: .3, angle: ((i * 37 % 20) / 20 - .5) * .8 }); b.g = g; b.z = ((i * 29 % 11) / 11 - .5) * (D - d) * .55; b.tw = ((i * 13 % 9) / 9 - .5); return b }); M.Composite.add(eng.world, bodies);
  }
  function step(ms) {
    raf = requestAnimationFrame(step); if (!vis || document.hidden || host.hidden || api.paused) { step.l = ms; return } const real = Math.min(ms - (step.l || ms), 100); step.l = ms; Holo.time.value = ms / 1000;
    // physics runs in fixed real-time steps, so the blocks fall at the same speed however slow the screen draws
    acc += real; let n = 0; while (acc >= 16.667 && n < 4) { if (grab) M.Body.setVelocity(grab.b, { x: clamp((grab.x - grab.b.position.x) * .25, -38, 38), y: clamp((grab.y - grab.b.position.y) * .25, -38, 38) }); M.Engine.update(eng, 16.667); acc -= 16.667; n++ } if (n === 4) acc = 0;
    ft += (real - ft) * .05; if (ft > 24 && pr > 1 && ms - drop > 1500) { drop = ms; pr = Math.max(1, pr - .25); R.setPixelRatio(pr); R.setSize(W, H, false) }
    for (const b of bodies) { const p = b.position; if (p.y > H + 200 || p.x < -200 || p.x > W + 200) M.Body.setPosition(b, { x: W / 2, y: -40 }); const v = clamp(b.angularVelocity * 3, -.6, .6) + clamp(b.velocity.y * .015, -.5, .5); b.sp = (b.sp || 0) + (v - (b.sp || 0)) * .1; b.g.position.set(p.x - W / 2, H / 2 - p.y, b === grab?.b ? D * .3 : b.z); b.g.rotation.set(b.sp * .8 + b.tw * .12, b.tw * .5 + b.sp, 0); b.g.rotation.z = -b.angle; b.g.rotation.order = 'ZYX' }
    cx += (mx * W * .16 - cx) * .06; cy += (my * H * .12 + H * .07 - cy) * .06; cam.position.x = cx; cam.position.y = cy; cam.lookAt(0, 0, 0); R.render(scene, cam);
  }
  const api = {
    paused: false,
    start(el, list, onGrab) {
      host = el; names = list; try { const c = el.querySelector('canvas'); R = new T.WebGLRenderer({ canvas: c, alpha: true, antialias: true }) } catch (e) { return false }
      pr = Math.min(devicePixelRatio || 1, 1.75); R.setPixelRatio(pr); R.toneMapping = T.ACESFilmicToneMapping; scene = new T.Scene(); scene.environment = Holo.env(R); cam = new T.PerspectiveCamera(32, 1, 1, 6000); const a = new T.DirectionalLight(0xffffff, 1.8); a.position.set(.4, 1, 1.4); const b = new T.PointLight(0x8b3dff, 2.4e5, 0, 1.75); b.position.set(0, -80, 120); scene.add(a, b); build(); raf = requestAnimationFrame(step);
      new IntersectionObserver(x => vis = x[0].isIntersecting).observe(el); let w0 = W; new ResizeObserver(() => { if (Math.abs(el.clientWidth - w0) > 4) { w0 = el.clientWidth; build() } }).observe(el);
      const at = e => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, r } };
      el.addEventListener('pointerdown', e => { const p = at(e), h = M.Query.point(bodies, p)[0] || bodies.map(b => [Math.hypot(b.position.x - p.x, b.position.y - p.y), b]).sort((a, b) => a[0] - b[0]).filter(q => q[0] < 60)[0]?.[1]; if (h) { grab = { b: h, x: p.x, y: p.y }; onGrab?.() } });
      addEventListener('pointermove', e => { const p = at(e); mx = clamp(p.x / p.r.width - .5, -.6, .6); my = clamp(.5 - p.y / p.r.height, -.6, .6); if (grab) { grab.x = p.x; grab.y = p.y } }, { passive: true }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => grab = null); return true;
    }, set(list) { if (JSON.stringify(list) === JSON.stringify(names)) return; names = list; R && build() }, get on() { return !!R }
  };
  return api;
})();
