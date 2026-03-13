export function initScrollTop() {
  const btn = document.getElementById('scroll-top-btn');
  if (!btn) return;

  const updateVisibility = () => {
    const threshold = (window.innerHeight * 2) / 3;
    if (window.scrollY >= threshold) {
      btn.removeAttribute('hidden');
    } else {
      btn.setAttribute('hidden', '');
    }
  };

  window.addEventListener('scroll', updateVisibility, { passive: true });
  window.addEventListener('resize', updateVisibility);
  updateVisibility();

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}
