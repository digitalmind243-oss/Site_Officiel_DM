/*!
 * DotGrid : fond de points interactif (canvas), inspiré du langage visuel de Google Stitch.
 * Usage : <div class="dot-grid" data-dot-grid></div> dans un conteneur en position: relative.
 * Options via attributs data-* : data-spacing, data-influence, data-radius, data-max-radius.
 * Couleurs via CSS : --dg-rgb (points) et --dg-accent-rgb (points proches du curseur), ex. "157 176 211".
 */
(() => {
  'use strict';

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = t => t * t * (3 - 2 * t);
  const parseRgb = (value, fallback) => {
    const n = String(value).match(/[\d.]+/g);
    return n && n.length >= 3 ? n.slice(0, 3).map(Number) : fallback;
  };

  class DotGrid {
    constructor(el, options = {}) {
      const d = el.dataset;
      this.el = el;
      this.o = Object.assign({
        spacing: +d.spacing || 30,        // écart entre les points (desktop)
        mobileSpacing: 24,                // écart sur petits écrans
        radius: +d.radius || 1.15,        // rayon de repos
        maxRadius: +d.maxRadius || 3.4,   // rayon maximal près du curseur
        influence: +d.influence || 190,   // distance d'influence du curseur (px)
        baseAlpha: 0.2,                   // opacité de repos
        maxAlpha: 0.95,                   // opacité maximale
        ripple: 5,                        // amplitude de l'onde (px)
        idle: 0.07,                       // amplitude du mouvement organique
        follow: 0.14,                     // lissage du suivi du curseur
      }, options);

      this.canvas = document.createElement('canvas');
      this.canvas.setAttribute('aria-hidden', 'true');
      this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
      el.appendChild(this.canvas);
      this.ctx = this.canvas.getContext('2d');

      this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.visible = true;
      this.raf = 0;
      this.pointer = { x: 0, y: 0, sx: 0, sy: 0, strength: 0, active: false, seen: false };

      this.onMove = this.onMove.bind(this);
      this.onLeave = this.onLeave.bind(this);
      this.frame = this.frame.bind(this);

      this.resize();
      this.ro = new ResizeObserver(() => { this.resize(); if (this.reduced || !this.raf) this.draw(0); });
      this.ro.observe(el);

      this.io = new IntersectionObserver(([e]) => {
        this.visible = e.isIntersecting;
        this.visible ? this.start() : this.stop();
      });
      this.io.observe(el);

      addEventListener('pointermove', this.onMove, { passive: true });
      addEventListener('pointerdown', this.onMove, { passive: true });
      addEventListener('pointerup', this.onLeave, { passive: true });
      addEventListener('pointercancel', this.onLeave, { passive: true });
      document.documentElement.addEventListener('mouseleave', this.onLeave);
      addEventListener('blur', this.onLeave);
      document.addEventListener('visibilitychange', () => (document.hidden ? this.stop() : this.visible && this.start()));

      if (this.reduced) this.draw(0); else this.start();
    }

    resize() {
      const { clientWidth: w, clientHeight: h } = this.el;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      this.w = w; this.h = h;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sp = w < 640 ? this.o.mobileSpacing : this.o.spacing;
      this.sp = sp;
      this.cols = Math.floor(w / sp) + 1;
      this.rows = Math.floor(h / sp) + 1;
      // grille centrée dans le conteneur
      this.ox = (w - (this.cols - 1) * sp) / 2;
      this.oy = (h - (this.rows - 1) * sp) / 2;
      const cs = getComputedStyle(this.el);
      this.base = parseRgb(cs.getPropertyValue('--dg-rgb'), [157, 176, 211]);
      this.accent = parseRgb(cs.getPropertyValue('--dg-accent-rgb'), [96, 156, 255]);
    }

    onMove(e) {
      const r = this.el.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const m = this.o.influence;
      const near = x > -m && x < r.width + m && y > -m && y < r.height + m;
      const p = this.pointer;
      if (!near) { p.active = false; return; }
      p.x = x; p.y = y; p.active = true;
      if (!p.seen) { p.sx = x; p.sy = y; p.seen = true; }
    }

    onLeave() { this.pointer.active = false; }

    start() { if (!this.raf && !this.reduced) this.raf = requestAnimationFrame(this.frame); }
    stop() { cancelAnimationFrame(this.raf); this.raf = 0; }

    frame(now) {
      const p = this.pointer;
      p.sx += (p.x - p.sx) * this.o.follow;
      p.sy += (p.y - p.sy) * this.o.follow;
      p.strength += ((p.active ? 1 : 0) - p.strength) * (p.active ? 0.1 : 0.045);
      this.draw(now / 1000);
      this.raf = requestAnimationFrame(this.frame);
    }

    draw(time) {
      const { ctx, o, sp, cols, rows, ox, oy, base, accent } = this;
      const p = this.pointer, s = p.strength, infl = o.influence;
      ctx.clearRect(0, 0, this.w, this.h);
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          let x = ox + i * sp, y = oy + j * sp;
          const n = Math.sin(time * 0.7 + i * 0.45 + j * 0.31) * 0.5 + 0.5;   // mouvement organique
          let t = 0, wave = 0;
          if (s > 0.001) {
            const dx = x - p.sx, dy = y - p.sy, d = Math.hypot(dx, dy);
            if (d < infl) {
              t = smooth(1 - d / infl) * s;
              wave = Math.sin(d * 0.05 - time * 2.4) * t;                       // onde autour du curseur
              if (d > 0.001) { x += (dx / d) * wave * o.ripple; y += (dy / d) * wave * o.ripple; }
            }
          }
          const r = Math.max(0.5, o.radius + (o.maxRadius - o.radius) * t + wave * 0.8 + (n - 0.5) * o.idle * 4);
          const a = clamp(o.baseAlpha + (n - 0.5) * o.idle * 2 + (o.maxAlpha - o.baseAlpha) * t, 0, 1);
          const R = (base[0] + (accent[0] - base[0]) * t) | 0;
          const G = (base[1] + (accent[1] - base[1]) * t) | 0;
          const B = (base[2] + (accent[2] - base[2]) * t) | 0;
          ctx.fillStyle = `rgba(${R},${G},${B},${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, 6.2832);
          ctx.fill();
        }
      }
    }

    destroy() {
      this.stop(); this.ro.disconnect(); this.io.disconnect();
      removeEventListener('pointermove', this.onMove); removeEventListener('pointerdown', this.onMove);
      removeEventListener('pointerup', this.onLeave); removeEventListener('pointercancel', this.onLeave);
      document.documentElement.removeEventListener('mouseleave', this.onLeave);
      this.canvas.remove();
    }
  }

  window.DotGrid = DotGrid;
  const init = () => document.querySelectorAll('[data-dot-grid]').forEach(el => { el._dotGrid = new DotGrid(el); });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
