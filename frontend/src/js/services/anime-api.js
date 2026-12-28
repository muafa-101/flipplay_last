// Satu-satunya file yang tahu bentuk data API. Hasilnya diseragamkan,
// jadi kalau API diganti lagi, cukup file ini yang diubah.
const BASE_URL = 'https://kitsu.io/api/edge';

// Mengubah satu item mentah dari API menjadi bentuk yang dipakai aplikasi.
const toAnime = ({ id, attributes: a }) => ({
  id,
  title: a.canonicalTitle,
  image: a.posterImage?.small ?? '',
  type: a.subtype,
  episodes: a.episodeCount,
   // averageRating dari Kitsu berupa string 0-100 (mis. "82.5"). Jadikan angka skala 0-10.
  score: a.averageRating ? Number(a.averageRating) / 10 : null,
});

export async function getPopularAnime(limit = 20) {
  const params = new URLSearchParams({ sort: 'popularityRank', 'page[limit]': limit });
  const response = await fetch(`${BASE_URL}/anime?${params}`, {
    headers: { Accept: 'application/vnd.api+json' },
  });

  // fetch tidak menganggap 404/500 sebagai error, jadi dicek manual.
  if (!response.ok) throw new Error(`Gagal mengambil data (status ${response.status})`);

  const { data } = await response.json(); // hasil dibungkus di properti "data"
  return data.map(toAnime);
}
