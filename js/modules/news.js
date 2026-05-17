import { getNews } from './dataLoader.js';

export async function initNews() {
  const newsList = document.getElementById('news-list');
  const newsDetail = document.getElementById('news-detail');
  const moreBtn = document.getElementById('news-more-btn');
  const news = await getNews();

  if (!newsList || !newsDetail || !moreBtn) return;

  const sortedNews = [...news].sort((a, b) => {
    const dateA = new Date(`${a.date}T${a.time || '00:00'}`);
    const dateB = new Date(`${b.date}T${b.time || '00:00'}`);
    return dateB - dateA;
  });

  let visibleCount = 3;
  const step = 3;

  function showNewsDetail(item) {
    newsDetail.innerHTML = `
      <h3>${item.title}</h3>
      <p class="news-detail-meta">${new Date(item.date).toLocaleDateString('uk-UA')} ${item.time || ''}</p>
      <div class="news-detail-body">${item.content}</div>
    `;
  }

  function renderNewsPortion() {
    newsList.innerHTML = '';

    sortedNews.slice(0, visibleCount).forEach((item, index) => {
      const status = ['normal', 'important', 'critical'].includes(item.status)
        ? item.status
        : 'normal';

      const li = document.createElement('li');
      li.className = `news-item news-item--${status}`;

      const button = document.createElement('button');
      button.className = 'news-title-button';
      button.type = 'button';
      button.textContent = `${item.title} — ${new Date(item.date).toLocaleDateString('uk-UA')} ${item.time || ''}`;

      button.addEventListener('click', () => {
        const allButtons = newsList.querySelectorAll('.news-title-button');
        allButtons.forEach((btn) => btn.classList.remove('is-active'));

        button.classList.add('is-active');
        showNewsDetail(item);
      });

      li.appendChild(button);
      newsList.appendChild(li);

      if (index === 0 && !newsList.querySelector('.news-title-button.is-active')) {
        button.classList.add('is-active');
        showNewsDetail(item);
      }
    });

    if (visibleCount >= sortedNews.length) {
      moreBtn.hidden = true;
    } else {
      moreBtn.hidden = false;
    }
  }

  moreBtn.addEventListener('click', () => {
    visibleCount += step;
    renderNewsPortion();
  });

  renderNewsPortion();
}