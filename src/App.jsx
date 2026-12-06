import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Summary from './components/Summary';
import MovieForm from './components/MovieForm';
import MovieList from './components/MovieList';

const API_URL = 'http://localhost:3001/movies';

export default function App() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Helper: Konversi format objek dari Backend NestJS ke format komponen Frontend
  const mapFromBackend = (item) => ({
    id: item.id,
    judul: item.title,
    tipe: item.type,
    genre: item.genre,
    status: item.status,
    rating: item.rating,
    poster: '/images/poster-interstellar.jpg',
  });

  // 1. GET: Ambil daftar tontonan dari Backend NestJS
  const fetchMovies = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error(`Gagal memuat data dari server (Status: ${response.status})`);
      }

      const data = await response.json();
      setMovies(data.map(mapFromBackend));
    } catch (err) {
      setError(err.message || 'Gagal terhubung ke server NestJS.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  // 2. POST: Kirim data baru dari MovieForm ke Backend NestJS
  const handleAddMovie = async (newMovie) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newMovie.judul || newMovie.title,
          type: newMovie.tipe || newMovie.type || 'Film Layar Lebar',
          genre: newMovie.genre || 'Umum',
          status: newMovie.status || 'watching',
          rating: Number(newMovie.rating) || 0,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        const msg = Array.isArray(errData.message) ? errData.message.join(', ') : errData.message;
        throw new Error(msg || 'Gagal menyimpan tontonan ke backend');
      }

      const created = await response.json();
      setMovies((prev) => [mapFromBackend(created), ...prev]);
    } catch (err) {
      alert(err.message);
    }
  };

  // 3. DELETE: Hapus data di Backend NestJS
  const handleDeleteMovie = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Gagal menghapus data di backend');
      }

      setMovies((prev) => prev.filter((movie) => movie.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <>
      <Navbar />
      <main className="container pb-5">
        <Summary movies={movies} />

        {/* State 1: Kondisi Loading */}
        {loading && (
          <div className="card bg-surface p-5 text-center border-secondary mb-4">
            <div className="spinner-border text-info mx-auto mb-3" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <h5 className="text-light">Sedang memuat data tontonan dari Backend NestJS...</h5>
            <p className="text-secondary small mb-0">Mohon tunggu beberapa saat.</p>
          </div>
        )}

        {/* State 2: Kondisi Error & Tombol Coba Lagi */}
        {error && !loading && (
          <div className="alert alert-danger bg-surface border-danger text-light p-4 mb-4" role="alert">
            <div className="d-flex align-items-center mb-2">
              <strong className="text-danger fs-5">Terjadi Kesalahan Pengambilan Data</strong>
            </div>
            <p className="text-secondary">{error}</p>
            <button
              className="btn btn-outline-danger btn-sm px-3"
              onClick={fetchMovies}
            >
              🔄 Coba Lagi
            </button>
          </div>
        )}

        {/* State 3: Kondisi Sukses (Menampilkan Form & Daftar Film) */}
        {!loading && !error && (
          <>
            <MovieForm onAddMovie={handleAddMovie} />
            <MovieList movies={movies} onDeleteMovie={handleDeleteMovie} />
          </>
        )}
      </main>
    </>
  );
}