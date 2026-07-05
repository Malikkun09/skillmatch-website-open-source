# SkillMatch Frontend

React SPA untuk platform **SkillMatch** — terhubung ke Laravel API backend.

## Stack

- **React 19** + **TypeScript**
- **Vite** — build tool
- **Tailwind CSS v4** — styling
- **React Router v7** — routing
- **TanStack Query** — server state & caching
- **Lucide React** — icons

## Quick Start

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend: `http://localhost:5173`

Pastikan backend API berjalan di `http://localhost:8000`:

```bash
cd ../backend
php artisan serve
```

## Environment

```env
VITE_API_URL=http://localhost:8000/api/v1
```

## Demo Login

| Role | Email | Password |
|------|-------|----------|
| Student | siswa@skillmatch.test | password |
| Company | recruiter@skillmatch.test | password |
| Admin | admin@skillmatch.test | password |

## Struktur

```
src/
├── api/           # API client & endpoints
├── components/    # UI components
├── contexts/      # Auth context
├── layouts/       # Public, Auth, Dashboard layouts
├── pages/
│   ├── public/    # Landing page
│   ├── auth/      # Login, Register
│   ├── student/   # Full student flow
│   ├── company/   # Recruiter dashboard
│   ├── school/    # School admin
│   └── admin/     # Super admin
├── router/        # Routes & guards
└── types/         # TypeScript types
```

## Halaman Student (Full Flow)

1. **Dashboard** — ringkasan profil, rekomendasi role, lamaran
2. **Profil** — jurusan, kelas, bio, kelengkapan profil
3. **Karier & Gap** — pilih target, lihat skill gap transparan
4. **Skill Assessment** — self-assessment 1-5
5. **Quiz** — skill test objektif
6. **Portfolio** — project, sertifikat, pengalaman
7. **Roadmap** — milestone belajar mingguan
8. **Lowongan** — job list sorted by match score
9. **Lamaran** — tracking status apply

## Build Production

```bash
npm run build
npm run preview
```

Output di folder `dist/`.
