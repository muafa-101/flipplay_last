// Fungsi murni: menerima nilai, mengembalikan pesan error ('' = valid).
// Tidak menyentuh DOM, jadi bisa dipakai ulang (mis. form login nanti).
export const validators = {
  name: (v) => (v.trim().length >= 3 ? '' : 'Nama minimal 3 karakter'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Format email belum benar'),
  password: (v) =>
    v.length >= 8 && /[a-z]/i.test(v) && /\d/.test(v) ? '' : 'Minimal 8 karakter, kombinasi huruf dan angka',
  confirm: (v, all) => (v === all.password ? '' : 'Kata sandi tidak sama'),
  terms: (checked) => (checked ? '' : 'Setujui syarat dulu'),
};
