// ============================================================================
// Zero-Latency Procedural Web Audio Synthesizer + Telegram HapticFeedback Bridge
// Crisp CS2 roulette mechanical ticks, rare drop fanfare, Plinko/Duck/Rocket FX
// ============================================================================

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.haptics = true;
    this.lastHaptic = 0;

    // Unlock AudioContext on first touch/click (iOS WebView requirement)
    const unlock = () => {
      this.ensureCtx();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    });
  }

  ensureCtx() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
    }
  }

  haptic(type = 'light') {
    if (!this.haptics) return;
    const now = performance.now();
    if (type === 'selection' && now - this.lastHaptic < 48) return;
    this.lastHaptic = now;
    const tg = window.Telegram?.WebApp?.HapticFeedback;
    if (!tg) return;
    try {
      if (type === 'selection') tg.selectionChanged();
      else if (type === 'success' || type === 'error' || type === 'warning') tg.notificationOccurred(type);
      else tg.impactOccurred(type);
    } catch {}
  }

  tone(freq, dur = 0.08, type = 'sine', vol = 0.12, slideTo = null, delay = 0) {
    if (!this.enabled) return;
    this.ensureCtx();
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  click() {
    this.tone(680, 0.035, 'triangle', 0.07, 420);
    this.haptic('light');
  }

  rouletteTick(speedRatio = 1) {
    const pitch = 520 + Math.min(1, Math.max(0, speedRatio)) * 340;
    this.tone(pitch, 0.028, 'triangle', 0.085, pitch * 0.6);
    this.haptic('selection');
  }

  boxOpen() {
    this.tone(240, 0.16, 'sine', 0.14, 580);
    this.tone(480, 0.18, 'triangle', 0.09, 760, 0.05);
    this.haptic('medium');
  }

  dropReveal(tier = 0) {
    if (tier <= 0) {
      this.tone(440, 0.14, 'sine', 0.10, 520);
      this.haptic('light');
    } else if (tier === 1) {
      [523, 659, 784].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.11, null, i * 0.065));
      this.haptic('success');
    } else if (tier === 2) {
      [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.13, null, i * 0.06));
      this.haptic('success');
    } else {
      // Legendary / Mythic cinematic fanfare
      const notes = [392, 523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((f, i) => {
        this.tone(f, 0.42, 'triangle', 0.14, null, i * 0.07);
        this.tone(f * 0.5, 0.45, 'sine', 0.09, null, i * 0.07);
      });
      this.haptic('heavy');
      setTimeout(() => this.haptic('success'), 180);
    }
  }

  lose() {
    this.tone(300, 0.16, 'sawtooth', 0.07, 170);
    this.tone(210, 0.22, 'triangle', 0.08, 120, 0.1);
    this.haptic('error');
  }

  plinkoPeg(row = 0) {
    const f = 540 + row * 28;
    this.tone(f, 0.03, 'sine', 0.05, f * 1.15);
  }

  plinkoHit(mult = 1) {
    if (mult >= 3) this.dropReveal(2);
    else if (mult >= 1) this.tone(620, 0.12, 'triangle', 0.1, 880);
    else this.tone(260, 0.1, 'sine', 0.07, 200);
  }

  duckHop(step = 0) {
    const base = 360 + step * 55;
    this.tone(base, 0.09, 'sine', 0.12, base * 1.45);
    this.haptic('medium');
  }

  rocketBoom() {
    this.tone(160, 0.35, 'sawtooth', 0.15, 38);
    this.tone(95, 0.42, 'square', 0.08, 28, 0.03);
    this.haptic('heavy');
  }
}

export const sound = new SoundEngine();
