import { news } from '../data.js';

export function initNews() {
  const newsList = document.getElementById('news-list');
  
  const sortedNews = [...news].sort((a, b) => new Date(b.date) - new Date(a.date));
  
  sortedNews.forEach(item => {
    const status = ['normal', 'important', 'critical'].includes(item.status) 
      ? item.status 
      : 'normal';
    
    const li = document.createElement('li');
    li.className = `news-item news-item--${status}`;
    
    const button = document.createElement('button');
    button.className = 'news-title-button';
    button.setAttribute('aria-expanded', 'false');
    button.textContent = `${item.title} — ${new Date(item.date).toLocaleDateString('uk-UA')}`;
    
    const body = document.createElement('div');
    body.className = 'news-body';
    body.setAttribute('hidden', '');
    body.textContent = item.content;
    
    button.addEventListener('click', () => {
      const isExpanded = body.hasAttribute('hidden');
      if (isExpanded) {
        body.removeAttribute('hidden');
        button.setAttribute('aria-expanded', 'true');
      } else {
        body.setAttribute('hidden', '');
        button.setAttribute('aria-expanded', 'false');
      }
    });
    
    li.appendChild(button);
    li.appendChild(body);
    newsList.appendChild(li);
  });
}
