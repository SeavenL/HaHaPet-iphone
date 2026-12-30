/* HaHa Baby v9.0 - iPhone Web Microphone Blow Detector (Safe Fallback Included) */
window.HAHA_MIC = (function () {
  let stream = null;
  let ac = null;
  let analyser = null;
  let dataArr = null;
  let active = false;
  let onBlow = null;
  let level = 0;
  let streak = 0;
  let cooldown = 0;
  let rafId = 0;

  async function start(callback) {
    onBlow = callback;
    if (active) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return false;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false
        }
      });
      const AC = window.AudioContext || window.webkitAudioContext;
      ac = new AC();
      const src = ac.createMediaStreamSource(stream);
      analyser = ac.createAnalyser();
      analyser.fftSize = 256;
      dataArr = new Uint8Array(analyser.frequencyBinCount);
      src.connect(analyser);
      active = true;
      streak = 0;
      cooldown = 0;
      loop();
      return true;
    } catch (e) {
      active = false;
      return false;
    }
  }

  function loop() {
    if (!active || !analyser) return;
    analyser.getByteTimeDomainData(dataArr);
    let sum = 0;
    for (let i = 0; i < dataArr.length; i++) {
      const v = (dataArr[i] - 128) / 128;
      sum += v * v;
    }
    const rms = Math.sqrt(sum / dataArr.length);
    const rawLevel = Math.min(100, Math.round(rms * 360));
    level = Math.round(level * 0.65 + rawLevel * 0.35);

    if (cooldown > 0) cooldown--;
    if (level >= 38 && cooldown === 0) {
      streak++;
      if (streak >= 4) {
        cooldown = 36;
        streak = 0;
        if (onBlow) onBlow(level);
      }
    } else if (streak > 0) {
      streak--;
    }
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    active = false;
    level = 0;
    if (rafId) cancelAnimationFrame(rafId);
    if (stream) {
      stream.getTracks().forEach(function (t) { t.stop(); });
      stream = null;
    }
    if (ac) {
      try { ac.close(); } catch (e) {}
      ac = null;
    }
    analyser = null;
  }

  return {
    start,
    stop,
    isActive: function () { return active; },
    getLevel: function () { return level; }
  };
})();
