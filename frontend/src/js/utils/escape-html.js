// Mengubah karakter HTML khusus jadi teks biasa, supaya aman disisipkan lewat innerHTML.
const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHTML = (text) => String(text).replace(/[&<>"']/g, (char) => map[char]);
