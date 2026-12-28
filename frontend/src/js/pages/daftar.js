import { ApiError } from '../services/api-client.js';
import { isAuthenticated, registerUser } from '../services/auth-service.js';
import { clearFormErrors, setButtonLoading, showFieldErrors } from '../utils/dom-helpers.js';

if (isAuthenticated()) {
  window.location.href = './index.html';
}

const form = document.querySelector('#daftar-form');
const submitBtn = document.querySelector('#daftar-submit');
const alertBox = document.querySelector('#register-alert');
const statusEl = document.querySelector('#form-status');

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearFormErrors(form);
  if (alertBox) {
    alertBox.hidden = true;
    alertBox.textContent = '';
  }
  if (statusEl) statusEl.textContent = '';

  const payload = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    password: form.password.value,
    password_confirmation: form.password_confirmation.value,
    role: form.role.value || 'user',
  };

  setButtonLoading(submitBtn, true, 'Mendaftarkan...');

  try {
    const res = await registerUser(payload);
    if (statusEl) {
      statusEl.textContent = 'Pendaftaran berhasil! Mengalihkan...';
    }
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
      alertBox.textContent = err.message || 'Gagal mendaftar. Periksa kembali data yang diisi.';
      alertBox.hidden = false;
    }
  } finally {
    setButtonLoading(submitBtn, false);
  }
});
