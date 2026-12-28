// Menggambar daftar anime menjadi grid card.
import { escapeHTML } from '../utils/escape-html.js';

const cardTemplate = (anime) => `
  <article class="overflow-hidden rounded-xl border border-line bg-surface">
    <img src="${escapeHTML(anime.image)}" alt="Poster ${escapeHTML(anime.title)}" loading="lazy" class="aspect-[2/3] w-full object-cover" />
    <div class="p-4">
      <h2 class="line-clamp-2 font-display font-semibold">${escapeHTML(anime.title)}</h2>
      <p class="mt-1 text-sm text-ink-muted">${anime.type ?? '-'} &middot; ${anime.episodes ?? '?'} episode</p>
      <p class="mt-2 text-sm text-accent-2">Skor ${anime.score?.toFixed(1) ?? '-'}</p>
    </div>
  </article>`;

export function renderAnimeCards(container, animeList) {
  container.innerHTML = animeList.map(cardTemplate).join('');
}