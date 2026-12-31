/* Parallaxe douce du visuel du hero (souris uniquement, lissée avec requestAnimationFrame) */
(() => {
  const hero = document.getElementById('hero');
  const v = hero && hero.querySelector('.hero__visual');
  if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
  const loop = () => {
    x += (tx - x) * 0.08; y += (ty - y) * 0.08;
    v.style.setProperty('--mx', x.toFixed(3)); v.style.setProperty('--my', y.toFixed(3));
    raf = Math.abs(tx - x) > 0.001 || Math.abs(ty - y) > 0.001 ? requestAnimationFrame(loop) : 0;
  };
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = hero.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom) return;
    tx = (e.clientX / innerWidth - 0.5) * 2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
})();
