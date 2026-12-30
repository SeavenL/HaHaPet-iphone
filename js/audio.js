/* HaHa Baby v3 - Web Audio API Engine (16-bit Zero-Noise BGM + Smooth LPF + 28 Denoised Voice Clips) */
window.HAHA_AUDIO = (function () {
  let ctx = null;
  let unlocked = false;
  let muted = false;
  let bgmVol = 0.55;
  let sfxOn = true;

  const musicBuffers = {};
  const voiceBuffers = {};
  let currentMusicKey = null;
  let musicSource = null;
  let musicGain = null;
  let musicFilter = null;
  let voiceSource = null;
  let duckTimer = null;
  let loadingStarted = false;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      musicFilter = ctx.createBiquadFilter();
      musicFilter.type = 'lowpass';
      musicFilter.frequency.value = 4200;
      musicFilter.Q.value = 0.5;
      musicGain = ctx.createGain();
      musicGain.gain.value = muted ? 0 : bgmVol;
      musicFilter.connect(musicGain);
      musicGain.connect(ctx.destination);
    }
    return ctx;
  }

  async function fetchDecode(url) {
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      const ac = ensureCtx();
      if (!ac) return null;
      return await ac.decodeAudioData(arr);
    } catch (e) {
      return null;
    }
  }

  function preloadAll() {
    if (loadingStarted) return;
    loadingStarted = true;
    const D = window.HAHA_DATA;
    Object.keys(D.MUSIC_FILES).forEach(function (k) {
      fetchDecode(D.MUSIC_FILES[k]).then(function (buf) {
        if (buf) {
          musicBuffers[k] = buf;
          if (currentMusicKey === k && unlocked && !musicSource) {
            playMusic(k);
          }
        }
      });
    });
    D.VOICE_LIST.forEach(function (name, idx) {
      setTimeout(function () {
        fetchDecode('assets/voice/' + name + '.wav').then(function (buf) {
          if (buf) voiceBuffers[name] = buf;
        });
      }, idx * 45);
    });
  }

  function unlock() {
    const ac = ensureCtx();
    if (!ac) return;
    if (ac.state === 'suspended') {
      ac.resume().catch(function () {});
    }
    if (!unlocked) {
      try {
        const buf = ac.createBuffer(1, 1, 22050);
        const src = ac.createBufferSource();
        src.buffer = buf;
        src.connect(ac.destination);
        src.start(0);
      } catch (e) {}
      unlocked = true;
    }
    preloadAll();
    if (currentMusicKey && !musicSource && musicBuffers[currentMusicKey]) {
      playMusic(currentMusicKey);
    }
  }

  function suspendForBackground() {
    if (ctx && ctx.state === 'running') {
      try { ctx.suspend(); } catch (e) {}
    }
  }

  function resumeFromBackground() {
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().then(function () {
        if (currentMusicKey && !musicSource && musicBuffers[currentMusicKey] && !muted) {
          playMusic(currentMusicKey);
        }
      }).catch(function () {});
    }
  }

  function applyMusicGain(target, rampSec) {
    if (!ctx || !musicGain) return;
    const now = ctx.currentTime;
    musicGain.gain.cancelScheduledValues(now);
    musicGain.gain.setValueAtTime(musicGain.gain.value, now);
    musicGain.gain.linearRampToValueAtTime(target, now + (rampSec || 0.2));
  }

  function playMusic(key) {
    if (!key || !window.HAHA_DATA.MUSIC_FILES[key]) return;
    if (currentMusicKey === key && musicSource) return;
    currentMusicKey = key;
    if (!unlocked) return;
    const buf = musicBuffers[key];
    if (!buf) {
      fetchDecode(window.HAHA_DATA.MUSIC_FILES[key]).then(function (b) {
        if (b) {
          musicBuffers[key] = b;
          if (currentMusicKey === key && !musicSource) playMusic(key);
        }
      });
      return;
    }
    stopMusic(false);
    const ac = ensureCtx();
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(musicFilter || musicGain);
    src.start(0);
    musicSource = src;
    applyMusicGain(muted ? 0 : bgmVol, 0.35);
  }

  function fadeOutMusic(sec) {
    if (!ctx || !musicGain) return;
    applyMusicGain(0, sec || 0.7);
    setTimeout(function () { stopMusic(true); }, Math.round((sec || 0.7) * 1000) + 50);
  }

  function stopMusic(clearKey) {
    if (musicSource) {
      try { musicSource.stop(); } catch (e) {}
      try { musicSource.disconnect(); } catch (e) {}
      musicSource = null;
    }
    if (clearKey) currentMusicKey = null;
  }

  function duckBgm(durationSec) {
    if (!ctx || !musicGain || muted) return;
    applyMusicGain(bgmVol * 0.22, 0.08);
    if (duckTimer) clearTimeout(duckTimer);
    duckTimer = setTimeout(function () {
      applyMusicGain(muted ? 0 : bgmVol, 0.38);
    }, Math.max(400, durationSec * 1000));
  }

  function playVoice(name) {
    if (muted || !name) return;
    unlock();
    const ac = ensureCtx();
    if (!ac) return;
    const startBuf = function (buf) {
      if (!buf || muted) return;
      if (voiceSource) {
        try { voiceSource.stop(); } catch (e) {}
        voiceSource = null;
      }
      const src = ac.createBufferSource();
      src.buffer = buf;
      const g = ac.createGain();
      g.gain.value = 0.95;
      src.connect(g);
      g.connect(ac.destination);
      src.onended = function () {
        if (voiceSource === src) voiceSource = null;
      };
      voiceSource = src;
      duckBgm(buf.duration + 0.12);
      src.start(0);
    };
    if (voiceBuffers[name]) {
      startBuf(voiceBuffers[name]);
    } else {
      fetchDecode('assets/voice/' + name + '.wav').then(function (b) {
        if (b) {
          voiceBuffers[name] = b;
          startBuf(b);
        }
      });
    }
  }

  // Soft warm marimba/sine tone helper (ZERO harsh square waves!)
  function tone(freq, dur, vol, delay, endFreq) {
    if (muted || !sfxOn) return;
    const ac = ensureCtx();
    if (!ac || ac.state !== 'running') return;
    const t0 = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol || 0.14, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function playSfx(kind) {
    if (muted || !sfxOn) return;
    unlock();
    switch (kind) {
      case 'click':
        // Soft wooden marimba tap
        tone(587, 0.055, 0.075, 0, 440);
        break;
      case 'soft_err':
        // Warm dual-tone wooden marimba chime (never harsh square wave!)
        tone(392, 0.14, 0.15, 0, 370);
        tone(311, 0.22, 0.14, 0.11, 294);
        break;
      case 'coin':
      case 'register':
        tone(880, 0.10, 0.12, 0);
        tone(1174, 0.18, 0.13, 0.08);
        break;
      case 'win':
        tone(523, 0.11, 0.12, 0);
        tone(659, 0.11, 0.12, 0.08);
        tone(784, 0.13, 0.12, 0.16);
        tone(1046, 0.26, 0.14, 0.24);
        break;
      case 'eat':
        tone(420, 0.07, 0.11, 0, 560);
        tone(480, 0.08, 0.10, 0.09, 620);
        break;
      case 'bubble':
        tone(520, 0.09, 0.09, 0, 960);
        break;
      case 'pet':
        tone(587, 0.09, 0.10, 0, 740);
        tone(784, 0.14, 0.09, 0.07, 880);
        break;
      case 'blow':
        tone(330, 0.16, 0.07, 0, 180);
        break;
      case 'lamp':
        tone(523, 0.08, 0.09, 0, 659);
        break;
      case 'wake':
        tone(440, 0.12, 0.11, 0);
        tone(554, 0.12, 0.11, 0.09);
        tone(659, 0.22, 0.12, 0.18);
        break;
      default:
        tone(600, 0.06, 0.08, 0);
    }
  }

  function haptic(ms) {
    try {
      if (navigator.vibrate) navigator.vibrate(ms || 12);
    } catch (e) {}
  }

  function setMuted(m) {
    muted = !!m;
    applyMusicGain(muted ? 0 : bgmVol, 0.12);
    if (muted && voiceSource) {
      try { voiceSource.stop(); } catch (e) {}
      voiceSource = null;
    }
  }

  function isMuted() { return muted; }

  function setVolume(v) {
    bgmVol = Math.max(0, Math.min(1, v));
    if (!muted) applyMusicGain(bgmVol, 0.12);
  }

  function getVolume() { return bgmVol; }
  function setSfxOn(on) { sfxOn = !!on; }
  function isSfxOn() { return sfxOn; }

  return {
    unlock, preloadAll, suspendForBackground, resumeFromBackground,
    playMusic, stopMusic, fadeOutMusic, playVoice,
    playSfx, haptic, setMuted, isMuted, setVolume, getVolume,
    setSfxOn, isSfxOn
  };
})();
