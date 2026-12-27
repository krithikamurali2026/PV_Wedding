import { CONFIG } from '../config.js';

/**
 * Lightweight, zero-dependency Web Audio API sound designer.
 * Starts ONLY after the guest's first tap. Respects mute toggle everywhere.
 */
class WeddingSoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.droneNodes = null;
    this.customAudio = null;
  }

  ensureContext() {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted) {
      this.stopDrone();
      if (this.customAudio) {
        this.customAudio.pause();
      }
    }
  }

  // Warm brass flame ignition crackle
  playFlame() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.45);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.14));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(650, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.4);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
  }

  // Sacred bronze temple bell
  playBell() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const partials = [
      { freq: 528, gain: 0.18, decay: 3.2 },
      { freq: 1056, gain: 0.08, decay: 2.1 },
      { freq: 1584, gain: 0.045, decay: 1.5 },
      { freq: 2140, gain: 0.025, decay: 1.0 },
    ];
    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(p.gain, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, now + p.decay);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    });
  }

  unlock() {
    this.ensureContext();
  }

  startNadaswaram() {
    this.playNadaswaramSwell();
  }

  playPetals() {
    this.playChime(1.12);
  }

  playKettimelam() {
    this.playThavil();
    setTimeout(() => this.playThavil(), 180);
    setTimeout(() => this.playBell(), 120);
  }

  // Play the user's real uploaded Nadaswaram & Thavil audio cleanly on lamp ignition!
  playNadaswaramSwell() {
    if (this.muted) return;
    const url = CONFIG.audioUrl || '/audio/nadaswaram.mp3';
    if (url) {
      try {
        if (!this.customAudio) {
          this.customAudio = new Audio(url);
          this.customAudio.volume = 0.5;
          this.customAudio.loop = true;
          this.customAudio.onerror = () => {
            this.customAudio = null;
          };
        }
        this.customAudio.currentTime = 0;
        const p = this.customAudio.play();
        if (p && typeof p.then === 'function') {
          p.catch(() => this.playFallbackDrone());
        }
        return;
      } catch {
        this.playFallbackDrone();
        return;
      }
    }
    this.playFallbackDrone();
  }

  playFallbackDrone() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [293.66, 369.99, 440, 587.33];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = idx === 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.linearRampToValueAtTime(1450, now + 1.8);
      filter.frequency.linearRampToValueAtTime(650, now + 4.4);
      g.gain.setValueAtTime(0.0001, now + idx * 0.16);
      g.gain.linearRampToValueAtTime(idx === 2 ? 0.024 : 0.032, now + 1.2 + idx * 0.16);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 4.8);
      osc.connect(filter).connect(g).connect(ctx.destination);
      osc.start(now + idx * 0.16);
      osc.stop(now + 5.0);
    });
  }

  // Soft thavil celebratory tap
  playThavil() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.16);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  // Gentle wooden thunk when a wish card lands on the kraft board
  playThunk() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.09);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  // Sparkling gold chime for petals, gifts & celebrations
  playChime(pitch = 1) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const base = [659.25, 880, 1174.66];
    base.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * pitch, now + i * 0.065);
      g.gain.setValueAtTime(0.001, now + i * 0.065);
      g.gain.linearRampToValueAtTime(0.075, now + i * 0.065 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.065 + 0.9);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.95);
    });
  }

  // Silky, realistic layered glass bangles (Valayal) chimes — distinct musical chord per colour!
  playBangleChime(colorOrPitch = 1) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 7 distinct auspicious crystal-chime voicings (warm Carnatic-inspired pentatonic bells)
    const profiles = {
      emerald: { notes: [659.25, 880.0, 987.77, 1318.51], step: 0.068, decay: 1.05, brightness: 3600 }, // E5 A5 B5 E6 — fresh dewy
      kumkum:  { notes: [783.99, 987.77, 1174.66, 1567.98], step: 0.056, decay: 0.95, brightness: 4200 }, // G5 B5 D6 G6 — festive joyful
      gold:    { notes: [587.33, 739.99, 880.0, 1174.66, 1479.98], step: 0.062, decay: 1.28, brightness: 3900 }, // D major luminous bell
      peacock: { notes: [739.99, 880.0, 1108.73, 1318.51], step: 0.075, decay: 1.18, brightness: 3500 }, // serene teal shimmer
      saffron: { notes: [880.0, 1108.73, 1318.51], step: 0.052, decay: 0.9, brightness: 4400 }, // sunny sparkling triplet
      lotus:   { notes: [523.25, 659.25, 783.99, 987.77], step: 0.082, decay: 1.32, brightness: 3200 }, // tender romantic Cmaj7
      indigo:  { notes: [493.88, 739.99, 987.77, 1244.51], step: 0.078, decay: 1.35, brightness: 3100 }, // deep twilight crystal
    };

    const pitch = typeof colorOrPitch === 'number' ? colorOrPitch : 1;
    const p = (typeof colorOrPitch === 'string' && profiles[colorOrPitch]) || {
      notes: [659.25 * pitch, 880.0 * pitch, 1174.66 * pitch, 1318.51 * pitch],
      step: 0.062,
      decay: 1.05,
      brightness: 3800,
    };

    // Master silky lowpass + gentle compression feel so chimes never sound harsh/shrill
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(p.brightness, now);
    lp.Q.value = 0.7;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.85, now);
    lp.connect(master).connect(ctx.destination);

    // Delicate 12ms glass-kiss transient for realistic valayal clink
    const tLen = Math.floor(ctx.sampleRate * 0.018);
    const tBuf = ctx.createBuffer(1, tLen, ctx.sampleRate);
    const tData = tBuf.getChannelData(0);
    for (let i = 0; i < tLen; i++) {
      tData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.004));
    }
    const tick = ctx.createBufferSource();
    tick.buffer = tBuf;
    const tickFilter = ctx.createBiquadFilter();
    tickFilter.type = 'bandpass';
    tickFilter.frequency.setValueAtTime(p.brightness * 0.85, now);
    tickFilter.Q.value = 4.2;
    const tickGain = ctx.createGain();
    tickGain.gain.setValueAtTime(0.06, now);
    tickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
    tick.connect(tickFilter).connect(tickGain).connect(lp);
    tick.start(now);

    // Warm layered crystal bell partials per note in the arpeggio
    p.notes.forEach((freq, i) => {
      const start = now + i * p.step;
      const dur = p.decay * (1 - i * 0.05);
      const baseVol = 0.062 - i * 0.007;
      // Fundamental (warm body) + subtle octave + soft glass shimmer overtone
      [
        { mult: 1.0, vol: baseVol, d: dur },
        { mult: 2.0, vol: baseVol * 0.28, d: dur * 0.62 },
        { mult: 2.756, vol: baseVol * 0.1, d: dur * 0.34 },
      ].forEach((part) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * part.mult, start);
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(Math.max(0.001, part.vol), start + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, start + part.d);
        osc.connect(g).connect(lp);
        osc.start(start);
        osc.stop(start + part.d + 0.04);
      });
    });
  }

  // Soft auspicious silver coin (Velli Kasu) ring
  playCoinChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const partials = [
      { freq: 1480, gain: 0.055, decay: 0.9 },
      { freq: 2217.5, gain: 0.032, decay: 0.65 },
      { freq: 3136, gain: 0.02, decay: 0.48 },
    ];
    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(p.gain, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.decay + 0.04);
    });
  }

  // Soft silk-pallu page wipe whoosh
  playSilk() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.25);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI) * 0.25;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(900, now);
    f.frequency.exponentialRampToValueAtTime(2400, now + 0.22);
    f.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    src.connect(f).connect(g).connect(ctx.destination);
    src.start(now);
  }

  stopDrone() {
    if (this.droneNodes) {
      this.droneNodes.forEach((n) => {
        try { n.stop(); } catch { /* ignore */ }
      });
      this.droneNodes = null;
    }
  }
}

export const sound = new WeddingSoundEngine();
