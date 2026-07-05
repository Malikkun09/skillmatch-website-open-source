# SkillMatch

Platform **career readiness** untuk siswa SMK — skill mapping, gap analysis, roadmap, dan job matching transparan.

## Struktur Project

```
SkillMatch/
├── backend/     # Laravel API (Sanctum + MySQL)
└── frontend/    # React SPA (Vite + Tailwind + TanStack Query)
```

## Quick Start

### 1. Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

API: `http://localhost:8000/api/v1`

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

App: `http://localhost:5173`

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Student | siswa@skillmatch.test | password |
| Company | recruiter@skillmatch.test | password |
| Super Admin | admin@skillmatch.test | password |

## Dokumentasi

- [Backend API](backend/README.md)
- [Frontend](frontend/README.md)
