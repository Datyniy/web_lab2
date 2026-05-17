import { getUser, getToken, isLoggedIn, isAdmin, saveAuth, clearAuth } from './authState.js';

const LOCAL_USERS_KEY = 'local_users';

function updateLocalUser(username, updates) {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    const users = raw ? JSON.parse(raw) : [];
    const idx = users.findIndex((u) => u.username === username);
    if (idx === -1) return;
    users[idx] = { ...users[idx], ...updates };
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore
  }
}

export function initCabinet() {
  document.addEventListener('openCabinet', openCabinet);
  document.addEventListener('authChanged', () => {
    // Close cabinet if user logged out
    const modal = document.getElementById('cabinet-modal');
    if (modal && !isLoggedIn()) {
      closeCabinet();
    }
  });
}

function openCabinet() {
  if (!isLoggedIn()) return;

  let modal = document.getElementById('cabinet-modal');
  if (!modal) {
    modal = createCabinetModal();
    document.body.appendChild(modal);
  }

  renderCabinet(modal);
  if (typeof modal.showModal === 'function' && !modal.open) {
    modal.showModal();
  } else {
    modal.classList.add('open');
    modal.setAttribute('open', '');
  }
}

function closeCabinet() {
  const modal = document.getElementById('cabinet-modal');
  if (!modal) return;

  if (typeof modal.close === 'function' && modal.open) {
    modal.close();
  }

  modal.classList.remove('open');
  modal.removeAttribute('open');
}

function createCabinetModal() {
  const modal = document.createElement('dialog');
  modal.id = 'cabinet-modal';
  modal.className = 'cabinet-modal';
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'cabinet-title');

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeCabinet();
  });

  return modal;
}

async function renderCabinet(modal) {
  const user = getUser();
  const adminBadge = isAdmin()
    ? '<span class="admin-badge">👑 Адміністратор</span>'
    : '<span class="user-badge">👤 Користувач</span>';

  modal.innerHTML = `
    <div class="cabinet-box">
      <div class="modal-header">
        <div>
          <p class="auth-small-title">Особистий кабінет</p>
          <h2 id="cabinet-title">${user.username} ${adminBadge}</h2>
        </div>
        <button class="modal-close" id="cabinet-close">&times;</button>
      </div>

      <div class="cabinet-tabs">
        <button class="cabinet-tab active" data-tab="profile">Профіль</button>
        <button class="cabinet-tab" data-tab="password">Змінити пароль</button>
      </div>

      <div class="cabinet-tab-content" id="cabinet-tab-profile">
        <div class="cabinet-profile-info">
          <div class="form-group">
            <label>Логін</label>
            <p class="cabinet-info-value">${user.username}</p>
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" id="cabinet-email" class="cabinet-input" value="${user.email || ''}" placeholder="your@email.com">
          </div>
          <div class="form-group">
            <label>Телефон</label>
            <input type="tel" id="cabinet-phone" class="cabinet-input" value="${user.phone || ''}" placeholder="+380...">
          </div>
          <button class="btn btn-primary" id="cabinet-save-profile">Зберегти</button>
          <button class="btn btn-outline" id="cabinet-logout" type="button">Вийти з акаунту</button>
          <p class="cabinet-msg" id="cabinet-profile-msg"></p>
        </div>
      </div>

      <div class="cabinet-tab-content" id="cabinet-tab-password" hidden>
        <form id="cabinet-password-form">
          <div class="form-group">
            <label>Новий пароль</label>
            <input type="password" name="newPassword" class="cabinet-input" placeholder="Мін. 6 символів" required>
          </div>
          <div class="form-group">
            <label>Повторіть пароль</label>
            <input type="password" name="confirmPassword" class="cabinet-input" placeholder="Повторіть пароль" required>
          </div>
          <button type="submit" class="btn btn-primary">Змінити пароль</button>
          <p class="cabinet-msg" id="cabinet-password-msg"></p>
        </form>
      </div>
    </div>
  `;

  modal.querySelector('#cabinet-close').addEventListener('click', closeCabinet);

  // Tabs
  modal.querySelectorAll('.cabinet-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      modal.querySelectorAll('.cabinet-tab').forEach(t => t.classList.remove('active'));
      modal.querySelectorAll('.cabinet-tab-content').forEach(c => c.hidden = true);
      tab.classList.add('active');
      const target = modal.querySelector(`#cabinet-tab-${tab.dataset.tab}`);
      if (target) {
        target.hidden = false;
      }
    });
  });

  // Save profile
  modal.querySelector('#cabinet-save-profile')?.addEventListener('click', async () => {
    const email = modal.querySelector('#cabinet-email').value.trim();
    const phone = modal.querySelector('#cabinet-phone').value.trim();
    const msg = modal.querySelector('#cabinet-profile-msg');
    const currentUser = getUser();

    try {
      if (!currentUser) {
        msg.textContent = '❌ Користувач не авторизований';
        msg.style.color = 'red';
        return;
      }

      saveAuth(getToken(), { ...currentUser, email, phone });
      updateLocalUser(currentUser.username, { email, phone });

      msg.textContent = '✅ Дані збережено';
      msg.style.color = 'green';
      document.dispatchEvent(new CustomEvent('authChanged'));
    } catch {
      msg.textContent = '❌ Помилка збереження';
      msg.style.color = 'red';
    }
  });

  modal.querySelector('#cabinet-logout')?.addEventListener('click', () => {
    clearAuth();
    closeCabinet();
    document.dispatchEvent(new CustomEvent('authChanged'));
  });

  // Change password
  modal.querySelector('#cabinet-password-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const newPassword = form.newPassword.value;
    const confirmPassword = form.confirmPassword.value;
    const msg = modal.querySelector('#cabinet-password-msg');

    if (newPassword.length < 6) {
      msg.textContent = '❌ Пароль має містити не менше 6 символів';
      msg.style.color = 'red';
      return;
    }
    if (newPassword !== confirmPassword) {
      msg.textContent = '❌ Паролі не співпадають';
      msg.style.color = 'red';
      return;
    }

    try {
      const currentUser = getUser();
      if (!currentUser) {
        msg.textContent = '❌ Користувач не авторизований';
        msg.style.color = 'red';
        return;
      }

      updateLocalUser(currentUser.username, { password: newPassword });
      msg.textContent = '✅ Пароль змінено';
      msg.style.color = 'green';
      form.reset();
    } catch {
      msg.textContent = '❌ Помилка зміни пароля';
      msg.style.color = 'red';
    }
  });
}


