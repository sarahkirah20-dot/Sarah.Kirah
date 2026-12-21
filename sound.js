/* Sound: the film's soundtrack, then a quiet violin theme on a loop.
   Sound is on by default. Browsers only allow audio after the visitor's first click, tap or key press,
   so the film starts silent and its soundtrack joins in, in time, at that first touch. */
window.Sound = (() => {
  const A = window.AudioContext || window.webkitAudioContext, LOOP = 61.0345; let ctx, film, theme, fSrc, fGain, mSrc, mGain, on = true, btn, custom = '', filmT = null;
  const pref = v => { try { if (v === undefined) return localStorage.kirahSound; localStorage.kirahSound = v } catch { } }, raw = {}, get = u => raw[u] ||= fetch(/^sound\//.test(u) ? u + '?v=6' : u).then(r => { if (!r.ok) throw 0; return r.arrayBuffer() }).catch(() => { delete raw[u]; return null });
  const make = () => { if (!A) return false; ctx ||= new A(); return true }, live = () => ctx && ctx.state === 'running';
  const dec = async u => { const b = await get(u); return b && make() ? new Promise(r => { const p = ctx.decodeAudioData(b.slice(0), r, () => r(null)); p?.catch?.(() => r(null)) }) : null };
  const open = () => { if (!make()) return false; ctx.resume(); return true }, level = () => { const v = +window.SITE.settings.musicLevel; return .4 * (v >= 0 && v <= 100 ? v : 50) / 100 };
  const paint = () => { if (btn) { btn.setAttribute('aria-pressed', on); btn.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on') } };
  const loadFilm = () => film ? Promise.resolve(film) : dec('sound/film.mp3').then(b => film = b);
  async function music(delay = 0, fade = 5) {
    const u = window.App?.url(window.SITE.settings.music) || 'sound/theme.mp3'; if (!make() || mSrc) return; mSrc = 'loading'; if (!theme || custom !== u) { theme = await dec(u); custom = u } if (!theme || !on || mSrc !== 'loading' || filmT) { if (mSrc === 'loading') mSrc = null; return }
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = theme; s.loop = true; if (u === 'sound/theme.mp3' && theme.duration > LOOP + .2) { s.loopStart = .1; s.loopEnd = .1 + LOOP } const t = ctx.currentTime + delay; g.gain.setValueAtTime(0, ctx.currentTime); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level(), t + fade); s.connect(g).connect(ctx.destination); s.start(t); mSrc = s; mGain = g;
  }
  const fadeOut = (s, g, d) => { if (!s || !g || !s.stop) return; const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + d); s.stop(t + d + .05) };
  const quiet = (d = .6) => { fadeOut(mSrc, mGain, d); mSrc = mGain = null };
  function startFilm() { // play the soundtrack from wherever the film is now
    if (!on || !filmT || !film || !live() || fSrc) return; const at = filmT(); if (at >= film.duration - .05) return;
    fSrc = ctx.createBufferSource(); fGain = ctx.createGain(); fSrc.buffer = film; fGain.gain.setValueAtTime(0, ctx.currentTime); fGain.gain.linearRampToValueAtTime(1, ctx.currentTime + (at > .05 ? .25 : .01)); fSrc.connect(fGain).connect(ctx.destination); fSrc.start(0, at); const me = fSrc; fSrc.onended = () => { if (fSrc === me) fSrc = null };
  }
  let viaBtn = false;
  function unlock(e) { if (e?.target?.closest?.('#snd')) viaBtn = true; if (e?.target?.closest?.('#gate')) { for (const n of ['pointerdown', 'keydown', 'touchend']) removeEventListener(n, unlock, true); open(); return } for (const n of ['pointerdown', 'keydown', 'touchend']) removeEventListener(n, unlock, true); if (!open()) return; ctx.resume().then(() => { if (!on) return; if (filmT) startFilm(); else music(0, 2.5) }) }
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : on && ctx.resume() });
  return {
    get on() { return on },
    filmStart(getT) { filmT = getT; quiet(.3); if (fSrc) { fadeOut(fSrc, fGain, .2); fSrc = null } loadFilm().then(startFilm) },
    skipFilm() { if (fSrc) fadeOut(fSrc, fGain, .5); fSrc = null }, after(skipped) { filmT = null; if (on) music(skipped ? .4 : 2.6, skipped ? 4 : 6) },
    set(v) { on = v; pref(v ? 'on' : 'off'); paint(); if (v) { open(); if (filmT) startFilm(); else music(0, 2.5) } else { quiet(.5); this.skipFilm() } }, refresh() { if (mGain && mSrc?.stop) { const u = window.App.url(window.SITE.settings.music) || 'sound/theme.mp3'; if (u !== custom) { quiet(.4); music(0, 2) } else mGain.gain.linearRampToValueAtTime(level(), ctx.currentTime + .3) } },
    init(b) { btn = b; if (!A) return b.hidden = true; on = pref() !== 'off'; b.onclick = e => { e.stopPropagation(); if (viaBtn) { viaBtn = false; if (on) return } this.set(!on) }; paint(); loadFilm(); for (const n of ['pointerdown', 'keydown', 'touchend']) addEventListener(n, unlock, true) },
    choose(v) { on = v; pref(v ? 'on' : 'off'); paint(); if (!v) { this.skipFilm(); quiet(.3); return } if (open()) ctx.resume().then(() => { if (!on) return; if (filmT) startFilm(); else music(0, 2.5) }) },
    blip(c) { // Kirah's voice: one soft robot chirp per letter
      if (!on || !live()) return; const t = ctx.currentTime, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), hz = 430 + (c * 37 % 9) * 42;
      o.type = 'square'; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(hz * 1.22, t + .05); f.type = 'lowpass'; f.frequency.value = 1700; f.Q.value = 4;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + .075); o.connect(f).connect(g).connect(ctx.destination); o.start(t); o.stop(t + .09);
    },
    resumeLater() { }
  };
})();
