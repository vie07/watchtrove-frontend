// 1. Menghitung statistik ringkasan tontonan (diambil dari logika Summary.jsx)
export function calculateWatchStats(movies) {
  if (!Array.isArray(movies)) {
    return { total: 0, completed: 0, watching: 0, plan: 0 };
  }
  return {
    total: movies.length,
    completed: movies.filter((m) => m.status === 'completed').length,
    watching: movies.filter((m) => m.status === 'watching').length,
    plan: movies.filter((m) => m.status === 'plan_to_watch').length,
  };
}

// 2. Filter/pencarian judul & genre film
export function filterMovies(movies, keyword) {
  if (!Array.isArray(movies)) return [];
  if (!keyword || typeof keyword !== 'string') return movies;
  const query = keyword.trim().toLowerCase();
  if (!query) return movies;

  return movies.filter(
    (m) =>
      (m.judul && m.judul.toLowerCase().includes(query)) ||
      (m.genre && m.genre.toLowerCase().includes(query))
  );
}

// 3. Validasi input form tambah film sebelum dikirim ke server
export function validateMovieInput(input) {
  if (!input || typeof input !== 'object') {
    return { valid: false, message: 'Data input tidak valid' };
  }
  if (!input.judul || input.judul.trim().length < 2) {
    return { valid: false, message: 'Judul minimal 2 karakter' };
  }
  const rating = Number(input.rating);
  if (Number.isNaN(rating) || rating < 0 || rating > 10) {
    return { valid: false, message: 'Rating harus di antara 0 sampai 10' };
  }
  return { valid: true, message: '' };
}