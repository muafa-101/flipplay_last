import { ApiError } from '../services/api-client.js';
import { isAuthenticated, loginUser } from '../services/auth-service.js';
import { clearFormErrors, setButtonLoading, showFieldErrors } from '../utils/dom-helpers.js';

if (isAuthenticated()) {
  window.location.href = './index.html';
}

const form = document.querySelector('#login-form');
const submitBtn = document.querySelector('#login-submit');
const alertBox = document.querySelector('#auth-alert');

const params = new URLSearchParams(window.location.search);
if (params.get('expired') === '1' && alertBox) {
  alertBox.textContent = 'Sesi login kamu telah berakhir atau token tidak valid. Silakan login kembali.';
  alertBox.hidden = false;
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearFormErrors(form);
  if (alertBox) {
    alertBox.hidden = true;
    alertBox.textContent = '';
  }

  const email = form.email.value.trim();
  const password = form.password.value;

  const clientErrors = {};
  if (!email) clientErrors.email = 'Email wajib diisi.';
  if (!password) clientErrors.password = 'Kata sandi wajib diisi.';

  if (Object.keys(clientErrors).length > 0) {
    showFieldErrors(form, clientErrors);
    return;
  }

  setButtonLoading(submitBtn, true, 'Sedang masuk...');

  try {
    const res = await loginUser({ email, password });
    if (res?.user?.role === 'creator') {
      window.location.href = './creator-studio.html';
    } else {
      window.location.href = './index.html';
    }
  } catch (err) {
    if (err instanceof ApiError && err.status === 422) {
      showFieldErrors(form, err.errors);
    }
    if (alertBox) {
      alertBox.textContent = err.message || 'Gagal masuk. Periksa kembali email dan kata sandi.';
      alertBox.hidden = false;
    }
  } finally {
    setButtonLoading(submitBtn, false);
  }
});
