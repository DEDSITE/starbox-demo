// ============================================================================
// 60 FPS Dual-Layer Canvas FX Engine (Starfield + Winter Snow + Fireworks/Sparks)
// Plus Interactive 3D Pointer-Tilt Micro-Physics for Cards
// ============================================================================

export class FXEngine {
  constructor(bgCanvas, fgCanvas) {
    this.bg = bgCanvas;
    this.fg = fgCanvas;
    this.bgCtx = bgCanvas.getContext('2d');
    this.fgCtx = fgCanvas.getContext('2d');
    this.theme = 'regular';
    this.stars = [];
    this.flakes = [];
    this.particles = [];
    this.rings = [];
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.running = true;

    this.resize();
    this.seedAmbient();
    window.addEventListener('resize', () => this.resize());
    document.addEventListener('visibilitychange', () => {
      this.running = !document.hidden;
      if (this.running) this.loop();
    });
    this.loop();
  }

  setTheme(theme) {
    this.theme = theme;
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.w = w;
    this.h = h;
    for (const c of [this.bg, this.fg]) {
      c.width = Math.floor(w * this.dpr);
      c.height = Math.floor(h * this.dpr);
      c.style.width = `${w}px`;
      c.style.height = `${h}px`;
    }
    this.bgCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.fgCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  seedAmbient() {
    this.stars = Array.from({ length: 48 }, () => ({
      x: Math.random() * this.w,
      y: Math.random() * this.h,
      r: 0.7 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.012 + Math.random() * 0.02,
    }));
    this.flakes = Array.from({ length: 54 }, () => ({
      x: Math.random() * this.w,
      y: Math.random() * this.h,
      r: 1.5 + Math.random() * 3.2,
      vy: 0.45 + Math.random() * 1.15,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.015 + Math.random() * 0.02,
      alpha: 0.25 + Math.random() * 0.55,
    }));
  }

  burst(x, y, color = '#FACC15', intensity = 1) {
    const count = Math.floor(26 * intensity);
    const palette = intensity >= 2
      ? [color, '#FACC15', '#FFFFFF', '#38BDF8', '#F43F5E']
      : [color, '#FFFFFF', '#FACC15'];

    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = (2.4 + Math.random() * 6.5) * Math.min(1.6, 0.8 + intensity * 0.35);
      this.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (1.8 * Math.min(intensity, 2)),
        size: 3 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        color: palette[i % palette.length],
        life: 1,
        decay: 0.014 + Math.random() * 0.012,
        star: i % 3 === 0,
      });
    }

    this.rings.push({
      x, y,
      r: 12,
      maxR: 110 + intensity * 65,
      color,
      life: 1,
    });
  }

  epicShow(color = '#FACC15') {
    const cx = this.w / 2;
    const cy = this.h * 0.45;
    this.burst(cx, cy, color, 2.6);
    setTimeout(() => this.burst(cx - 90, cy - 40, '#FACC15', 1.6), 170);
    setTimeout(() => this.burst(cx + 90, cy - 30, '#38BDF8', 1.6), 320);
  }

  drawStar(ctx, x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  loop = () => {
    if (!this.running) return;

    // 1. Background Ambient Layer
    const b = this.bgCtx;
    b.clearRect(0, 0, this.w, this.h);

    for (const s of this.stars) {
      s.phase += s.speed;
      const a = 0.16 + 0.34 * (0.5 + 0.5 * Math.sin(s.phase));
      b.fillStyle = `rgba(226, 232, 240, ${a.toFixed(2)})`;
      b.beginPath();
      b.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      b.fill();
    }

    if (this.theme === 'winter') {
      for (const f of this.flakes) {
        f.y += f.vy;
        f.sway += f.swaySpeed;
        f.x += Math.sin(f.sway) * 0.55;
        if (f.y > this.h + 10) { f.y = -10; f.x = Math.random() * this.w; }
        if (f.x < -10) f.x = this.w + 10;
        if (f.x > this.w + 10) f.x = -10;
        b.fillStyle = `rgba(224, 242, 254, ${f.alpha})`;
        b.beginPath();
        b.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        b.fill();
      }
    }

    // 2. Foreground Burst / Fireworks Layer
    const f = this.fgCtx;
    f.clearRect(0, 0, this.w, this.h);

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const ring = this.rings[i];
      ring.r += (ring.maxR - ring.r) * 0.14;
      ring.life -= 0.032;
      if (ring.life <= 0) {
        this.rings.splice(i, 1);
        continue;
      }
      f.save();
      f.globalAlpha = ring.life * 0.7;
      f.strokeStyle = ring.color;
      f.lineWidth = 3 * ring.life;
      f.beginPath();
      f.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
      f.stroke();
      f.restore();
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15;
      p.vx *= 0.985;
      p.rot += p.vrot;
      p.life -= p.decay;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      f.save();
      f.globalAlpha = Math.max(0, p.life);
      f.fillStyle = p.color;
      if (p.star) {
        this.drawStar(f, p.x, p.y, p.size * 1.4, p.rot);
      } else {
        f.translate(p.x, p.y);
        f.rotate(p.rot);
        f.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      }
      f.restore();
    }

    requestAnimationFrame(this.loop);
  };
}

// 3D interactive card tilt + pointer-tracked specular light
export function attach3DTilt(containerSelector = '[data-tilt]') {
  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest(containerSelector);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;
    el.style.setProperty('--mx', `${x.toFixed(0)}px`);
    el.style.setProperty('--my', `${y.toFixed(0)}px`);
    el.style.transform = `perspective(800px) rotateX(${(-py * 10).toFixed(2)}deg) rotateY(${(px * 10).toFixed(2)}deg) translateY(-3px)`;
  });
  document.addEventListener('pointerout', (e) => {
    const el = e.target.closest(containerSelector);
    if (el && !el.contains(e.relatedTarget)) {
      el.style.transform = '';
    }
  });
}
