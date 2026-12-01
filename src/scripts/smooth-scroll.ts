import Lenis from 'lenis';

// Scroll suave só na roda do mouse e no trackpad. No toque, o scroll é o nativo do aparelho.
// Com movimento reduzido, não liga.
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

if (!reduce.matches) {
  const lenis = new Lenis({
    lerp: 0.12,
    smoothWheel: true,
    syncTouch: false,
    anchors: { offset: 0 },
  });

  function raf(time: number) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
}
