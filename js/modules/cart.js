import { isLoggedIn } from './authState.js';

const STORAGE_KEY = 'clothingCart';

let cartState = [];

const getStoredCart = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveCart = (cart) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    console.error('Failed to save cart to localStorage');
  }
};

const findCartItem = (productId) => cartState.find((item) => item.id === productId);

const updateBadge = () => {
  const badge = document.getElementById('cart-count-badge');
  if (badge) {
    const itemCount = cartState.reduce((sum, item) => sum + item.qty, 0);
    badge.textContent = itemCount;
  }
};

const renderCartItems = () => {
  const cartItemsContainer = document.getElementById('cart-items');
  if (!cartItemsContainer) return;

  if (cartState.length === 0) {
    cartItemsContainer.innerHTML = '<li class="cart-empty">Кошик порожній</li>';
    return;
  }

  cartItemsContainer.innerHTML = cartState
    .map(
      (item) =>
        `
    <li class="cart-item">
      <div class="cart-item-info">
        <h3 class="cart-item-name">${item.name}</h3>
        <p class="cart-item-price">₴${item.price}</p>
      </div>
      <div class="cart-item-controls">
        <button class="cart-qty-btn cart-qty-minus" data-product-id="${item.id}" aria-label="Зменшити кількість">−</button>
        <span class="cart-qty">${item.qty}</span>
        <button class="cart-qty-btn cart-qty-plus" data-product-id="${item.id}" aria-label="Збільшити кількість">+</button>
      </div>
      <button class="cart-remove-btn" data-product-id="${item.id}" aria-label="Видалити з кошика">✕</button>
    </li>
    `
    )
    .join('');
};

const updateTotal = () => {
  const totalAmount = document.getElementById('cart-total-amount');
  if (totalAmount) {
    const total = cartState.reduce((sum, item) => sum + item.price * item.qty, 0);
    totalAmount.textContent = `₴${total}`;
  }
};

const addToCart = (product) => {
  const existing = findCartItem(product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cartState.push({
      id: product.id,
      name: product.name,
      price: product.price,
      qty: 1,
    });
  }
  saveCart(cartState);
  updateBadge();
  renderCartItems();
  updateTotal();
};

const removeFromCart = (productId) => {
  cartState = cartState.filter((item) => item.id !== productId);
  saveCart(cartState);
  updateBadge();
  renderCartItems();
  updateTotal();
};

const updateQty = (productId, delta) => {
  const item = findCartItem(productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(productId);
    return;
  }

  saveCart(cartState);
  updateBadge();
  renderCartItems();
  updateTotal();
};

const openDrawer = () => {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-overlay');
  if (drawer) drawer.removeAttribute('hidden');
  if (overlay) overlay.removeAttribute('hidden');
};

const closeDrawer = () => {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-overlay');
  if (drawer) drawer.setAttribute('hidden', '');
  if (overlay) overlay.setAttribute('hidden', '');
};

 const submitBtn = document.getElementById('cart-submit');

  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
        if (!isLoggedIn()) {
        // Try to open login modal if available
        const authModal = document.querySelector('#auth-modal');
        if (authModal) {
          authModal.classList.add('open');
          const authHint = document.querySelector('.auth-hint');
          if (authHint) {
            authHint.style.display = 'block';
              authHint.textContent = 'Щоб оформити замовлення, увійдіть або зареєструйтесь.';
          }
        } else {
            alert('Щоб оформити замовлення, увійдіть або зареєструйтесь.');
        }
        return;
      }
      alert('Замовлення відправлено!');
    });
  }

const setupEventListeners = () => {
  const trigger = document.getElementById('cart-trigger');
  const closeBtn = document.querySelector('.cart-close');
  const overlay = document.getElementById('cart-overlay');
  const clearBtn = document.getElementById('cart-clear');
  const cartItemsContainer = document.getElementById('cart-items');

  if (trigger) trigger.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (overlay) overlay.addEventListener('click', closeDrawer);
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      cartState = [];
      saveCart(cartState);
      updateBadge();
      renderCartItems();
      updateTotal();
    });
  }

  if (cartItemsContainer) {
    cartItemsContainer.addEventListener('click', (e) => {
      const plusBtn = e.target.closest('.cart-qty-plus');
      const minusBtn = e.target.closest('.cart-qty-minus');
      const removeBtn = e.target.closest('.cart-remove-btn');

      if (plusBtn) {
        const productId = parseInt(plusBtn.dataset.productId, 10);
        updateQty(productId, 1);
      }
      if (minusBtn) {
        const productId = parseInt(minusBtn.dataset.productId, 10);
        updateQty(productId, -1);
      }
      if (removeBtn) {
        const productId = parseInt(removeBtn.dataset.productId, 10);
        removeFromCart(productId);
      }
    });
  }

  document.addEventListener('addToCart', (e) => {
    if (e.detail && e.detail.product) {
      addToCart(e.detail.product);
    }
  });
};

export const initCart = () => {
  cartState = getStoredCart();
  renderCartItems();
  updateBadge();
  updateTotal();
  setupEventListeners();

  window.addToCart = addToCart;
};
