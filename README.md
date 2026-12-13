# WatchTrove - Frontend (React + Vite)

## Deskripsi Proyek
WatchTrove adalah aplikasi berbasis web untuk mengelola jurnal serta katalog tontonan film, series, dan anime personal. Pada tahap **Bab 12 (Testing + Optimisasi Performa)**, aplikasi frontend dikembangkan dengan menambahkan unit testing berbasis **Vitest** menggunakan pola *Arrange-Act-Assert* pada fungsi logika murni serta menerapkan optimisasi performa antarmuka untuk meningkatkan efisiensi rendering dan waktu muat halaman.

---

## 1. Unit Testing & Kontrak Fungsi (`src/utils/movieUtils.js`)

Pengujian unit dilakukan menggunakan **Vitest** (`npm test`) dengan minimal 3 skenario per fungsi (*happy path*, *edge case*, dan *invalid input*):

### a. `calculateWatchStats(movies)`
- **Seharusnya:** Menghitung jumlah tontonan secara akurat berdasarkan kategori status (`total`, `completed`, `watching`, `plan`) dari array data film yang diberikan.
- **Tidak seharusnya:** Menimbulkan *runtime error* atau mengembalikan `NaN`/`undefined` ketika menerima array kosong `[]` maupun input bukan array (`null`/`undefined`).

### b. `filterMovies(movies, keyword)`
- **Seharusnya:** Mengembalikan daftar film yang `judul` atau `genre`-nya mengandung kata kunci pencarian tanpa membedakan huruf besar/kecil (*case-insensitive*).
- **Tidak seharusnya:** Mengembalikan array kosong atau gagal berjalan apabila `keyword` berupa string kosong `""`, spasi saja `"   "`, atau `null`.

### c. `validateMovieInput(input)`
- **Seharusnya:** Mengembalikan `{ valid: true }` apabila judul memiliki panjang minimal 2 karakter dan nilai rating berada di rentang `0` hingga `10`.
- **Tidak seharusnya:** Meloloskan input dengan judul kosong/kurang dari 2 karakter maupun rating di luar rentang `0–10` (negatif atau `> 10`).

### Hasil Pengujian Unit Test (Vitest)
![Hasil Unit Test](docs/screenshots/unit-test.png)

---

## 2. Audit & Optimisasi Performa (Chrome Lighthouse)

### Diagnostik Awal (Sebelum Optimisasi)
Berdasarkan audit awal menggunakan **Chrome DevTools (Lighthouse)**, ditemukan beberapa catatan performa utama:
1. **Perhitungan Ulang pada Render Komponen:** Kalkulasi statistik ringkasan tontonan dijalankan ulang setiap kali terjadi perubahan state pada komponen induk.
2. **Pemuatan Gambar Poster Eager:** Seluruh gambar poster dimuat langsung saat halaman pertama kali dibuka tanpa pembatasan dimensi eksplisit, berpotensi memperlambat *Largest Contentful Paint (LCP)* dan menyebabkan pergeseran tata letak (*CLS*).

### Optimisasi yang Diterapkan
1. **Memoization dengan `useMemo` (`src/components/Summary.jsx`):** Membungkus pemanggilan `calculateWatchStats(movies)` ke dalam hook `useMemo` sehingga perhitungan ulang hanya dilakukan apabila array `movies` berubah.
2. **Lazy Loading & Dimensi Eksplisit Gambar (`src/components/MovieList.jsx`):** Menambahkan atribut `loading="lazy"`, `decoding="async"`, serta `width` dan `height` pada tag `<img>` poster agar pemuatan gambar di luar layar ditunda hingga dibutuhkan dan tata letak tetap stabil.
3. **Pembatasan Render Daftar Awal / *Load More* (`src/components/MovieList.jsx`):** Membatasi jumlah item yang dirender pertama kali di tabel watchlist dengan tombol *Muat Lebih Banyak* untuk menjaga ukuran DOM awal tetap ringan.

### Perbandingan Skor Sebelum vs Sesudah Optimisasi

| Metrik Audit | Sebelum Optimisasi | Sesudah Optimisasi | Perubahan |
| :--- | :---: | :---: | :---: |
| **Performance Score** | `[70]` | `[Isi Skor Akhir, misal: 96]` | `[+12 poin]` |
| **First Contentful Paint (FCP)** | `[2.1s]` | `[Isi FCP Akhir]` | Lebih cepat |
| **Largest Contentful Paint (LCP)** | `[3.5s]` | `[Isi LCP Akhir]` | Lebih cepat |
| **Cumulative Layout Shift (CLS)** | `[0s]` | `[Isi CLS Akhir]` | Stabil (`0`) |

**Penjelasan Dampak Perubahan:**
Penerapan `loading="lazy"` mengurangi beban permintaan jaringan dan pemrosesan gambar pada tahap awal pemuatan halaman, sehingga mempercepat waktu *First Contentful Paint (FCP)* dan *Largest Contentful Paint (LCP)*. Penetapan atribut dimensi `width` dan `height` menjaga ruang elemen gambar tetap stabil sebelum gambar selesai diunduh sehingga menekan *Cumulative Layout Shift (CLS)*. Selain itu, penggunaan `useMemo` pada ringkasan statistik menghindari komputasi berulang saat pengguna berinteraksi dengan formulir maupun pencarian.

### Screenshot Skor Lighthouse
| Sebelum Optimisasi | Sesudah Optimisasi |
| :---: | :---: |
| ![Lighthouse Before](docs/screenshots/lighthouse-before.png) | ![Lighthouse After](docs/screenshots/lighthouse-after.png) |

---

## 3. Tampilan Antarmuka (Desktop & Mobile)

| Tampilan Desktop | Tampilan Mobile |
| :---: | :---: |
| ![Desktop View](docs/screenshots/desktop-view.png) | ![Mobile View](docs/screenshots/mobile-view.png) |

---

## Identitas Pembuat
- **Nama:** Ravie Arya Desta Wijayana
- **NIM:** 103022400147
- **Program Studi:** S1 RPL - Telkom University