import { useState } from 'react';
import MovieCard from './MovieCard';

export default function MovieList({ movies, onDeleteMovie }) {
  const [visibleCount, setVisibleCount] = useState(5);
  const visibleMovies = movies.slice(0, visibleCount);

  return (
    <article className="card bg-surface p-4 border-secondary mb-4">
      <h4 className="text-light border-start border-4 border-info ps-2 mb-3">Koleksi Watchlist</h4>
      
      {movies.length === 0 ? (
        <p className="text-secondary text-center py-4 my-0">Belum ada data tontonan</p>
      ) : (
        <>
          <div className="table-responsive">
            <table className="table table-dark table-hover align-middle mb-0">
              <thead>
                <tr className="text-info">
                  <th>No</th>
                  <th>Poster</th>
                  <th>Judul Film/Series</th>
                  <th>Tipe</th>
                  <th>Genre</th>
                  <th>Status</th>
                  <th>Rating</th>
                  <th className="text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {visibleMovies.map((film, index) => (
                  <MovieCard
                    key={film.id}
                    movie={film}
                    index={index}
                    onDeleteMovie={onDeleteMovie}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {visibleCount < movies.length && (
            <div className="text-center mt-3">
              <button
                type="button"
                className="btn btn-outline-info btn-sm px-4"
                onClick={() => setVisibleCount((prev) => prev + 5)}
              >
                Muat Lebih Banyak ({movies.length - visibleCount} tersisa)
              </button>
            </div>
          )}
        </>
      )}
    </article>
  );
}