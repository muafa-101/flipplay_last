import { createEl } from '../utils/dom-helpers.js';

/**
 * Safely render FlipPlay media cards using textContent (no raw innerHTML for user data).
 */
export function renderMediaGrid(container, items) {
  container.replaceChildren();

  items.forEach((item) => {
    const card = createEl(
      'article',
      'flex flex-col overflow-hidden rounded-xl border border-line bg-surface transition hover:border-accent/60'
    );

    const imageUrl = item.file_url || item.thumbnail_url;
    if (imageUrl) {
      const img = document.createElement('img');
      img.src = imageUrl;
      img.alt = item.title;
      img.loading = 'lazy';
      img.className = 'aspect-[3/4] w-full object-cover bg-bg';
      card.append(img);
    } else {
      const fallback = createEl(
        'div',
        'flex aspect-[3/4] w-full flex-col items-center justify-center bg-bg px-4 text-center'
      );
      const badge = createEl(
        'span',
        'rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-medium uppercase text-accent',
        item.type || 'media'
      );
      const fallbackTitle = createEl(
        'p',
        'mt-3 font-display text-sm font-semibold text-ink-muted line-clamp-2',
        item.title
      );
      fallback.append(badge, fallbackTitle);
      card.append(fallback);
    }

    const body = createEl('div', 'flex flex-1 flex-col justify-between p-4');
    const titleEl = createEl('h3', 'line-clamp-2 font-display text-base font-semibold text-ink', item.title);
    const metaEl = createEl(
      'p',
      'mt-2 text-xs text-ink-muted',
      `${item.type || 'media'} · ${item.genre || 'Umum'} · ${item.duration ?? '-'} mnt`
    );

    body.append(titleEl, metaEl);
    if (item.director) {
      const directorEl = createEl('p', 'mt-1 truncate text-xs text-accent-2', `Oleh ${item.director}`);
      body.append(directorEl);
    }

    card.append(body);
    container.append(card);
  });
}
