import { useState } from 'react';

export default function MovieForm({ onAddMovie }) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState('Film');
  const [genre, setGenre] = useState('');
  const [status, setStatus] = useState('plan_to_watch');
  const [rating, setRating] = useState('');

  // State untuk fitur AI (Human-in-the-Loop)
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiDraftNotice, setAiDraftNotice] = useState(false);

  const handleAiGenerate = async () => {
    if (aiPrompt.trim().length < 5) {
      setAiError('Masukkan minimal 5 karakter teks deskripsi tontonan.');
      return;
    }

    setAiLoading(true);
    setAiError('');
    setAiDraftNotice(false);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:3001/ai/parse-movie', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: aiPrompt }),
      });

      const data = await res.json();
      if (!res.ok) {
        const msg = Array.isArray(data.message) ? data.message.join(', ') : data.message;
        throw new Error(msg || 'Gagal memproses teks dengan AI.');
      }

      // Human-in-the-Loop: hanya mengisi draf form, tidak langsung simpan ke DB
      setTitle(data.title || '');
      setType(data.type === 'Film Layar Lebar' ? 'Film' : data.type || 'Film');
      setGenre(data.genre || '');
      setStatus(data.status || 'plan_to_watch');
      setRating(data.rating !== undefined ? String(data.rating) : '');
      setAiDraftNotice(true);
    } catch (err) {
      setAiError(err.message || 'Gagal terhubung ke server AI.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newMovie = {
      id: Date.now(),
      judul: title,
      tipe: type,
      genre: genre || 'Umum',
      status: status,
      rating: rating ? parseFloat(rating) : '-',
      poster: '/images/poster-interstellar.jpg',
    };

    onAddMovie(newMovie);
    setTitle('');
    setGenre('');
    setRating('');
    setAiPrompt('');
    setAiDraftNotice(false);
  };

  return (
    <div className="card bg-surface p-4 border-secondary mb-4">
      <h4 className="text-info mb-3">Tambah Entri ke Watchlist</h4>

      {/* Kotak Input AI (Human-in-the-Loop) */}
      <div className="mb-4 p-3 rounded border border-info bg-dark">
        <label className="form-label text-info fw-semibold small">
          ✨ Isi Cepat dengan AI (Human-in-the-Loop)
        </label>
        <div className="input-group">
          <input
            type="text"
            className="form-control bg-input text-light border-secondary"
            placeholder="Contoh: Baru kelar nonton Dune Part Two, film sci-fi keren rating 9.5"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            disabled={aiLoading}
          />
          <button
            type="button"
            className="btn btn-info fw-semibold"
            onClick={handleAiGenerate}
            disabled={aiLoading}
          >
            {aiLoading ? 'Memproses...' : 'Buat Draf'}
          </button>
        </div>
        {aiError && <div className="text-danger small mt-2">⚠️ {aiError}</div>}
        {aiDraftNotice && (
          <div className="text-warning small mt-2">
            Draf diisi oleh AI. Periksa kembali isian di bawah, lalu klik <strong>Tambah</strong> untuk menyimpan ke database.
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label text-light small">Judul Film / Series:</label>
            <input
              type="text"
              className="form-control bg-input text-light border-secondary"
              placeholder="Contoh: Oppenheimer"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label text-light small">Tipe:</label>
            <select
              className="form-select bg-input text-light border-secondary"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="Film">Film</option>
              <option value="Series">Series</option>
              <option value="Anime">Anime</option>
            </select>
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label text-light small">Genre:</label>
            <input
              type="text"
              className="form-control bg-input text-light border-secondary"
              placeholder="Contoh: Sci-Fi, Drama"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
            />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label text-light small">Status:</label>
            <select
              className="form-select bg-input text-light border-secondary"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="plan_to_watch">Ingin Ditonton</option>
              <option value="watching">Sedang Ditonton</option>
              <option value="completed">Selesai Ditonton</option>
            </select>
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label text-light small">Rating (0 - 10):</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="10"
              className="form-control bg-input text-light border-secondary"
              placeholder="8.5"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
            />
          </div>
          <div className="col-12 mt-3">
            <button type="submit" className="btn btn-primary btn-sm px-4">Tambah</button>
          </div>
        </div>
      </form>
    </div>
  );
}