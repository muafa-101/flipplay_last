import { fetchMe, getStoredUser, isAuthenticated, isCreator, logoutUser } from '../services/auth-service.js';
import { createEl } from '../utils/dom-helpers.js';

function renderAuthState(user) {
  const creatorNavItem = document.querySelector('#nav-creator-item');
  const authContainer = document.querySelector('#nav-auth');

  if (creatorNavItem) {
    creatorNavItem.hidden = !isCreator(user);
  }

  if (!authContainer) return;
  authContainer.replaceChildren();

  if (user && isAuthenticated()) {
    const badgeColor =
      user.role === 'creator'
        ? 'border-accent/40 bg-accent/15 text-accent'
        : 'border-accent-2/40 bg-accent-2/15 text-accent-2';

    const userInfo = createEl('span', 'hidden sm:inline-flex items-center gap-2 text-sm text-ink-muted');
    const nameSpan = createEl('span', 'font-medium text-ink', user.name);
    const roleBadge = createEl(
      'span',
      `rounded-full border px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide ${badgeColor}`,
      user.role
    );
    userInfo.append(nameSpan, roleBadge);

    const logoutBtn = createEl(
      'button',
      'rounded-lg border border-line px-3.5 py-2 text-sm font-medium text-ink hover:border-danger/60 hover:text-danger transition cursor-pointer',
      'Keluar'
    );
    logoutBtn.type = 'button';
    logoutBtn.addEventListener('click', async () => {
      logoutBtn.disabled = true;
      logoutBtn.textContent = 'Keluar...';
      await logoutUser();
    });

    authContainer.append(userInfo, logoutBtn);
  } else {
    const loginLink = createEl(
      'a',
      'rounded-lg border border-line px-3.5 py-2 text-sm font-medium text-ink hover:bg-surface',
      'Masuk'
    );
    loginLink.href = './login.html';

    const registerLink = createEl(
      'a',
      'rounded-lg bg-accent px-4 py-2 text-sm font-medium text-bg hover:bg-accent/90',
      'Daftar'
    );
    registerLink.href = './daftar.html';

    authContainer.append(loginLink, registerLink);
  }
}

/**
 * Initialize responsive mobile menu and role-based navbar state.
 */
export async function initNavbar() {
  const toggle = document.querySelector('#nav-toggle');
  const menu = document.querySelector('#nav-menu');
  if (toggle && menu) {
    const setOpen = (open) => {
      menu.classList.toggle('hidden', !open);
      toggle.setAttribute('aria-expanded', String(open));
    };

    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => {
      if (e.target.closest('a')) setOpen(false);
    });
  }

  let user = getStoredUser();
  renderAuthState(user);

  if (isAuthenticated()) {
    try {
      const freshUser = await fetchMe();
      if (freshUser) {
        user = freshUser;
        renderAuthState(user);
      }
    } catch {
      // 401 is handled centrally in apiFetch
    }
  }

  return user;
}
