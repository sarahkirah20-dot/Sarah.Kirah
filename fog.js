/* Purple neon fog behind the whole page. One small shader at low resolution, so it stays light on phones. */
window.Fog = (() => {
  const u = { pow: 1, beam: 1, hero: 1, tint: [.5, .16, 1] }, c = document.getElementById('fog'), g = c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!g) return u;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}', fs = `precision highp float;uniform vec2 r,m;uniform float t,s,pw,bm,hr;uniform vec3 tn;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){float a=.5,v=0.;for(int i=0;i<5;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return v;}
void main(){vec2 q=gl_FragCoord.xy/r,p=(gl_FragCoord.xy-.5*r)/r.y;vec2 w=p*1.5+vec2(t*.02,-s*.55);float a=f(w+vec2(t*.035,0.)),b=f(w*1.4+a*1.9-vec2(t*.03,t*.02));float d=smoothstep(.36,.92,b*(.7+a*.7));
float low=mix(smoothstep(1.,.1,abs(p.x)*.9)*.36+.15,exp(-pow((p.y+.40)*2.1,2.))*1.35+.26,hr);
vec3 col=tn*d*low*.62+vec3(.28,.05,.7)*d*d*low*.5;
vec2 mp=(m-.5*r)/r.y;col+=tn*(.10+d*.34)*exp(-dot(p-mp,p-mp)*7.);
float hl=exp(-dot(p-vec2(0.,.02),p-vec2(0.,.02))*4.2);col+=tn*hl*(.22+.35*d)*hr;
float an=atan(p.x,.95-p.y),ray=0.;ray+=smoothstep(.0,1.,n(vec2(an*9.+t*.05,t*.08)))*smoothstep(.62,.0,abs(an));ray*=smoothstep(-.75,.6,p.y);col+=mix(tn,vec3(.8,.65,1.),.35)*ray*ray*.30*bm*hr;
float fl=smoothstep(-.30,-.5,p.y)*hr;col+=tn*fl*exp(-abs(p.x)*2.4)*.35*(.6+.8*n(vec2(p.x*9.,t*.3)));
vec2 sp=p*34.+vec2(t*.12,-s*5.);vec2 id=floor(sp);float sd=h(id);col+=vec3(.75,.6,1.)*step(.975,sd)*smoothstep(.12,.0,length(fract(sp)-.5))*(.4+.6*sin(t*1.5+sd*80.))*.7;
col*=pw;col*=1.-.45*dot(q-.5,q-.5)*2.;col+=(h(gl_FragCoord.xy+t)-.5)*.018;gl_FragColor=vec4(max(col,0.),1.);}`;
  const sh = (y, s) => { const o = g.createShader(y); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); return o }, P = g.createProgram(); g.attachShader(P, sh(g.VERTEX_SHADER, vs)); g.attachShader(P, sh(g.FRAGMENT_SHADER, fs)); g.linkProgram(P); g.useProgram(P);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(P, 0, 'p'); const al = g.getAttribLocation(P, 'p'); g.enableVertexAttribArray(al); g.vertexAttribPointer(al, 2, g.FLOAT, false, 0, 0);
  const L = n => g.getUniformLocation(P, n), l = { r: L('r'), m: L('m'), t: L('t'), s: L('s'), pw: L('pw'), bm: L('bm'), hr: L('hr'), tn: L('tn') }; let k = 1, mx = innerWidth / 2, my = innerHeight / 2, sx = mx, sy = my, last = 0; const tn = [...u.tint];
  const size = () => { k = Math.min(.5, 620 / innerWidth); c.width = Math.round(innerWidth * k); c.height = Math.round(innerHeight * k); g.viewport(0, 0, c.width, c.height) }; size(); addEventListener('resize', size); addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY }, { passive: true });
  const draw = ms => { requestAnimationFrame(draw); if (document.hidden || u.paused || ms - last < (calm ? 400 : 30)) return; last = ms; sx += (mx - sx) * .12; sy += (my - sy) * .12; for (let i = 0; i < 3; i++) tn[i] += (u.tint[i] - tn[i]) * .08; const hr = u.hero * Math.max(0, 1 - scrollY / innerHeight); g.uniform2f(l.r, c.width, c.height); g.uniform2f(l.m, sx * k, c.height - sy * k); g.uniform1f(l.t, calm ? 9 : ms / 1000); g.uniform1f(l.s, scrollY / innerHeight); g.uniform1f(l.pw, u.pow); g.uniform1f(l.bm, u.beam); g.uniform1f(l.hr, hr); g.uniform3fv(l.tn, tn); g.drawArrays(g.TRIANGLES, 0, 3) }; requestAnimationFrame(draw); return u;
})();
