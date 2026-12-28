// Pasang validasi ke form apa pun.
// rules   : { namaField: (nilai, semuaNilai) => pesanError }
// onValid : dipanggil dengan semua nilai saat seluruh field lolos.
// Setiap field butuh <p data-error-for="namaField"> untuk pesan errornya.
export function initFormValidation(form, rules, onValid) {
  const fields = Object.keys(rules);

  const readValues = () =>
    Object.fromEntries(
      fields.map((name) => {
        const el = form.elements[name];
        return [name, el.type === 'checkbox' ? el.checked : el.value];
      })
    );

 const check = (name) => {
  const values = readValues();                    // 1. baca isi semua kolom
  const error = rules[name](values[name], values); // 2. tanya aturan field ini
  form.querySelector(`[data-error-for="${name}"]`).textContent = error; // 3. tulis hasilnya
  form.elements[name].setAttribute('aria-invalid', String(Boolean(error))); // 4. tandai
  return !error;                                   // 5. lapor: lolos atau tidak
};

  // Error muncul saat user meninggalkan field, lalu hilang begitu diperbaiki.
  form.addEventListener('focusout', (e) => {
    if (rules[e.target.name]) check(e.target.name);
  });

  form.addEventListener('input', (e) => {
    if (e.target.getAttribute('aria-invalid') === 'true') check(e.target.name);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const allValid = fields.map((name) => check(name)).every(Boolean);
    if (allValid) onValid(readValues());
  });
}
