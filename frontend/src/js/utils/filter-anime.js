// Fungsi murni: menerima data + kriteria, mengembalikan array BARU yang sudah disaring.
// Tidak menyentuh DOM, jadi mudah dibaca dan dipakai ulang.

// Tiap pilihan jumlah episode = satu aturan (true = lolos).
// Kalau episodes null (data kosong), "ep > 0" bernilai false, jadi otomatis tidak lolos.
const episodeRules = {
  all: () => true,
  short: (ep) => ep > 0 && ep <= 12,
  medium: (ep) => ep > 12 && ep <= 26,
  long: (ep) => ep > 26, // "Binge Mode"
};

export function filterAnime(list, { keyword, minScore, episodeRange }) {
  const query = keyword.trim().toLowerCase();

  // filter() menyimpan hanya item yang mengembalikan true
  return list.filter((anime) => {
    // includes('') selalu true, jadi input kosong = semua judul lolos
    const matchTitle = anime.title.toLowerCase().includes(query);
    // score bisa null, anggap 0 supaya perbandingan tidak error
    const matchScore = (anime.score ?? 0) >= minScore;
    const matchEpisode = episodeRules[episodeRange](anime.episodes);

    // item tampil hanya jika LOLOS SEMUA kriteria
    return matchTitle && matchScore && matchEpisode;
  });
}