import { gallery } from '../data.js';

const ITEMS_PER_PAGE = 6;
let visibleCount = ITEMS_PER_PAGE;

export function initGallery() {
  const grid = document.getElementById('gallery-grid');
  const loadMoreBtn = document.getElementById('gallery-load-more');
  
  if (!grid) return;
  
  function renderGallery() {
    grid.innerHTML = '';
    const visible = gallery.slice(0, visibleCount);
    visible.forEach(item => {
      const card = document.createElement('article');
      card.className = 'gallery-card card';
      card.innerHTML = `
        <div class="image-shell" data-overlay-shell tabindex="0" aria-label="Зображення галереї ${item.title}">
          <img src="${item.imageUrl}" alt="${item.title}" class="card-img gallery-img" loading="lazy">
          <div class="image-overlay" aria-hidden="true">
            <span class="image-overlay-chip image-overlay-chip--accent">Тренд</span>
            <span class="image-overlay-chip">Колекція ${item.id}</span>
          </div>
        </div>
        <div class="gallery-card-body">
          <h3 class="gallery-title">${item.title}</h3>
          <span class="badge badge-primary">${item.category}</span>
          <div class="gallery-desc" id="gallery-desc-${item.id}" hidden>
            <p>${item.description}</p>
          </div>
          <button class="gallery-toggle btn btn-outline" 
            aria-expanded="false" 
            aria-controls="gallery-desc-${item.id}">
            Детальніше
          </button>
        </div>
      `;
      grid.appendChild(card);
    });
    
    grid.querySelectorAll('.gallery-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const descId = btn.getAttribute('aria-controls');
        const desc = document.getElementById(descId);
        const isExpanded = btn.getAttribute('aria-expanded') === 'true';
        if (isExpanded) {
          desc.hidden = true;
          btn.setAttribute('aria-expanded', 'false');
          btn.textContent = 'Детальніше';
        } else {
          desc.hidden = false;
          btn.setAttribute('aria-expanded', 'true');
          btn.textContent = 'Сховати';
        }
      });
    });
    
    if (!loadMoreBtn) return;

    if (visibleCount >= gallery.length) {
      loadMoreBtn.disabled = true;
      loadMoreBtn.hidden = true;
    } else {
      loadMoreBtn.disabled = false;
      loadMoreBtn.hidden = false;
    }
  }
  
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
      visibleCount = Math.min(visibleCount + ITEMS_PER_PAGE, gallery.length);
      renderGallery();
    });
  }
  
  renderGallery();
}
