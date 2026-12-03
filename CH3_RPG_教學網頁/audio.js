// ============================================================================
// 小叮噹卡通 RPG 音效引擎（純 Web Audio API 合成：秘密道具音效、煙花施放、銅鑼燒回復）
// ============================================================================

const RPGAudio = (() => {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = "triangle", gainVal = 0.12, delay = 0, endFreq = null) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoisePop(delay = 0, gainVal = 0.11, duration = 0.22) {
    const c = ensureCtx();
    if (!c) return;
    const sampleRate = c.sampleRate;
    const len = Math.floor(sampleRate * duration);
    const buffer = c.createBuffer(1, len, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8);
    }
    const src = c.createBufferSource();
    src.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1100;
    filter.Q.value = 0.8;

    const gain = c.createGain();
    const now = c.currentTime + delay;
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
  }

  return {
    isMuted: () => muted,
    toggleMute: () => {
      muted = !muted;
      return muted;
    },
    click() {
      playTone(640, 0.06, "triangle", 0.08, 0, 820);
    },
    // 拿出秘密道具的經典「登登登～」輕快上行音
    spell() {
      playTone(523.25, 0.1, "triangle", 0.11, 0);
      playTone(659.25, 0.1, "triangle", 0.11, 0.07);
      playTone(783.99, 0.12, "triangle", 0.12, 0.14);
      playTone(1046.5, 0.22, "sine", 0.13, 0.21);
    },
    hit() {
      // 空氣砲「碰！」
      playTone(260, 0.12, "sine", 0.14, 0, 90);
      playTone(660, 0.12, "triangle", 0.11, 0.06, 990);
    },
    crit() {
      playTone(523, 0.09, "triangle", 0.12, 0, 1046);
      playTone(659, 0.11, "triangle", 0.12, 0.06, 1318);
      playTone(784, 0.2, "sine", 0.14, 0.12, 1568);
    },
    damage() {
      playTone(180, 0.18, "sawtooth", 0.11, 0, 75);
      playTone(130, 0.2, "square", 0.08, 0.08, 60);
    },
    balance() {
      playTone(587.33, 0.14, "sine", 0.1, 0);
      playTone(783.99, 0.18, "sine", 0.1, 0.08);
      playTone(1046.5, 0.25, "sine", 0.12, 0.16);
    },
    error() {
      playTone(220, 0.14, "sawtooth", 0.1, 0, 150);
      playTone(170, 0.2, "sawtooth", 0.1, 0.12, 115);
    },
    levelUp() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, i) => playTone(n, 0.2, "triangle", 0.13, i * 0.09));
    },
    victory() {
      const notes = [523.25, 659.25, 783.99, 659.25, 1046.5];
      const times = [0, 0.1, 0.2, 0.31, 0.42];
      notes.forEach((n, i) => playTone(n, 0.24, "triangle", 0.13, times[i]));
    },
    // 全螢幕慶祝煙花：咻——砰！閃爍歡慶和弦！
    fireworks() {
      // 第一發升空＋綻放
      playTone(340, 0.26, "sine", 0.08, 0, 1280);
      playNoisePop(0.27, 0.14, 0.28);
      playTone(1046.5, 0.16, "triangle", 0.11, 0.28);
      playTone(1318.5, 0.18, "sine", 0.1, 0.35);
      // 第二發升空＋綻放
      playTone(400, 0.24, "sine", 0.08, 0.38, 1450);
      playNoisePop(0.62, 0.14, 0.3);
      playTone(1174.7, 0.16, "triangle", 0.1, 0.64);
      playTone(1568, 0.26, "sine", 0.12, 0.72);
      // 歡樂叮噹慶祝和弦
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
        playTone(n, 0.28, "triangle", 0.09, 0.85 + i * 0.08);
      });
    }
  };
})();
