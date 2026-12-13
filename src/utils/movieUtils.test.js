import { describe, it, expect } from 'vitest';
import { calculateWatchStats, filterMovies, validateMovieInput } from './movieUtils';

describe('calculateWatchStats', () => {
  it('menghitung jumlah status film dengan benar (happy path)', () => {
    // Arrange
    const sampleMovies = [
      { judul: 'Interstellar', status: 'completed' },
      { judul: 'Stranger Things', status: 'watching' },
      { judul: 'Spirited Away', status: 'plan_to_watch' },
      { judul: 'Inception', status: 'completed' },
    ];
    // Act
    const result = calculateWatchStats(sampleMovies);
    // Assert
    expect(result).toEqual({ total: 4, completed: 2, watching: 1, plan: 1 });
  });

  it('mengembalikan nilai 0 semua jika array kosong (edge case)', () => {
    // Arrange
    const emptyMovies = [];
    // Act
    const result = calculateWatchStats(emptyMovies);
    // Assert
    expect(result).toEqual({ total: 0, completed: 0, watching: 0, plan: 0 });
  });

  it('menangani input bukan array tanpa error (invalid input)', () => {
    // Arrange
    const invalidInput = null;
    // Act
    const result = calculateWatchStats(invalidInput);
    // Assert
    expect(result).toEqual({ total: 0, completed: 0, watching: 0, plan: 0 });
  });
});

describe('filterMovies', () => {
  const movies = [
    { judul: 'Interstellar', genre: 'Sci-Fi' },
    { judul: 'Spirited Away', genre: 'Anime, Fantasy' },
  ];

  it('menyaring film berdasarkan judul tanpa peduli huruf besar/kecil (happy path)', () => {
    // Arrange
    const keyword = 'inter';
    // Act
    const result = filterMovies(movies, keyword);
    // Assert
    expect(result).toHaveLength(1);
    expect(result[0].judul).toBe('Interstellar');
  });

  it('mengembalikan semua film jika keyword kosong atau hanya spasi (edge case)', () => {
    // Arrange
    const keyword = '   ';
    // Act
    const result = filterMovies(movies, keyword);
    // Assert
    expect(result).toHaveLength(2);
  });

  it('mengembalikan array kosong jika tidak ada film yang cocok (edge case)', () => {
    // Arrange
    const keyword = 'Horor';
    // Act
    const result = filterMovies(movies, keyword);
    // Assert
    expect(result).toEqual([]);
  });
});

describe('validateMovieInput', () => {
  it('menerima input film yang valid (happy path)', () => {
    // Arrange
    const input = { judul: 'Dune', rating: 9 };
    // Act
    const result = validateMovieInput(input);
    // Assert
    expect(result.valid).toBe(true);
  });

  it('menolak judul yang kurang dari 2 karakter (invalid input)', () => {
    // Arrange
    const input = { judul: 'A', rating: 8 };
    // Act
    const result = validateMovieInput(input);
    // Assert
    expect(result.valid).toBe(false);
  });

  it('menolak rating di luar rentang 0-10 (edge case)', () => {
    // Arrange
    const input = { judul: 'The Batman', rating: 12 };
    // Act
    const result = validateMovieInput(input);
    // Assert
    expect(result.valid).toBe(false);
  });
});
