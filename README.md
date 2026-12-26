# AI-Based Personalized Career Recommendation System for College Students

A production-ready full-stack web application that recommends personalized engineering and technology career paths for college students using **Scikit-learn TF-IDF + Cosine Similarity + Multi-Factor Weighted Scoring**, backed by **React + Vite + Tailwind CSS + Three.js + Chart.js**, **Node.js + Express + JWT**, **MySQL 8+**, and a **Python Flask ML Microservice**.

### Project Team
- **Pratik Mangesh Rokade**
- **Harshdip Gajanan Mankar**
- **Khushal Paresh Kotti**

---

## Repository Architecture

```text
ai student recomdantion/
├── frontend/               # React.js (JSX) + Vite + Tailwind CSS + Three.js + Chart.js (Port 5173)
├── backend-node/           # Node.js + Express + MySQL2 + JWT + bcryptjs + Axios (Port 5000)
├── ml-service/             # Python 3 + Flask + Pandas + NumPy + Scikit-learn TF-IDF ML API (Port 5001)
│   └── data/
│       ├── careers_dataset.csv
│       └── courses_dataset.csv
└── database/               # Normalized MySQL 8+ schema & rich seed data
    ├── schema.sql
    └── seed.sql
```

---

## Core Modules Implemented (All 11 Modules)

| Module | Dedicated Page / Feature | Key Endpoints |
| :--- | :--- | :--- |
| **1. Student Management** | 3D Three.js Animated Login & Registration (`LoginPage`) | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| **2. Career Profile** | Academic CGPA, interactive Technical Skills & Interests tag builders (`CareerProfilePage`) | `GET /api/profile`, `PUT /api/profile`, `POST /api/profile/skills/add` |
| **3. Aptitude Assessment** | Quantitative, Logical & Verbal timed quiz with sub-topic breakdown (`AssessmentsPage`) | `GET /api/assessments/questions`, `POST /api/assessments/submit` |
| **4. Skill Assessment** | DSA, SQL, ML, React & Web APIs technical proficiency quiz (`AssessmentsPage`) | `POST /api/assessments/submit`, `GET /api/assessments/history` |
| **5. Interest Assessment** | Domain & RIASEC career personality profiling (`AssessmentsPage`) | `POST /api/assessments/submit`, `GET /api/assessments/history` |
| **6. AI Recommendations** | Scikit-learn TF-IDF + multi-factor weighted scoring (Skill 42%, Interest 26%, Aptitude 20%, Academic 12%) (`RecommendationsPage`) | `GET /api/recommendations`, `POST /api/ml/recommend` |
| **7. Skill Gap Analysis** | Technical readiness meter + green matched skills vs interactive red missing chips (`SkillGapPage`) | `GET /api/skill-gap`, `POST /api/profile/skills/add` |
| **8. Course Recommendations** | Filterable `All / Course / Certification / Project / Practice` catalog highlighting gap-closers (`CoursesPage`) | `GET /api/courses` |
| **9. Career Roadmap** | 5-step structured milestone plans across all 10 careers (`RoadmapPage`) | `GET /api/roadmap` |
| **10. Progress Tracking** | Live milestone checkbox persistence to MySQL + Dashboard readiness checklist (`RoadmapPage`, `DashboardPage`) | `POST /api/roadmap/toggle`, `GET /api/recommendations/dashboard` |
| **11. Admin Panel** | Platform KPI cards, searchable Registered Students table, Add/Delete Learning Resources (`AdminPanelPage`) | `GET /api/admin/overview`, `GET /api/admin/students`, `POST /api/admin/resources` |

---

## Prerequisites

- **MySQL 8.0+**
- **Python 3.10+** (`pip`)
- **Node.js 18+** (`npm`)

---

## Step-by-Step Setup & Run Commands

### 1. Import MySQL Database (`schema.sql` & `seed.sql`)

Run in your terminal (replace `root` with your MySQL username if different):

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

> **Windows PowerShell note:** PowerShell does not support `<` redirection for `mysql`. Use `cmd /c` or `Get-Content`:
> ```powershell
> Get-Content database\schema.sql | mysql -u root -p
> Get-Content database\seed.sql | mysql -u root -p
> ```

---

### 2. Run the Python Flask ML Service (Port `5001`)

```bash
cd ml-service
python -m venv venv
```

Activate the virtual environment:
- **Windows (PowerShell):** `.\venv\Scripts\Activate.ps1` (or `.\venv\Scripts\activate.bat` in CMD)
- **macOS / Linux:** `source venv/bin/activate`

Install dependencies and start Flask on port `5001`:

```bash
pip install -r requirements.txt
python app.py
```

Verify health endpoint: `http://localhost:5001/health`

---

### 3. Run the Node.js Express Backend API (Port `5000`)

Open a second terminal:

```bash
cd backend-node
cp .env.example .env
```

Edit `backend-node/.env` with your local MySQL password (`DB_PASSWORD=...`), then install packages and start the server on port `5000`:

```bash
npm install
npm start
```

Verify health endpoint: `http://localhost:5000/api/health`

---

### 4. Run the React Vite Frontend (Port `5173`)

Open a third terminal:

```bash
cd frontend
npm install
npm run dev
```

Open in your browser: **`http://localhost:5173`**

---

## Demo Accounts & Offline Demo Mode

You can sign in immediately using the **Student Portal** and **Admin Portal** quick buttons on the 3D Login screen, or enter credentials manually:

| Portal | Email | Password |
| :--- | :--- | :--- |
| **Student Portal (Pratik Mangesh Rokade)** | `pratik.rokade@college.edu` | `student123` |
| **Student (Harshdip Gajanan Mankar)** | `harshdip.mankar@college.edu` | `student123` |
| **Student (Khushal Paresh Kotti)** | `khushal.kotti@college.edu` | `student123` |
| **Admin Portal (TPO Coordinator)** | `admin@college.edu` | `admin123` |

> **Automatic Demo Mode Fallback:** If the Node.js/MySQL backend is offline when you click Sign In or either Quick Demo button, the frontend automatically activates **Demo Mode** (persisted in `localStorage`) with a local hybrid scoring engine so every single module can still be demonstrated seamlessly.

---

## Production Build Verification

```bash
# Verify Python ML service compilation
python -m py_compile ml-service/app.py ml-service/recommender.py

# Verify Node.js backend syntax & route mounting
cd backend-node && node -e "const app = require('./server'); console.log('Express routes loaded OK');"

# Build optimized React production bundle
cd frontend && npm run build
```
