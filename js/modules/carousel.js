import { getOffers } from './dataLoader.js';

export async function initCarousel() {
  const track = document.querySelector('.carousel-track');
  const indicatorsContainer = document.querySelector('.carousel-indicators');
  const prevBtn = document.querySelector('.carousel-prev');
  const nextBtn = document.querySelector('.carousel-next');
  const offers = await getOffers();

  if (!track || !offers.length) return;

  let currentIndex = 0;
  let autoplayTimer = null;
  const AUTOPLAY_INTERVAL = 4000;

  offers.forEach((offer, index) => {
    const slide = document.createElement('div');
    slide.className = 'carousel-slide';
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `Слайд ${index + 1} з ${offers.length}`);
    slide.innerHTML = `
      <div class="image-shell image-shell--carousel" data-overlay-shell tabindex="0" aria-label="Зображення пропозиції ${offer.title}">
        <img src="${offer.imageUrl}" alt="${offer.title}" class="carousel-img" loading="lazy">
        <div class="image-overlay" aria-hidden="true">
          <span class="image-overlay-chip image-overlay-chip--accent">-${offer.discount}%</span>
          <span class="image-overlay-chip">${offer.badge}</span>
        </div>
      </div>
      <div class="carousel-caption">
        <span class="badge badge-accent">${offer.badge}</span>
        <h3>${offer.title}</h3>
        <p>${offer.description}</p>
        <span class="carousel-discount">-${offer.discount}%</span>
      </div>
    `;
    track.appendChild(slide);

    const dot = document.createElement('button');
    dot.className = 'carousel-dot';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Перейти до слайду ${index + 1}`);
    dot.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
    dot.addEventListener('click', () => goTo(index));
    indicatorsContainer.appendChild(dot);
  });

  const slides = track.querySelectorAll('.carousel-slide');
  const dots = indicatorsContainer.querySelectorAll('.carousel-dot');

  function goTo(index) {
    slides[currentIndex].classList.remove('active');
    dots[currentIndex].classList.remove('active');
    dots[currentIndex].setAttribute('aria-selected', 'false');
    currentIndex = (index + slides.length) % slides.length;
    slides[currentIndex].classList.add('active');
    dots[currentIndex].classList.add('active');
    dots[currentIndex].setAttribute('aria-selected', 'true');
  }

  function startAutoplay() {
    stopAutoplay();
    autoplayTimer = setInterval(() => goTo(currentIndex + 1), AUTOPLAY_INTERVAL);
  }

  function stopAutoplay() {
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  }

  goTo(0);
  startAutoplay();

  prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
  nextBtn.addEventListener('click', () => goTo(currentIndex + 1));

  const carousel = document.querySelector('.carousel');
  carousel.addEventListener('mouseenter', stopAutoplay);
  carousel.addEventListener('mouseleave', startAutoplay);
  carousel.addEventListener('focusin', stopAutoplay);
  carousel.addEventListener('focusout', (e) => {
    if (!carousel.contains(e.relatedTarget)) startAutoplay();
  });

  carousel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') goTo(currentIndex - 1);
    if (e.key === 'ArrowRight') goTo(currentIndex + 1);
  });
}
