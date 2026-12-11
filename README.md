# CilikPedia

CilikPedia adalah aplikasi web yang membantu orang tua mengelola profil anak dan mengecek gejala berdasarkan data referensi penyakit. Aplikasi ini dikembangkan sebagai pair project Hacktiv8 Phase 1, Kelompok 2.

## Kontribusi Saya

### 1. Autentikasi dan sesi pengguna

Saya menggunakan `bcryptjs` untuk melakukan hashing kata sandi sebelum akun baru disimpan dan memverifikasi kata sandi saat login. Saya juga mengonfigurasi `express-session` untuk menyimpan ID dan peran pengguna setelah login, mempertahankan sesi saat pengguna berpindah halaman, dan mengakhiri sesi saat logout.

Implementasi ada di `models/user.js`, `controllers/UserController.js`, dan `app.js`.

### 2. Middleware kontrol akses

Saya membuat tiga middleware di `middlewares/auth.js` dan memasangnya pada rute yang sesuai di `routes/index.js`.

| Middleware | Fungsi |
| --- | --- |
| `isGuest` | Membatasi halaman login dan registrasi untuk pengunjung yang belum login. Pengguna yang sudah login diarahkan ke halaman utama. |
| `isLoggedIn` | Melindungi halaman seperti profil anak dan pengecekan gejala. Pengunjung tanpa sesi diarahkan ke halaman login. |
| `isAdmin` | Membatasi akses ke halaman dan aksi pengeditan data penyakit dan gejala untuk administrator. |

### 3. Antarmuka dinamis dan inisialisasi database

Saya membangun antarmuka berbasis HTML, CSS, Bootstrap, dan EJS untuk menampilkan data dari server, seperti profil anak, daftar penyakit dan gejala, serta hasil pengecekan gejala. Template halaman berada di `views/`.

Saya juga membuat migration Sequelize untuk menyiapkan tabel pengguna, profil anak, penyakit, gejala, relasi penyakit–gejala, dan hasil pengecekan. Seeder memuat data awal penyakit, gejala, dan relasi keduanya dari berkas JSON di `data/`.

## Menjalankan Proyek Secara Lokal

Siapkan Node.js dan PostgreSQL, lalu sesuaikan konfigurasi database development di `config/config.json`.

```sh
npm ci
npx sequelize-cli db:create
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all
npm start
```

Buka [CilikPedia di localhost](http://localhost:3000).
