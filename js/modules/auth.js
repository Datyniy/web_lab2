export function initAuth() {
  const authModal = document.querySelector('#auth-modal');
  const authTrigger = document.querySelector('.nav-auth-trigger');
  const authCloseBtn = document.querySelector('#auth-modal-close');

  const loginForm = document.querySelector('#auth-form');
  const registerForm = document.querySelector('#register-form');
  const authHint = document.querySelector('.auth-hint');

  if (!authModal || !authTrigger || !authCloseBtn || !loginForm || !registerForm || !authHint) {
    console.log('Не знайдено елементи авторизації');
    return;
  }

  authTrigger.addEventListener('click', function () {
    authModal.classList.add('open');
    authHint.style.display = 'none';
    authHint.textContent = '';
  });

  authCloseBtn.addEventListener('click', function () {
    authModal.classList.remove('open');
  });

  authModal.addEventListener('click', function (event) {
    if (event.target === authModal) {
      authModal.classList.remove('open');
    }
  });

  function showMessage(message) {
    authHint.style.display = 'block';
    authHint.textContent = message;
  }

  function showErrors(errors) {
    authHint.style.display = 'block';
    authHint.innerHTML = errors.join('<br>');
  }

  function isPasswordValid(password) {
    const hasSmallLetter = /[a-zа-яіїєґ]/.test(password);
    const hasBigLetter = /[A-ZА-ЯІЇЄҐ]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    return hasSmallLetter && hasBigLetter && hasNumber;
  }

  loginForm.addEventListener('submit', function (event) {
    event.preventDefault();

    const login = loginForm.querySelector('input[name="login"]').value.trim();
    const password = loginForm.querySelector('input[name="password"]').value.trim();

    if (login === '' || password === '' || login.length < 3 || password.length < 6) {
      showMessage('Авторизацію не пройдено. Перевірте введені дані.');
      return;
    }

    showMessage('Авторизацію пройдено успішно');
  });

  registerForm.addEventListener('submit', function (event) {
    event.preventDefault();

    const login = registerForm.querySelector('input[name="login"]').value.trim();
    const password = registerForm.querySelector('input[name="password"]').value.trim();
    const repeatPassword = registerForm.querySelector('input[name="repeatPassword"]').value.trim();

    const errors = [];

    if (login === '') {
      errors.push('Введіть логін');
    }

    if (login !== '' && login.length < 3) {
      errors.push('Логін має містити не менше 3 символів');
    }

    if (password === '') {
      errors.push('Введіть пароль');
    }

    if (password !== '' && password.length < 6) {
      errors.push('Пароль має містити не менше 6 символів');
    }

    if (password !== '' && !isPasswordValid(password)) {
      errors.push('Пароль має містити велику літеру, маленьку літеру та цифру');
    }

    if (repeatPassword === '') {
      errors.push('Повторіть пароль');
    }

    if (password !== '' && repeatPassword !== '' && password !== repeatPassword) {
      errors.push('Паролі не співпадають');
    }

    if (errors.length > 0) {
      showErrors(errors);
      return;
    }

    showMessage('Реєстрацію пройдено успішно');
  });
}