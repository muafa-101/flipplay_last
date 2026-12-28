import { renderMediaGrid } from '../components/media-grid.js';
import { initNavbar } from '../components/navbar.js';
import { getPublicMedia } from '../services/media-service.js';

initNavbar();

const searchInput = document.querySelector('#search');
const typeSelect = document.querySelector('#filter-type');
const countEl = document.querySelector('#result-count');
const loadingEl = document.querySelector('#loading');
const errorBox = document.querySelector('#error');
const errorMessage = document.querySelector('#error-message');
const retryBtn = document.querySelector('#retry');
const emptyEl = document.querySelector('#empty');
const gridEl = document.querySelector('#media-grid');

let debounceTimer = null;

async function loadMedia() {
  loadingEl.hidden = false;
  errorBox.hidden = true;
  emptyEl.hidden = true;
  gridEl.replaceChildren();
  countEl.textContent = '';

  try {
    const items = await getPublicMedia({
      title: searchInput.value,
      type: typeSelect.value,
    });

    countEl.textContent = `Menampilkan ${items.length} media`;
    emptyEl.hidden = items.length > 0;
    if (items.length > 0) {
      renderMediaGrid(gridEl, items);
    }
  } catch (err) {
    errorMessage.textContent = err.message || 'Gagal memuat katalog media.';
    errorBox.hidden = false;
  } finally {
    loadingEl.hidden = true;
  }
}

searchInput?.addEventListener('input', () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(loadMedia, 300);
});

typeSelect?.addEventListener('change', loadMedia);
retryBtn?.addEventListener('click', loadMedia);

loadMedia();
