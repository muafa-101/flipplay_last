// Kartu hero: CSS yang memutar, JS hanya menambah/mencabut class rotate-y-180.
export function initFlipCard() {
  const card = document.querySelector('#flip-card');
  const inner = document.querySelector('#flip-inner');
  if (!card || !inner) return;

  card.addEventListener('click', () => {
    const flipped = card.getAttribute('aria-pressed') !== 'true';
    card.setAttribute('aria-pressed', String(flipped));
    inner.classList.toggle('rotate-y-180', flipped);
  });
}
