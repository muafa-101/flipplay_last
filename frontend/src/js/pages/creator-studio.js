import { initNavbar } from '../components/navbar.js';
import { ApiError } from '../services/api-client.js';
import { isAuthenticated, isCreator } from '../services/auth-service.js';
import {
  createCreatorMedia,
  deleteCreatorMedia,
  getCreatorMedia,
  updateCreatorMedia,
} from '../services/media-service.js';
import { clearFormErrors, createEl, setButtonLoading, showFieldErrors } from '../utils/dom-helpers.js';

const accessDenied = document.querySelector('#access-denied');
const accessDeniedMessage = document.querySelector('#access-denied-message');
const studioContent = document.querySelector('#studio-content');

const form = document.querySelector('#media-form');
const formHeading = document.querySelector('#form-heading');
const cancelEditBtn = document.querySelector('#cancel-edit');
const submitBtn = document.querySelector('#media-submit');
const studioAlert = document.querySelector('#studio-alert');
const studioSuccess = document.querySelector('#studio-success');

const listEl = document.querySelector('#studio-list');
const loadingEl = document.querySelector('#studio-loading');
const listErrorEl = document.querySelector('#studio-list-error');
const emptyEl = document.querySelector('#studio-empty');
const countEl = document.querySelector('#studio-count');

let editingId = null;

function resetFormMode() {
  editingId = null;
  form.reset();
  clearFormErrors(form);
  formHeading.textContent = 'Tambah Konten Baru';
  submitBtn.dataset.originalText = 'Publikasikan Konten';
  submitBtn.textContent = 'Publikasikan Konten';
  cancelEditBtn.hidden = true;
}

function startEditMode(item) {
  editingId = item.id;
  clearFormErrors(form);
  form.title.value = item.title || '';
  form.type.value = item.type || 'movie';
  form.genre.value = item.genre || '';
  form.duration.value = item.duration ?? '';
  form.director.value = item.director || '';
  form.description.value = item.description || '';
  form.thumbnail.value = '';

  formHeading.textContent = `Edit: ${item.title}`;
  submitBtn.dataset.originalText = 'Simpan Perubahan';
  submitBtn.textContent = 'Simpan Perubahan';
  cancelEditBtn.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderStudioList(items) {
  listEl.replaceChildren();
  countEl.textContent = `${items.length} konten`;
  emptyEl.hidden = items.length > 0;

  items.forEach((item) => {
    const card = createEl(
      'article',
      'flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between'
    );

    const left = createEl('div', 'flex items-center gap-4 min-w-0');
    const imageUrl = item.file_url || item.thumbnail_url;

    if (imageUrl) {
      const img = document.createElement('img');
      img.src = imageUrl;
      img.alt = item.title;
      img.className = 'h-20 w-16 shrink-0 rounded-lg border border-line object-cover bg-bg';
      left.append(img);
    } else {
      const placeholder = createEl(
        'div',
        'flex h-20 w-16 shrink-0 items-center justify-center rounded-lg border border-line bg-bg text-xs text-ink-muted',
        'No Img'
      );
      left.append(placeholder);
    }

    const info = createEl('div', 'min-w-0');
    const titleEl = createEl('h3', 'truncate font-display text-lg font-semibold text-ink', item.title);
    const metaEl = createEl(
      'p',
      'mt-0.5 text-xs text-ink-muted',
      `${item.type} · ${item.genre} · ${item.duration} menit`
    );
    info.append(titleEl, metaEl);

    if (item.description) {
      const descEl = createEl('p', 'mt-1 line-clamp-2 text-xs text-ink-muted', item.description);
      info.append(descEl);
    }

    left.append(info);

    const actions = createEl('div', 'flex shrink-0 items-center gap-2');
    const editBtn = createEl(
      'button',
      'cursor-pointer rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink hover:border-accent hover:text-accent',
      'Edit'
    );
    editBtn.type = 'button';
    editBtn.addEventListener('click', () => startEditMode(item));

    const deleteBtn = createEl(
      'button',
      'cursor-pointer rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-danger hover:border-danger hover:bg-danger/10',
      'Hapus'
    );
    deleteBtn.type = 'button';
    deleteBtn.addEventListener('click', async () => {
      setButtonLoading(deleteBtn, true, 'Menghapus...');
      try {
        await deleteCreatorMedia(item.id);
        await loadStudioMedia();
      } catch (err) {
        studioAlert.textContent = err.message || 'Gagal menghapus konten.';
        studioAlert.hidden = false;
      } finally {
        setButtonLoading(deleteBtn, false);
      }
    });

    actions.append(editBtn, deleteBtn);
    card.append(left, actions);
    listEl.append(card);
  });
}

async function loadStudioMedia() {
  loadingEl.hidden = false;
  listErrorEl.hidden = true;
  emptyEl.hidden = true;

  try {
    const items = await getCreatorMedia();
    renderStudioList(items);
  } catch (err) {
    listErrorEl.textContent = err.message || 'Gagal memuat konten Creator Studio.';
    listErrorEl.hidden = false;
  } finally {
    loadingEl.hidden = true;
  }
}

cancelEditBtn?.addEventListener('click', resetFormMode);

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearFormErrors(form);
  studioAlert.hidden = true;
  studioSuccess.hidden = true;

  const formData = new FormData();
  formData.append('title', form.title.value.trim());
  formData.append('type', form.type.value);
  formData.append('genre', form.genre.value.trim());
  formData.append('duration', form.duration.value);

  if (form.director.value.trim()) {
    formData.append('director', form.director.value.trim());
  }
  if (form.description.value.trim()) {
    formData.append('description', form.description.value.trim());
  }
  if (form.thumbnail.files?.[0]) {
    formData.append('thumbnail', form.thumbnail.files[0]);
  }

  const isEdit = editingId !== null;
  setButtonLoading(submitBtn, true, isEdit ? 'Menyimpan...' : 'Mengunggah...');

  try {
    if (isEdit) {
      await updateCreatorMedia(editingId, formData);
      studioSuccess.textContent = 'Konten berhasil diperbarui!';
      resetFormMode();
    } else {
      await createCreatorMedia(formData);
      studioSuccess.textContent = 'Konten baru berhasil dipublikasikan!';
      form.reset();
    }
    studioSuccess.hidden = false;
    await loadStudioMedia();
  } catch (err) {
    if (err instanceof ApiError && err.status === 422) {
      showFieldErrors(form, err.errors);
    }
    studioAlert.textContent = err.message || 'Gagal menyimpan konten.';
    studioAlert.hidden = false;
  } finally {
    setButtonLoading(submitBtn, false);
  }
});

async function init() {
  if (!isAuthenticated()) {
    window.location.href = './login.html';
    return;
  }

  const user = await initNavbar();
  if (!isCreator(user)) {
    accessDeniedMessage.textContent = `Akun kamu (${user?.email || 'guest'}) memiliki role "${user?.role || 'guest'}". Hanya role "creator" yang dapat mengakses Creator Studio.`;
    accessDenied.hidden = false;
    studioContent.hidden = true;
    return;
  }

  accessDenied.hidden = true;
  studioContent.hidden = false;
  await loadStudioMedia();
}

init();
