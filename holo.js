/* Kirah's material: black holographic glass. Shared by Kirah, the road, and the industries box. */
window.Holo = (() => {
  const T = window.THREE, time = { value: 0 }, PURPLE = 0x8b3dff, CYAN = 0x8ff1ff;
  function glass(o = {}) {
    const { holo = 1, size = 1, ...rest } = o, gain = { value: holo }, sc = { value: size };
    const m = new T.MeshPhysicalMaterial({ color: 0x0b0812, roughness: .1, metalness: .45, clearcoat: 1, clearcoatRoughness: .04, iridescence: 1, iridescenceIOR: 1.7, iridescenceThicknessRange: [180, 460], ...rest });
    m.userData.gain = gain;
    m.onBeforeCompile = s => {
      s.uniforms.uT = time; s.uniforms.uG = gain; s.uniforms.uS = sc;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHP=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT,uG,uS;varying vec3 vHP;')
        .replace('#include <opaque_fragment>', `vec3 hv=normalize(vViewPosition),hn=normalize(normal);float hf=pow(1.-clamp(abs(dot(hn,hv)),0.,1.),2.4);
float hh=dot(hn,vec3(.8,1.1,.35))*.75+uT*.06;vec3 hc=.5+.5*cos(6.2831*(hh+vec3(.0,.36,.62)));vec3 ht=mix(vec3(.42,.1,1.),hc,.34);
float hb=smoothstep(.72,1.,sin(dot(hn,vec3(2.6,3.4,.6))*2.6+uT*.55));vec3 hp=vHP/uS;float hr=dot(hn,vec3(1.6,.9,0.));float hd=hp.x*.95+hp.y*.62+hr*1.5;
float b1=pow(max(0.,sin(hd*2.1+uT*.22)),9.),b2=pow(max(0.,sin(hp.x*1.5-hp.y*.8-hr*2.+1.9-uT*.16)),14.);
vec3 rb=.5+.5*cos(6.2831*(hd*.55+uT*.03+vec3(.02,.4,.68)));rb=mix(vec3(.46,.16,1.),rb,.42);
outgoingLight+=uG*(ht*hf*.95+ht*hb*.12+rb*b1*.20+vec3(.42,.3,.9)*b2*.16+vec3(.032,.024,.052));\n#include <opaque_fragment>`);
    };
    return m;
  }
  const glow = (c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
  function env(R) {
    const s = new T.Scene(); s.background = new T.Color(0x020104);
    const box = (c, i, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); s.add(m) };
    box(PURPLE, 9, -6, 1, 1, .4, 8, 3); box(0xb58cff, 7, 6, 2, 0, .4, 8, 2); box(0xffffff, 7, 0, 7, 2, 5, .3, 1.6); box(0xffffff, 3.2, -2.6, 3.4, 7, .7, 3, .2); box(0x5a1fd6, 5, 0, -6, 2, 6, .3, 4); box(0x4fd8ff, 2.5, 5, -2, 5, .4, 2.4, .4); box(0x9a4dff, 1.6, 3.4, 2, -7, 1.6, 6, .3); box(0x9a4dff, 1.2, -2.8, -1, -7, .8, 5, .3);
    const p = new T.PMREMGenerator(R), r = p.fromScene(s, .02).texture; p.dispose(); return r;
  }
  function rrect(w, h, r, P = T.Shape) { const s = new P(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s }
  const clean = (p, e) => { const o = []; for (const q of p) if (!o.length || q.distanceTo(o.at(-1)) > e) o.push(q); if (o.length > 2 && o[0].distanceTo(o.at(-1)) <= e) o.pop(); return o };
  /* average normals across soft edges so the glass reads as one smooth piece */
  function smooth(g, crease = .55) { const p = g.attributes.position, n = p.count, fn = [], m = new Map(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), key = i => Math.round(p.getX(i) * 2e3) + '_' + Math.round(p.getY(i) * 2e3) + '_' + Math.round(p.getZ(i) * 2e3), ks = []; for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); const f = new T.Vector3().crossVectors(c.clone().sub(b), a.clone().sub(b)), u = f.clone().normalize(); for (let j = 0; j < 3; j++) { const k = key(i + j); ks.push(k); fn.push([f, u]); (m.get(k) || m.set(k, []).get(k)).push([f, u]) } } const out = new Float32Array(n * 3), lim = Math.cos(crease); for (let i = 0; i < n; i++) { const r = new T.Vector3(); for (const [f, u] of m.get(ks[i])) if (u.dot(fn[i][1]) > lim) r.add(f); r.normalize(); out.set([r.x, r.y, r.z], i * 3) } g.setAttribute('normal', new T.BufferAttribute(out, 3)); return g }
  function slab(shape, depth, b = .08, seg = 6) { const e = Math.min(b, .02) * .2 || 1e-3, s0 = new T.Shape(clean(shape.getPoints(24), e)); s0.holes = shape.holes.map(h => new T.Path(clean(h.getPoints(24), e))); shape = s0; const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: seg, curveSegments: 24 }); g.translate(0, 0, -depth / 2); return smooth(g) }
  function canvasTex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t }
  let halo; const haloTex = () => halo ||= canvasTex(128, 128, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.25, 'rgba(255,255,255,.34)'); g.addColorStop(.6, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w) });
  const sprite = (c, s, o = .8) => { const m = new T.Sprite(new T.SpriteMaterial({ map: haloTex(), color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); m.scale.setScalar(s); return m };
  return { T, time, glass, glow, env, rrect, slab, canvasTex, sprite, PURPLE, CYAN };
})();
