/* HaHa Baby v2 - iPhone Safari Specialized Blow Detector
 * Explicitly disables echoCancellation / noiseSuppression / autoGainControl
 * so iOS Safari does NOT filter out blowing wind noise, and analyzes
 * mid/high-frequency broadband wind energy to avoid BGM false triggers.
 */
window.HAHA_MIC = (function () {
  let stream = null;
  let ac = null;
  let analyser = null;
  let freqArr = null;
  let timeArr = null;
  let active = false;
  let onBlow = null;
  let onLevel = null;
  let level = 0;
  let windLevel = 0;
  let streak = 0;
  let cooldown = 0;
  let rafId = 0;

  async function start(callback, levelCallback) {
    onBlow = callback || null;
    onLevel = levelCallback || null;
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
      if (ac.state === 'suspended') {
        try { await ac.resume(); } catch (e) {}
      }
      const src = ac.createMediaStreamSource(stream);
      analyser = ac.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.55;
      freqArr = new Uint8Array(analyser.frequencyBinCount);
      timeArr = new Uint8Array(analyser.fftSize);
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
    analyser.getByteFrequencyData(freqArr);
    analyser.getByteTimeDomainData(timeArr);

    // RMS energy
    let sumSq = 0;
    for (let i = 0; i < timeArr.length; i++) {
      const v = (timeArr[i] - 128) / 128;
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / timeArr.length);

    // Frequency bands: blow noise is broadband with strong mid-high hiss energy
    const sr = ac ? ac.sampleRate : 44100;
    const binHz = sr / analyser.fftSize;
    let lowSum = 0, lowCnt = 0;
    let hiSum = 0, hiCnt = 0;
    for (let i = 0; i < freqArr.length; i++) {
      const hz = i * binHz;
      if (hz >= 80 && hz < 700) {
        lowSum += freqArr[i];
        lowCnt++;
      } else if (hz >= 1200 && hz <= 6500) {
        hiSum += freqArr[i];
        hiCnt++;
      }
    }
    const lowAvg = lowCnt ? lowSum / lowCnt : 0;
    const hiAvg = hiCnt ? hiSum / hiCnt : 0;

    // Combine RMS and high-freq wind energy; dampen pure low-freq BGM
    const windScore = Math.max(0, hiAvg * 1.15 - lowAvg * 0.22) + rms * 130;
    const rawLevel = Math.min(100, Math.round(windScore));
    level = Math.round(level * 0.58 + rawLevel * 0.42);

    const hiRatio = (hiAvg + 8) / (lowAvg + 18);
    windLevel = Math.min(100, Math.round(level * Math.min(1.4, hiRatio)));

    if (onLevel) onLevel(windLevel);

    if (cooldown > 0) cooldown--;
    // Sensitive enough for a gentle iPhone blow, guarded against steady low BGM
    if (hiAvg >= 28 && hiRatio >= 0.42 && windLevel >= 34 && cooldown === 0) {
      streak++;
      if (streak >= 4) {
        cooldown = 26;
        streak = 0;
        if (onBlow) onBlow(windLevel);
      }
    } else if (streak > 0) {
      streak--;
    }
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    active = false;
    level = 0;
    windLevel = 0;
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
    onLevel = null;
    onBlow = null;
  }

  return {
    start,
    stop,
    isActive: function () { return active; },
    getLevel: function () { return windLevel || level; }
  };
})();
