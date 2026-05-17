import { getPromoItems } from './dataLoader.js';

export async function initPromoModal() {
  const promoModal = document.getElementById('promo-modal');
  const closeBtn = document.getElementById('promo-close-btn');

  if (!promoModal || !closeBtn) return;

  const promoItems = await getPromoItems();
  const firstPromo = promoItems[0];
  if (firstPromo) {
    const titleEl = promoModal.querySelector('#promo-modal-title');
    const descEl = promoModal.querySelector('p');
    const imgEl = promoModal.querySelector('img');

    if (titleEl) titleEl.textContent = firstPromo.title;
    if (descEl) descEl.textContent = firstPromo.description;
    if (imgEl) {
      imgEl.src = firstPromo.imageUrl;
      imgEl.alt = firstPromo.title;
    }
  }

  const getSessionItem = (key) => {
    try {
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  };

  const setSessionItem = (key, value) => {
    try {
      sessionStorage.setItem(key, value);
    } catch {
      return;
    }
  };

  const openDialog = () => {
    if (typeof promoModal.showModal === 'function') {
      promoModal.showModal();
      return;
    }

    promoModal.setAttribute('open', '');
  };

  const closeDialog = () => {
    if (typeof promoModal.close === 'function') {
      promoModal.close();
      return;
    }

    promoModal.removeAttribute('open');
  };

  if (getSessionItem('promoModalShown')) {
    return;
  }

  let triggered = false;
  let locked = true;
  let countdownInterval = null;
  let countdownValue = 5;
  let timeoutId = null;
  let scrollListenerId = null;

  function showModal() {
    if (triggered) return;
    triggered = true;

    clearTimeout(timeoutId);
    if (scrollListenerId) {
      window.removeEventListener('scroll', scrollListenerId);
    }

    openDialog();
    startCountdown();
  }

  function startCountdown() {
    countdownValue = 5;
    updateButtonText();

    countdownInterval = setInterval(() => {
      countdownValue--;
      updateButtonText();

      if (countdownValue <= 0) {
        clearInterval(countdownInterval);
        locked = false;
        closeBtn.disabled = false;
        updateButtonText();
      }
    }, 1000);
  }

  function updateButtonText() {
    if (locked) {
      closeBtn.textContent = `Закрити (${countdownValue})`;
    } else {
      closeBtn.textContent = 'Закрити';
    }
  }

  function closeModal() {
    if (countdownInterval) {
      clearInterval(countdownInterval);
    }
    closeDialog();
    setSessionItem('promoModalShown', 'true');
  }

  timeoutId = setTimeout(showModal, 20000);

  scrollListenerId = () => {
    const scrollDepth = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
    if (scrollDepth >= 0.5) {
      showModal();
    }
  };

  window.addEventListener('scroll', scrollListenerId, { passive: true });

  closeBtn.addEventListener('click', () => {
    if (!locked) {
      closeModal();
    }
  });

  promoModal.addEventListener('cancel', (e) => {
    if (locked) {
      e.preventDefault();
    } else {
      closeModal();
    }
  });
}
