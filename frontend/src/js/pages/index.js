import { initFlipCard } from '../components/flip-card.js';
import { renderMediaGrid } from '../components/media-grid.js';
import { initNavbar } from '../components/navbar.js';
import { getPublicMedia } from '../services/media-service.js';

initFlipCard();
initNavbar();

const loadingEl = document.querySelector('#home-media-loading');
const errorEl = document.querySelector('#home-media-error');
const gridEl = document.querySelector('#home-media-grid');

async function loadFeaturedMedia() {
  if (!gridEl) return;
  loadingEl.hidden = false;
  errorEl.hidden = true;

  try {
    const items = await getPublicMedia();
    renderMediaGrid(gridEl, items.slice(0, 8));
  } catch (err) {
    errorEl.textContent = err.message || 'Gagal memuat katalog media.';
    errorEl.hidden = false;
  } finally {
    loadingEl.hidden = true;
  }
}

loadFeaturedMedia();
