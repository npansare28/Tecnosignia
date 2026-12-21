# StudentSphere — Smart Student Management Platform

StudentSphere is a modern, SaaS-grade Student Management & Academic Analytics platform built with **React**, **Vite**, **Tailwind CSS**, **Django**, and **Django REST Framework**. Designed with a clean, Linear/Stripe-inspired interface, it combines full-lifecycle student administration with an automated, rule-based **Student Intelligence Engine** backed by a live relational database.

---

## Key Features

- **Institutional Dashboard**: Live KPIs (Total Students, Active Students, Average Attendance, Average CGPA), cumulative enrollment growth chart, department distribution, CGPA performance distribution, attendance compliance breakdown, recently added students, and quick actions.
- **Student Directory**: Search by name, enrollment ID, or email; filter by department, academic year, and status; sort by name, admission date, CGPA, or attendance; server-side pagination; table and card views; and confirmation-guarded deletion.
- **Student Registration & Editing**: Structured Personal, Academic, and Performance sections with client-side + server-side validation (email format checking, duplicate enrollment ID prevention, range validation, and live intelligence preview).
- **Detailed Student Profile**: Complete student profile with live institutional & department rank benchmarks, visual progress charts, and personalized rule-based intelligence recommendations.
- **Attendance Management**: Attendance compliance overview (`>=90%` Optimal, `75–89.9%` Satisfactory, `<75%` Alert), department-wise averages, and a dedicated intervention list for students below the 75% threshold.
- **Academic Analytics**: Interactive Recharts visualizations for department comparisons, CGPA distribution, attendance-vs-CGPA correlation scatter plots, cohort analysis, and top-performing students.
- **Rule-Based Student Intelligence Engine**: Deterministic backend analysis engine that automatically evaluates every student record on every change:
  1. **Attendance Warning**: Attendance `< 75%`
  2. **Academic Performance Warning (Academic Risk)**: CGPA `< 5.0`
  3. **Excellent Performer**: Attendance `> 90%` and CGPA `> 8.0`
  4. **Needs Academic Improvement**: CGPA between `5.0` and `7.0`
- **Workspace Settings & Theming**: Light/Dark mode toggle, configurable page size, compact table density, and administrator profile customization.

---

## Screenshots

> Add application screenshots here after deployment or local capture:
> - `docs/screenshots/dashboard.png` — Institutional Dashboard & Student Insights
> - `docs/screenshots/directory.png` — Student Directory (Table & Card views)
> - `docs/screenshots/profile.png` — Student Profile & Benchmarking Analytics
> - `docs/screenshots/analytics.png` — Academic Analytics & Correlation Charts

---

## Technology Stack

### Frontend
- **React.js** (React 18) & **Vite**
- **Tailwind CSS** (with `class`-based Dark Mode)
- **React Router DOM**
- **Axios** for REST API integration
- **Recharts** for interactive data visualizations
- **Lucide React** for iconography

### Backend
- **Python 3.11+**
- **Django** & **Django REST Framework**
- **Django CORS Headers**
- **PostgreSQL** (production-ready via `psycopg`) with **SQLite** zero-config fallback for local development

---

## Project Architecture

```text
React + Vite Frontend (Port 5173)
        │
        │  Axios HTTP / JSON REST Requests
        ▼
Django REST Framework API (Port 8000)
        │  ├── Serializers & Validation
        │  ├── Student Intelligence Engine (services.py)
        │  └── Aggregation & Analytics Queries
        ▼
PostgreSQL / SQLite Relational Database
```

---

## Folder Structure

```text
Student management system/
├── backend/
│   ├── config/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── asgi.py
│   │   └── wsgi.py
│   ├── students/
│   │   ├── management/
│   │   │   └── commands/
│   │   │       └── seed_students.py
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── exceptions.py
│   │   ├── models.py
│   │   ├── pagination.py
│   │   ├── serializers.py
│   │   ├── services.py
│   │   ├── tests.py
│   │   ├── urls.py
│   │   └── views.py
│   ├── .env.example
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Installation & Setup

### Prerequisites
- Python `3.11+`
- Node.js `18+` and npm
- PostgreSQL (optional; SQLite is enabled by default for local development)

### 1. Backend Setup (Django)

```bash
cd backend
python -m venv .venv

# Windows PowerShell
.venv\Scripts\Activate.ps1
# macOS / Linux
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env

python manage.py migrate
python manage.py seed_students
python manage.py runserver
```

The backend API will run at `http://127.0.0.1:8000/api/`.

### 2. Frontend Setup (React + Vite)

Open a new terminal in the project root:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The frontend application will run at `http://localhost:5173/`.

### 3. Database Configuration (PostgreSQL)

By default, `backend/.env.example` sets `DB_ENGINE=sqlite` so the app runs immediately without external services. To switch to **PostgreSQL**:

1. Create a database named `studentsphere` in PostgreSQL.
2. Update `backend/.env`:
   ```env
   DB_ENGINE=postgresql
   DB_NAME=studentsphere
   DB_USER=postgres
   DB_PASSWORD=your-postgres-password
   DB_HOST=localhost
   DB_PORT=5432
   ```
3. Run migrations and seed data:
   ```bash
   python manage.py migrate
   python manage.py seed_students
   ```

---

## API Endpoint Documentation

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health/` | Health check endpoint |
| `GET` | `/api/students/` | Paginated student list (`search`, `department`, `academic_year`, `status`, `ordering`, `page`, `page_size`) |
| `POST` | `/api/students/` | Create a new student record |
| `GET` | `/api/students/<id>/` | Retrieve student details, intelligence tags, and DB benchmarks |
| `PUT` | `/api/students/<id>/` | Full update of a student record |
| `PATCH` | `/api/students/<id>/` | Partial update of a student record |
| `DELETE` | `/api/students/<id>/` | Delete a student record |
| `GET` | `/api/students/filters/` | Distinct filter options (departments, years, statuses) |
| `GET` | `/api/dashboard/` | Dashboard KPIs, enrollment growth, charts, and insights |
| `GET` | `/api/analytics/` | Comprehensive department, CGPA, cohort, and correlation analytics |
| `GET` | `/api/insights/` | Rule-based Student Intelligence Engine classifications |
| `GET` | `/api/attendance/` | Attendance overview, compliance brackets, and `<75%` alerts |

---

## Admin Access

The administrator dashboard runs directly without a login gate in this release for streamlined institutional review. To access Django's built-in admin panel at `http://127.0.0.1:8000/admin/`, create a superuser:

```bash
cd backend
python manage.py createsuperuser
```

---

## Running Tests

Run the Django REST Framework test suite:

```bash
cd backend
.venv\Scripts\python.exe manage.py test students
```

---

## Future Improvements

- Role-based authentication (JWT / OAuth2 for Administrators, Faculty, and Students)
- Semester-by-semester transcript & gradebook history tracking
- CSV / Excel bulk student import and PDF transcript export
- Automated email/SMS alerts when students drop below the 75% attendance threshold
- Multi-campus / multi-tenant institutional support

---

## Author

**Your Name**  
Senior Full-Stack Engineer — *GitHub / Portfolio Link Placeholder*
