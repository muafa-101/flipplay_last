/**
 * Safe DOM helpers to avoid raw innerHTML for user-supplied content.
 */

export function clearFormErrors(form) {
  form.querySelectorAll('[data-error-for]').forEach((el) => {
    el.textContent = '';
  });
  form.querySelectorAll('[aria-invalid="true"]').forEach((el) => {
    el.removeAttribute('aria-invalid');
  });
}

export function showFieldErrors(form, errors = {}) {
  Object.entries(errors).forEach(([field, messages]) => {
    const errorEl = form.querySelector(`[data-error-for="${field}"]`);
    const inputEl = form.querySelector(`[name="${field}"]`);
    if (errorEl) {
      errorEl.textContent = Array.isArray(messages) ? messages[0] : String(messages);
    }
    if (inputEl) {
      inputEl.setAttribute('aria-invalid', 'true');
    }
  });
}

export function setButtonLoading(button, isLoading, loadingText = 'Memproses...') {
  if (!button) return;
  if (isLoading) {
    if (!button.dataset.originalText) {
      button.dataset.originalText = button.textContent;
    }
    button.disabled = true;
    button.classList.add('opacity-60', 'cursor-not-allowed');
    button.textContent = loadingText;
  } else {
    button.disabled = false;
    button.classList.remove('opacity-60', 'cursor-not-allowed');
    if (button.dataset.originalText) {
      button.textContent = button.dataset.originalText;
    }
  }
}

export function createEl(tag, className = '', text = null) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== null && text !== undefined) {
    el.textContent = String(text);
  }
  return el;
}
