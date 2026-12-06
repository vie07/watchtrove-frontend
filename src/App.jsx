import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Summary from './components/Summary';
import MovieForm from './components/MovieForm';
import MovieList from './components/MovieList';

const BASE_URL = 'http://localhost:3001';
const API_URL = `${BASE_URL}/movies`;

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const mapFromBackend = (item) => ({
    id: item.id,
    judul: item.title,
    tipe: item.type,
    genre: item.genre,
    status: item.status,
    rating: item.rating,
    poster: '/images/poster-interstellar.jpg',
  });

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken('');
    setMovies([]);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    const endpoint = isRegister ? '/auth/register' : '/auth/login';
    const payload = isRegister
      ? authForm
      : { email: authForm.email, password: authForm.password };

    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        const msg = Array.isArray(data.message) ? data.message.join(', ') : data.message;
        throw new Error(msg || 'Autentikasi gagal');
      }

      if (isRegister) {
        alert('Registrasi berhasil! Silakan login.');
        setIsRegister(false);
        setAuthForm({ name: '', email: authForm.email, password: '' });
      } else {
        localStorage.setItem('token', data.accessToken);
        setToken(data.accessToken);
      }
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const fetchMovies = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        handleLogout();
        return;
      }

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
  }, [token]);

  const handleAddMovie = async (newMovie) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: newMovie.judul || newMovie.title,
          type: newMovie.tipe || newMovie.type || 'Film Layar Lebar',
          genre: newMovie.genre || 'Umum',
          status: newMovie.status || 'watching',
          rating: Number(newMovie.rating) || 0,
        }),
      });

      if (response.status === 401) {
        handleLogout();
        return;
      }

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

  const handleDeleteMovie = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        throw new Error('Gagal menghapus data di backend');
      }

      setMovies((prev) => prev.filter((movie) => movie.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  if (!token) {
    return (
      <>
        <Navbar />
        <main className="container py-4" style={{ maxWidth: '450px' }}>
          <div className="card bg-surface text-light border-secondary p-4 shadow">
            <h4 className="text-info fw-bold mb-1">
              {isRegister ? 'Daftar Akun WatchTrove' : 'Masuk ke WatchTrove'}
            </h4>
            <p className="text-secondary small mb-4">
              {isRegister
                ? 'Buat akun untuk mengelola katalog tontonan Anda.'
                : 'Login untuk mengakses koleksi tontonan privat Anda.'}
            </p>

            {authError && (
              <div className="alert alert-danger py-2 small" role="alert">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit}>
              {isRegister && (
                <div className="mb-3">
                  <label className="form-label small text-light">Nama Lengkap</label>
                  <input
                    type="text"
                    className="form-control bg-input text-light border-secondary"
                    placeholder="Contoh: Ravie Arya"
                    required
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                  />
                </div>
              )}

              <div className="mb-3">
                <label className="form-label small text-light">Email</label>
                <input
                  type="email"
                  className="form-control bg-input text-light border-secondary"
                  placeholder="nama@email.com"
                  required
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                />
              </div>

              <div className="mb-4">
                <label className="form-label small text-light">Password</label>
                <input
                  type="password"
                  className="form-control bg-input text-light border-secondary"
                  placeholder="Minimal 6 karakter"
                  required
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                />
              </div>

              <button
                type="submit"
                className="btn btn-info fw-semibold w-100 mb-3"
                disabled={authLoading}
              >
                {authLoading ? 'Memproses...' : isRegister ? 'Register' : 'Login'}
              </button>
            </form>

            <div className="text-center">
              <button
                type="button"
                className="btn btn-link text-info btn-sm text-decoration-none"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setAuthError('');
                }}
              >
                {isRegister
                  ? 'Sudah punya akun? Login di sini'
                  : 'Belum punya akun? Register sekarang'}
              </button>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="container pb-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className="badge bg-success bg-opacity-25 text-success border border-success px-3 py-2">
            Terautentikasi (JWT Bearer Aktif)
          </span>
          <button
            className="btn btn-outline-danger btn-sm px-3"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>

        <Summary movies={movies} />

        {loading && (
          <div className="card bg-surface p-5 text-center border-secondary mb-4">
            <div className="spinner-border text-info mx-auto mb-3" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <h5 className="text-light">Sedang memuat data tontonan dari Backend NestJS...</h5>
            <p className="text-secondary small mb-0">Mohon tunggu beberapa saat.</p>
          </div>
        )}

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
              Coba Lagi
            </button>
          </div>
        )}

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