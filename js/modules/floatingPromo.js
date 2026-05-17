import { getPromoItems } from './dataLoader.js';

export async function initFloatingPromo() {
  const promo = document.getElementById('floating-promo');
  if (!promo) return;

  const promoItems = await getPromoItems();
  const secondPromo = promoItems[1] || promoItems[0];
  if (secondPromo) {
    const textEl = promo.querySelector('p');
    if (textEl) textEl.textContent = `🎁 ${secondPromo.title}`;
  }

  const SHOW_RATIO = 0.2;
  const DOCK_RATIO = 0.45;
  let dismissed = false;

  promo.setAttribute('hidden', '');

  const updatePromoState = () => {
    if (dismissed) return;

    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollRatio = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
    const shouldShow = scrollRatio >= SHOW_RATIO;

    if (!shouldShow) {
      promo.classList.remove('is-visible');
      promo.classList.remove('floating-promo--fixed');
      promo.setAttribute('hidden', '');
      return;
    }

    promo.removeAttribute('hidden');
    promo.classList.add('is-visible');
    promo.classList.toggle('floating-promo--fixed', scrollRatio >= DOCK_RATIO);
  };

  const closeBtn = document.getElementById('floating-promo-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      dismissed = true;
      promo.classList.remove('is-visible');
      promo.classList.remove('floating-promo--fixed');
      promo.setAttribute('hidden', '');
    });
  }

  window.addEventListener('scroll', updatePromoState, { passive: true });
  window.addEventListener('resize', updatePromoState);
  updatePromoState();
}
