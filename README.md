# PlayLog API — Tracker Backlog Game & Review Komunitas

Backend REST API untuk mencatat daftar game (`wishlist`, `playing`, `completed`, `dropped`), catatan progres bermain per sesi (beserta screenshot), serta ulasan singkat & rating komunitas.

## Tech Stack
- **Runtime & Framework:** Node.js, Express.js
- **Database & ORM:** PostgreSQL (lokal), Sequelize ORM & Sequelize CLI (`.sequelizerc`)
- **Authentication & Security:** JWT (Access Token & Refresh Token), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`
- **Validation:** `express-validator`
- **File Upload:** `multer` (Avatar, Cover Game, Screenshot Progres)
- **API Docs:** Swagger UI (`/api-docs`)

## Struktur Proyek
```text
├── .sequelizerc
├── .env.example
├── package.json
├── docs/
│   ├── playlog-erd.drawio
│   └── playlog-usecase.drawio
├── uploads/
└── src/
    ├── app.js
    ├── server.js
    ├── config/
    │   ├── database.js
    │   └── swagger.js
    ├── controllers/
    ├── middlewares/
    │   ├── auth.js
    │   ├── errorHandler.js
    │   ├── rateLimiter.js
    │   ├── upload.js
    │   └── validate.js
    ├── migrations/
    ├── models/
    ├── routes/
    ├── seeders/
    ├── utils/
    └── validators/
```

## Panduan Menjalankan Secara Lokal

1. **Install dependencies secara mandiri:**
   ```bash
   npm install
   ```

2. **Salin file environment dan sesuaikan kredensial PostgreSQL lokal:**
   ```bash
   copy .env.example .env
   ```

3. **Buat database, jalankan migrasi, dan isi data awal (seeder):**
   ```bash
   npm run db:create
   npm run db:migrate
   npm run db:seed
   ```

4. **Jalankan server:**
   ```bash
   npm run dev
   ```
   - Base URL: `http://localhost:3000/api`
   - Swagger UI: `http://localhost:3000/api-docs`

## Akun Demo (Hasil Seeder)
| Role | Email | Password |
| :--- | :--- | :--- |
| `admin` | `admin@playlog.local` | `Admin123!` |
| `user` | `gamer@playlog.local` | `Gamer123!` |

## Ringkasan Endpoint Utama
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me`, `PUT /api/auth/me` (upload `avatar`)
- **Users (Admin):** `GET /api/users`, `GET /api/users/:id`, `PATCH /api/users/:id/role`, `DELETE /api/users/:id`
- **Genres (CRUDS):** `GET /api/genres`, `GET /api/genres/:id`, `POST /api/genres` (Admin), `PUT /api/genres/:id` (Admin), `DELETE /api/genres/:id` (Admin)
- **Games (CRUDS):** `GET /api/games`, `GET /api/games/:id`, `POST /api/games` (Admin, upload `cover`), `PUT /api/games/:id` (Admin, upload `cover`), `DELETE /api/games/:id` (Admin)
- **PlayLogs (CRUDS):** `GET /api/play-logs`, `GET /api/play-logs/:id`, `POST /api/play-logs`, `PUT /api/play-logs/:id`, `DELETE /api/play-logs/:id`
- **ProgressNotes (CRUDS):** `GET /api/progress-notes`, `GET /api/progress-notes/:id`, `POST /api/progress-notes` (upload `screenshot`), `PUT /api/progress-notes/:id` (upload `screenshot`), `DELETE /api/progress-notes/:id`
- **Reviews (CRUDS):** `GET /api/reviews`, `GET /api/reviews/:id`, `POST /api/reviews`, `PUT /api/reviews/:id`, `DELETE /api/reviews/:id` (Owner / Admin moderasi)
