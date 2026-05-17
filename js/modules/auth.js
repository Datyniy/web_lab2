import { apiLogin, apiRegister } from './apiClient.js';
import { saveAuth, clearAuth, getUser, isLoggedIn } from './authState.js';

const LOCAL_USERS_KEY = 'local_users';
const ADMIN_USER = {
  username: 'admin',
  password: 'Admin123',
  email: 'admin@admin.com',
  isAdmin: true,
};

function getLocalUsers() {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalUsers(users) {
  try {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore storage issues
  }
}

function ensureAdminUser() {
  const users = getLocalUsers();
  const hasAdmin = users.some((u) => u.email === ADMIN_USER.email || u.username === ADMIN_USER.username);
  if (!hasAdmin) {
    users.push(ADMIN_USER);
    saveLocalUsers(users);
  }
}

function loginLocal(username, password) {
  const users = getLocalUsers();
  const found = users.find((u) => u.username === username && u.password === password);
  if (!found) return null;
  return {
    token: `local-token-${Date.now()}`,
    user: {
      username: found.username,
      email: found.email || '',
      phone: found.phone || '',
      isAdmin: Boolean(found.isAdmin),
    },
  };
}

function registerLocal(username, password, email = '') {
  const users = getLocalUsers();
  if (users.some((u) => u.username === username)) {
    throw new Error('Користувач з таким логіном уже існує');
  }
  if (users.some((u) => u.email === email)) {
    throw new Error('Користувач з таким email уже існує');
  }

  const user = { username, password, email, phone: '', isAdmin: false };
  users.push(user);
  saveLocalUsers(users);

  return {
    token: `local-token-${Date.now()}`,
    user: { username, email, phone: '', isAdmin: false },
  };
}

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

  ensureAdminUser();

  function syncAuthUi() {
    const user = getUser();
    authTrigger.textContent = user ? `Кабінет: ${user.username}` : 'Вхід';
  }

  syncAuthUi();
  document.addEventListener('authChanged', syncAuthUi);

  window.isLoggedIn = isLoggedIn;

  authTrigger.addEventListener('click', function () {
    if (isLoggedIn()) {
      document.dispatchEvent(new CustomEvent('openCabinet'));
      return;
    }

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

  loginForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const login = loginForm.querySelector('input[name="login"]').value.trim();
    const password = loginForm.querySelector('input[name="password"]').value.trim();

    if (login === '' || password === '' || login.length < 3 || password.length < 6) {
      showMessage('Авторизацію не пройдено. Перевірте введені дані.');
      return;
    }

    try {
      let result = null;
      try {
        const apiResult = await apiLogin({ username: login, password });
        const username = apiResult?.user?.username || login;
        const userEmail = apiResult?.user?.email || '';
        result = {
          token: apiResult?.token || `api-token-${Date.now()}`,
          user: {
            username,
            email: userEmail,
            phone: '',
            isAdmin: username === ADMIN_USER.username,
          },
        };
      } catch {
        result = loginLocal(login, password);
      }

      if (!result) {
        showMessage('Авторизацію не пройдено. Невірний логін або пароль.');
        return;
      }

      saveAuth(result.token, result.user);
      syncAuthUi();
      authModal.classList.remove('open');
      showMessage('Авторизацію пройдено успішно');
      document.dispatchEvent(new CustomEvent('authChanged'));
    } catch (err) {
      showMessage(err.message || 'Помилка авторизації');
    }
  });

  registerForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const login = registerForm.querySelector('input[name="login"]').value.trim();
    const email = registerForm.querySelector('input[name="email"]').value.trim();
    const password = registerForm.querySelector('input[name="password"]').value.trim();
    const repeatPassword = registerForm.querySelector('input[name="repeatPassword"]').value.trim();
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const errors = [];

    if (login === '') {
      errors.push('Введіть логін');
    }

    if (login !== '' && login.length < 3) {
      errors.push('Логін має містити не менше 3 символів');
    }

    if (email === '') {
      errors.push('Введіть email');
    }

    if (email !== '' && !isEmailValid) {
      errors.push('Введіть коректний email');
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

    try {
      let result = null;
      try {
        const apiResult = await apiRegister({ username: login, password, email });
        result = {
          token: apiResult?.token || `api-token-${Date.now()}`,
          user: { username: login, email, phone: '', isAdmin: false },
        };
      } catch {
        result = registerLocal(login, password, email);
      }

      saveAuth(result.token, result.user);
      syncAuthUi();
      authModal.classList.remove('open');
      showMessage('Реєстрацію пройдено успішно');
      document.dispatchEvent(new CustomEvent('authChanged'));
    } catch (err) {
      showMessage(err.message || 'Помилка реєстрації');
    }
  });

  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'l') {
      if (!isLoggedIn()) return;
      clearAuth();
      syncAuthUi();
      document.dispatchEvent(new CustomEvent('authChanged'));
      showMessage('Вихід виконано');
    }
  });
}