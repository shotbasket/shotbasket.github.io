// Clips play only while they're on screen. With Reduce Motion they wait for the reader and show controls.
(() => {
  const clips = document.querySelectorAll('.shot video');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    clips.forEach(v => { v.controls = true; });
    return;
  }
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) e.target.play().catch(() => { e.target.controls = true; }); else e.target.pause();
  }), { threshold: .25 });
  clips.forEach(v => seen.observe(v));
})();

// A wrapped headline leaves its box as wide as the page; pull the selection in to the text itself.
(() => {
  const box = document.querySelector('.pick');
  if (!box) return;
  const fit = () => {
    box.style.width = '';
    const text = document.createRange();
    text.selectNodeContents(box);
    text.setEndBefore(box.querySelector('i'));
    const right = Math.max(...[...text.getClientRects()].map(r => r.right));
    const pad = parseFloat(getComputedStyle(box).paddingRight);
    box.style.width = Math.min(Math.ceil(right - box.getBoundingClientRect().left + pad) + 1, box.parentElement.clientWidth) + 'px';
  };
  fit();
  addEventListener('resize', fit);
})();
