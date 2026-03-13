export function initSubscription() {
  const banner = document.getElementById('subscription-banner');
  const toast = document.getElementById('subscription-toast');
  const acceptBtn = document.querySelector('.subscription-accept');
  const declineBtn = document.querySelector('.subscription-decline');
  const emailInput = document.querySelector('.subscription-email');

  if (!banner || !toast || !acceptBtn || !declineBtn || !emailInput) {
    return;
  }

  const CHOICE_KEY = 'subscriptionChoice';
  const BANNER_DELAY = 8000;
  const TOAST_DURATION = 3000;

  function hideBanner() {
    banner.setAttribute('hidden', '');
  }

  function showToast() {
    toast.removeAttribute('hidden');
    setTimeout(() => {
      toast.setAttribute('hidden', '');
    }, TOAST_DURATION);
  }

  function handleAccept() {
    const email = emailInput.value.trim();
    const isValidEmail = email.length > 0 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!isValidEmail) {
      emailInput.setCustomValidity('Введіть коректний email');
      emailInput.reportValidity();
      emailInput.focus();
      return;
    }

    emailInput.setCustomValidity('');
    localStorage.setItem(CHOICE_KEY, 'accepted');
    hideBanner();
    showToast();
  }

  function handleDecline() {
    localStorage.setItem(CHOICE_KEY, 'declined');
    hideBanner();
  }

  function shouldShowBanner() {
    return !localStorage.getItem(CHOICE_KEY);
  }

  function init() {
    if (!shouldShowBanner()) return;

    acceptBtn.addEventListener('click', handleAccept);
    declineBtn.addEventListener('click', handleDecline);

    setTimeout(() => {
      if (shouldShowBanner()) {
        banner.removeAttribute('hidden');
      }
    }, BANNER_DELAY);
  }

  init();
}
