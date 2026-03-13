export function initAuth() {
  const authModal = document.querySelector('#auth-modal');
  const authTrigger = document.querySelector('.nav-auth-trigger');
  const authCloseBtn = document.querySelector('#auth-modal-close');
  const authForm = document.querySelector('#auth-form');
  const authHint = document.querySelector('.auth-hint');

  if (!authModal || !authTrigger || !authCloseBtn || !authForm || !authHint) {
    return;
  }

  let focusTrapActive = false;
  let hintTimeout = null;

  const getFocusableElements = () => {
    return Array.from(authModal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )).filter(el => !el.hasAttribute('disabled'));
  };

  const handleKeyDown = (e) => {
    if (!focusTrapActive) return;

    if (e.key === 'Tab') {
      const focusable = getFocusableElements();
      if (focusable.length === 0) {
        e.preventDefault();
        return;
      }

      const firstElement = focusable[0];
      const lastElement = focusable[focusable.length - 1];
      const activeElement = document.activeElement;

      if (e.shiftKey && activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
      } else if (!e.shiftKey && activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      }
    }
  };

  const openModal = () => {
    if (typeof authModal.showModal === 'function') {
      authModal.showModal();
    } else {
      authModal.setAttribute('open', '');
    }
    focusTrapActive = true;
    authModal.addEventListener('keydown', handleKeyDown);
    const firstFocusable = getFocusableElements()[0];
    if (firstFocusable) firstFocusable.focus();
  };

  const closeModal = () => {
    if (typeof authModal.close === 'function') {
      authModal.close();
    } else {
      authModal.removeAttribute('open');
    }
    focusTrapActive = false;
    authModal.removeEventListener('keydown', handleKeyDown);
    authTrigger.focus();
  };

  const showHint = (message, duration = 3000) => {
    if (hintTimeout) clearTimeout(hintTimeout);
    authHint.textContent = message;
    authHint.style.display = 'block';
    hintTimeout = setTimeout(() => {
      authHint.style.display = 'none';
    }, duration);
  };

  authTrigger.addEventListener('click', openModal);
  authCloseBtn.addEventListener('click', closeModal);
  
  authModal.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeModal();
  });

  authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    showHint('Система авторизації не підключена');
  });
}
