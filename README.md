# FlipPlay — Platform Media Terpadu (Modul 6)

**FlipPlay** adalah aplikasi web full-stack untuk menelusuri, mengelola, dan mempublikasikan konten media (film, seri, komik, buku, dan podcast) yang mengintegrasikan **Laravel REST API (JWT + RBAC + File Upload)** dengan **Frontend Vanilla JS & Tailwind CSS v4**.

---

## Teknologi yang Digunakan

### Backend (`backend/`)
- **PHP 8.3+ & Laravel 13**
- **JWT Authentication**: `php-open-source-saver/jwt-auth`
- **Database**: SQLite (default lokal) / MySQL
- **Asset Storage**: Laravel Public Disk (`storage/app/public` + `public/storage` symlink)
- **CORS**: `config/cors.php`
- **Testing**: PHPUnit

### Frontend (`frontend/`)
- **HTML5 & Vanilla JavaScript (ES Modules)**
- **Styling**: Tailwind CSS v4 (`@tailwindcss/cli`)
- **HTTP Client**: Centralized `fetch` wrapper (`src/js/services/api-client.js`) dengan `API_BASE_URL` terpusat (`src/js/config/env.js`)

---

## Struktur Folder

```text
demo_modul6/
├── backend/                          # Laravel REST API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/          # AuthController, MediaController, CreatorStudioController, UserCollectionController
│   │   │   ├── Middleware/           # JwtAuthMiddleware, RoleMiddleware
│   │   │   ├── Requests/             # FormRequest validation (422)
│   │   │   └── Resources/            # MediaResource (thumbnail_url & file_url), UserResource
│   │   └── Models/                   # User (JWTSubject), Media
│   ├── config/                       # auth.php, cors.php, jwt.php
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/                  # FlipPlaySeeder
│   ├── routes/api.php                # Public, Protected JWT, & Creator-only routes
│   ├── tests/Feature/                # FlipPlayModule5Test
│   └── .env.example
├── frontend/                         # Frontend Web FlipPlay
│   ├── index.html                    # Landing page & katalog terbaru
│   ├── vibe-grid.html                # Jelajah katalog + pencarian & filter
│   ├── login.html                    # Halaman Login JWT
│   ├── daftar.html                   # Halaman Register (role user / creator)
│   ├── creator-studio.html           # Creator Studio CRUD & Upload FormData (khusus role creator)
│   ├── dist/output.css               # Hasil kompilasi Tailwind CSS v4
│   └── src/
│       ├── input.css
│       └── js/
│           ├── config/env.js         # Konfigurasi terpusat API_BASE_URL
│           ├── services/             # api-client.js, auth-service.js, media-service.js
│           ├── components/           # navbar.js, media-grid.js, flip-card.js
│           ├── pages/                # index.js, vibe-grid.js, login.js, daftar.js, creator-studio.js
│           └── utils/                # dom-helpers.js, escape-html.js, validators.js
├── FlipPlay_API.postman_collection.json
└── README.md
```

---

## Instalasi & Menjalankan Proyek

### 1. Menjalankan Backend (`backend/`)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

Backend akan berjalan di **`http://127.0.0.1:8000`** (API base URL: `http://127.0.0.1:8000/api`).

> **Catatan keamanan:** File `.env` asli berisi `APP_KEY` dan `JWT_SECRET` dan sudah terdaftar di `.gitignore` agar tidak ikut ter-commit. Gunakan `.env.example` sebagai template.

### 2. Menjalankan Frontend (`frontend/`)

1. Pastikan `API_BASE_URL` di `frontend/src/js/config/env.js` sesuai dengan URL backend (`http://127.0.0.1:8000/api`).
2. Jika ingin memodifikasi CSS Tailwind:
   ```bash
   cd frontend
   npm install
   npm run build
   ```
3. Jalankan server statis untuk folder `frontend/` (agar ES Modules berjalan tanpa error `file://`):
   - Menggunakan VS Code **Live Server** (`http://127.0.0.1:5500`), **atau**
   - Menggunakan Python / Node HTTP server:
     ```bash
     cd frontend
     npx serve -l 5500 .
     # atau: python3 -m http.server 5500
     ```
4. Buka di browser: `http://127.0.0.1:5500/index.html`

---

## Daftar Fitur & Cara Penggunaan

1. **Katalog Media Publik (`index.html` & `vibe-grid.html`)**
   - Pengunjung dapat melihat katalog media FlipPlay beserta cover/thumbnail dari URL publik API, mencari berdasarkan judul (`?title=`), dan memfilter berdasarkan tipe media (`?type=`).
2. **Autentikasi JWT (`daftar.html` & `login.html`)**
   - Pengguna dapat mendaftar sebagai role `user` atau `creator`, lalu login untuk mendapatkan token JWT yang disimpan di `localStorage` dan otomatis dilampirkan sebagai `Authorization: Bearer <token>` pada setiap request terproteksi.
   - Tombol **Keluar** memanggil `POST /api/auth/logout` untuk menginvalidasi token di server, lalu menghapus sesi lokal.
3. **Role-Based UI & Creator Studio (`creator-studio.html`)**
   - Menu **Creator Studio** hanya muncul bagi akun dengan role `creator`. Pengunjung yang belum login diarahkan ke `login.html`, dan akun ber-role `user` ditolak dengan pesan `403`.
   - Di Creator Studio, `creator` dapat membuat, mengedit, menghapus media, serta mengunggah gambar cover menggunakan `FormData` (validasi tipe `jpg/jpeg/png/webp` maks 2 MB).
4. **Koleksi Pribadi User (`/api/users/{user}/collection`)**
   - User yang sudah login dapat melihat, menambah, dan menghapus media dari koleksi pribadinya melalui API.

---

## Akun Uji (Seeder)

| Role | Email | Password | Akses |
| :--- | :--- | :--- | :--- |
| `creator` | `abdoel@example.com` | `password123` | Semua fitur + **Creator Studio** (CRUD & Upload File) |
| `user` | `sarah@example.com` | `password123` | Katalog publik, `/api/auth/me`, koleksi pribadi (ditolak `403` di Creator Studio) |

---

## Dokumentasi Endpoint API

Base URL: `http://127.0.0.1:8000/api`

| Method | Endpoint | Auth | Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | - | Mendaftarkan user baru (`user` atau `creator`) dan mengembalikan JWT token |
| `POST` | `/api/auth/login` | Public | - | Autentikasi email & password, mengembalikan JWT `access_token` |
| `GET` | `/api/auth/me` | Bearer JWT | Any | Mengambil profil & role user yang sedang login |
| `POST` | `/api/auth/logout` | Bearer JWT | Any | Menginvalidasi JWT token aktif di server |
| `POST` | `/api/auth/refresh` | Bearer JWT | Any | Memperbarui JWT token |
| `GET` | `/api/media` | Public | - | Mengambil daftar katalog media (filter `?title=`, `?type=`, `?genre=`) |
| `GET` | `/api/media/{medium}` | Public | - | Mengambil detail satu media beserta `thumbnail_url` / `file_url` |
| `GET` | `/api/users` | Bearer JWT | Any | Mengambil daftar user beserta koleksi medianya |
| `GET` | `/api/users/{user}` | Bearer JWT | Any | Mengambil detail satu user beserta koleksinya |
| `GET` | `/api/users/{user}/collection` | Bearer JWT | Owner | Melihat koleksi pribadi milik user terkait |
| `POST` | `/api/users/{user}/collection` | Bearer JWT | Owner | Menambahkan media ke koleksi pribadi |
| `DELETE` | `/api/users/{user}/collection/{medium}` | Bearer JWT | Owner | Menghapus media dari koleksi pribadi |
| `GET` | `/api/creator-studio/media` | Bearer JWT | `creator` | Mengambil daftar media yang dibuat oleh creator yang login |
| `POST` | `/api/creator-studio/media` | Bearer JWT | `creator` | Membuat media baru + upload thumbnail (`FormData`, maks 2MB, jpg/png/webp) |
| `GET` | `/api/creator-studio/media/{medium}` | Bearer JWT | `creator` (Owner) | Mengambil detail media milik creator |
| `PUT` / `PATCH` | `/api/creator-studio/media/{medium}` | Bearer JWT | `creator` (Owner) | Memperbarui media (mendukung `_method=PATCH` via `FormData` saat ganti file) |
| `DELETE` | `/api/creator-studio/media/{medium}` | Bearer JWT | `creator` (Owner) | Menghapus media & file thumbnail milik creator |
| `POST` | `/api/creator-studio/media/{medium}/thumbnail` | Bearer JWT | `creator` (Owner) | Mengunggah / mengganti file thumbnail media |

---

## Pengujian

- **Automated Backend Tests (PHPUnit):**
  ```bash
  cd backend
  php artisan test
  ```
- **Postman Collection:** Import `FlipPlay_API.postman_collection.json` ke Postman untuk menguji seluruh endpoint beserta Bearer Token otomatis setelah login/register.
