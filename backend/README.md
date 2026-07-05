# SkillMatch API (Backend)

REST API untuk platform **SkillMatch** — career readiness, skill mapping, dan job matching untuk siswa SMK.

## Stack

- **Laravel 13** (kompatibel dengan spesifikasi Laravel 12+)
- **Laravel Sanctum** — token authentication
- **MySQL** — database production
- **Eloquent ORM**

## Quick Start

### 1. Environment

```bash
cd backend
cp .env.example .env
php artisan key:generate
```

Edit `.env` untuk MySQL:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=skillmatch
DB_USERNAME=root
DB_PASSWORD=your_password

SANCTUM_STATEFUL_DOMAINS=localhost,localhost:5173,127.0.0.1:5173
FRONTEND_URL=http://localhost:5173
```

### 2. Database

```bash
# Buat database MySQL terlebih dahulu
mysql -u root -p -e "CREATE DATABASE skillmatch CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

php artisan migrate
php artisan db:seed
```

### 3. Run Server

```bash
php artisan serve
# API: http://localhost:8000/api/v1
```

### 4. Development (SQLite fallback)

Untuk development tanpa MySQL, set di `.env`:

```env
DB_CONNECTION=sqlite
# DB_DATABASE akan menggunakan database/database.sqlite
```

## Demo Accounts (setelah seed)

| Role | Email | Password |
|------|-------|----------|
| Student | siswa@skillmatch.test | password |
| Company | recruiter@skillmatch.test | password |
| Super Admin | admin@skillmatch.test | password |

## API Base URL

```
http://localhost:8000/api/v1
```

### Authentication

Gunakan Bearer token dari response login/register:

```
Authorization: Bearer {token}
```

## Endpoint Utama

### Public
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/health` | Health check |
| GET | `/skills` | Daftar skill taxonomy |
| GET | `/career-roles` | Katalog karier |
| GET | `/u/{username}` | Public profile siswa |
| POST | `/auth/register` | Registrasi |
| POST | `/auth/login` | Login |

### Student (auth + role:student)
| Method | Endpoint |
|--------|----------|
| GET/PUT | `/student/profile` |
| PUT | `/student/skills/self-assess` |
| POST | `/student/career-targets` |
| GET | `/student/skill-gap` |
| GET | `/student/role-recommendations` |
| CRUD | `/student/portfolio` |
| GET/POST | `/student/quizzes`, `/student/quizzes/{id}/submit` |
| POST/GET | `/student/roadmap/generate`, `/student/roadmap` |
| GET | `/student/jobs`, `/student/jobs/{id}` |
| POST | `/student/jobs/{id}/apply` |
| GET | `/student/applications` |

### Company (auth + role:company)
| Method | Endpoint |
|--------|----------|
| GET/PUT | `/company/profile` |
| GET/POST | `/company/jobs` |
| GET | `/company/jobs/{id}/applications` |
| PUT | `/company/applications/{id}/status` |

### School Admin
| Method | Endpoint |
|--------|----------|
| GET | `/school/students` |
| GET | `/school/students/{id}/readiness` |
| GET | `/school/analytics` |

### Super Admin
| Method | Endpoint |
|--------|----------|
| GET | `/admin/dashboard` |
| PUT | `/admin/companies/{id}/verify` |

## Response Format

```json
{
  "success": true,
  "message": "OK",
  "data": { }
}
```

Error:

```json
{
  "success": false,
  "message": "Pesan error",
  "errors": { }
}
```

## Arsitektur

```
app/
├── Enums/           # UserRole, ApplicationStatus, dll
├── Http/
│   ├── Controllers/Api/
│   ├── Middleware/  # role, active
│   ├── Requests/    # Form validation
│   └── Resources/   # API transformers
├── Models/          # Eloquent models
└── Services/
    ├── Applications/
    ├── Matching/    # Transparent job matching
    ├── Portfolio/
    ├── Profile/
    ├── Quiz/
    ├── Roadmap/
    └── Skills/      # Evidence-based scoring
```

## Skill Scoring (Evidence-Based)

```
Final Score = Quiz(35%) + Project(35%) + Experience(20%) + Self(10%)
```

- Self-assessment tanpa bukti lain: maksimal skor 25
- Project dengan demo URL: +15 poin evidence
- Match score job: weighted skill + bonus/penalty transparan

## Security

- Sanctum API tokens
- Rate limiting: auth 10/min, API 120/min
- Role-based middleware
- Active account check
- Mass assignment protection via Form Requests
- DB transactions pada apply job & quiz submit

## Tests

```bash
php artisan test
```

## Frontend Integration

Set di frontend `.env`:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

Contoh login:

```javascript
const res = await fetch(`${API_URL}/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  body: JSON.stringify({ email, password }),
});
const { data } = await res.json();
localStorage.setItem('token', data.token);
```

Request berikutnya:

```javascript
headers: {
  Authorization: `Bearer ${token}`,
  Accept: 'application/json',
}
```
