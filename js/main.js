async function runInit(name, initFn) {
  try {
    await initFn();
  } catch (error) {
    console.error(`[init:${name}]`, error);
  }
}

async function bootstrap() {
  const modules = [
    { name: 'auth', path: './modules/auth.js', init: 'initAuth' },
    { name: 'cabinet', path: './modules/cabinet.js', init: 'initCabinet' },
    { name: 'carousel', path: './modules/carousel.js', init: 'initCarousel' },
    { name: 'gallery', path: './modules/gallery.js', init: 'initGallery' },
    { name: 'cart', path: './modules/cart.js', init: 'initCart' },
    { name: 'news', path: './modules/news.js', init: 'initNews' },
    { name: 'subscription', path: './modules/subscription.js', init: 'initSubscription' },
    { name: 'chart', path: './modules/chart.js', init: 'initChart' },
    { name: 'products', path: './modules/products.js', init: 'initProducts' },
    { name: 'filters', path: './modules/filters.js', init: 'initFilters' },
    { name: 'promoModal', path: './modules/promoModal.js', init: 'initPromoModal' },
    { name: 'floatingPromo', path: './modules/floatingPromo.js', init: 'initFloatingPromo' },
    { name: 'scrollTop', path: './modules/scrollTop.js', init: 'initScrollTop' },
  ];

  for (const moduleConfig of modules) {
    try {
      const module = await import(moduleConfig.path);
      const initFn = module[moduleConfig.init];
      if (typeof initFn === 'function') {
        await runInit(moduleConfig.name, initFn);
      }
    } catch (error) {
      console.error(`[module:${moduleConfig.name}]`, error);
    }
  }
}

bootstrap();

document.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const imageShell = target.closest('[data-overlay-shell]');
  if (!imageShell) return;

  imageShell.classList.toggle('overlay-hidden');
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' && event.key !== ' ') return;

  const target = event.target;
  if (!(target instanceof Element) || !target.matches('[data-overlay-shell]')) return;

  event.preventDefault();
  target.classList.toggle('overlay-hidden');
});


const searchInput = document.querySelector('.nav-search-input');
if (searchInput) {
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !searchInput.value.trim()) {
      e.preventDefault();
      searchInput.setCustomValidity('Введіть текст для пошуку');
      searchInput.reportValidity();
      setTimeout(() => searchInput.setCustomValidity(''), 2000);
    }
  });
}

console.log('Clothing store initialized');
