# CADRE — AI-Driven Human Resource Intelligence System

> A full-stack AI-powered defense workforce management platform featuring predictive analytics, skill gap analysis, workforce optimization, and real-time Combat Power Readiness monitoring.

---

## 🏗 Architecture

```
┌──────────────────────────────────────────────────────────┐
│                FRONTEND (React + Vite)                    │
│   Login │ Dashboard │ Personnel │ AI Insights │ Reports   │
│                    Port: 5173 (dev) / 3000 (prod)        │
└──────────────────────────┬───────────────────────────────┘
                           │ REST API + WebSocket
┌──────────────────────────┴───────────────────────────────┐
│               BACKEND (Node.js + Express)                 │
│   Auth (JWT+MFA) │ Personnel CRUD │ Reports │ AI Proxy    │
│                         Port: 5000                        │
└──────────────────────────┬───────────────────────────────┘
                           │ Internal HTTP
┌──────────────────────────┴───────────────────────────────┐
│            AI MICROSERVICE (Python + FastAPI)              │
│   Attrition │ Skill Gap │ Readiness │ IGARL Optimization  │
│                         Port: 8000                        │
└──────────────────────────┬───────────────────────────────┘
                           │
┌──────────────────────────┴───────────────────────────────┐
│                   DATABASE (SQLite)                        │
│   Personnel │ Skills │ Training │ Medical │ Performance    │
│                    1000+ records                          │
└──────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- **Node.js** 18+
- **Python** 3.10+
- **npm** 9+

### 1. Clone & Setup

```bash
cd cadre
```

### 2. Start Backend

```bash
cd backend
npm install
node server.js
# ✅ Running on http://localhost:5000
```

### 3. Start AI Service

```bash
cd ai-service
pip install -r requirements.txt
python main.py
# ✅ Running on http://localhost:8000
```

### 4. Start Frontend

```bash
cd frontend
npm install
npm run dev
# ✅ Running on http://localhost:5173
```

### 5. Open in Browser

Navigate to **http://localhost:5173** and login with demo credentials.

---

## 🐳 Docker Deployment

```bash
cd cadre
docker-compose up --build
```

| Service    | URL                        |
|------------|----------------------------|
| Frontend   | http://localhost:3000       |
| Backend    | http://localhost:5000       |
| AI Service | http://localhost:8000       |

---

## 🔐 Default Credentials

| Username      | Password   | Role       | Access Level                    |
|---------------|------------|------------|---------------------------------|
| `admin`       | `admin123` | Admin      | Full system access              |
| `commander`   | `cmd123`   | Commander  | Dashboard, readiness, reports   |
| `hr_officer`  | `hr123`    | HR         | Personnel, attrition, skills    |
| `medical`     | `med123`   | Medical    | Medical data, wellness reports  |

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint              | Description          |
|--------|-----------------------|----------------------|
| POST   | `/api/auth/login`     | JWT login            |
| POST   | `/api/auth/register`  | Register user        |

### Personnel
| Method | Endpoint              | Description          |
|--------|-----------------------|----------------------|
| GET    | `/api/personnel`      | List (paginated)     |
| GET    | `/api/personnel/:id`  | Detail view          |
| POST   | `/api/personnel`      | Create               |
| PUT    | `/api/personnel/:id`  | Update               |

### Dashboard
| Method | Endpoint                  | Description          |
|--------|---------------------------|----------------------|
| GET    | `/api/dashboard/stats`    | KPI statistics       |
| GET    | `/api/dashboard/readiness`| Unit readiness       |

### AI Analytics
| Method | Endpoint                      | Description              |
|--------|-------------------------------|--------------------------|
| POST   | `/api/ai/predict/attrition`   | Attrition prediction     |
| GET    | `/api/ai/predict/skills`      | Skill gap analysis       |
| GET    | `/api/ai/readiness`           | Combat readiness index   |
| POST   | `/api/ai/optimize`            | GA optimization          |

### Reports
| Method | Endpoint              | Description          |
|--------|-----------------------|----------------------|
| GET    | `/api/reports/attrition` | Attrition report   |
| GET    | `/api/reports/skills`    | Skills report      |

---

## 🧠 AI Models

### 1. Attrition Prediction
- **Algorithm**: Gradient Boosting (XGBoost-style) with SMOTE
- **ROC-AUC**: 0.914
- **Features**: 14 (service years, rank, postings, hardship, performance, wellness, etc.)
- **Explainability**: SHAP feature importance

### 2. Skill Gap Detection
- **Algorithm**: K-Means Clustering + Classification
- **Output**: Skill mismatch scores per unit, certification analysis

### 3. Combat Power Readiness Index
- **Formula**: `CPI = A^0.3 × M^0.25 × H^0.25 × P^0.2`
- **Components**: Availability, Skill Match, Health, Performance

### 4. IGARL Optimization Engine
- **Algorithm**: Improved Genetic Algorithm with RL Meta-Controller
- **Mechanisms**: Queen Bee Mating Flight, Solution Space Diversity Awakening
- **Benchmark**: 94.2% of theoretical upper bound

---

## 🛠 Technology Stack

| Layer           | Technology                                          |
|-----------------|-----------------------------------------------------|
| Frontend        | React 18, Vite, Recharts, React Router              |
| Backend         | Node.js, Express, JWT, bcrypt, sql.js                |
| AI Service      | Python 3.11, FastAPI, pandas, numpy, scikit-learn    |
| Database        | SQLite (1000+ personnel records)                     |
| Real-time       | WebSocket (ws)                                       |
| Containerization| Docker, docker-compose                               |

---

## 📂 Project Structure

```
cadre/
├── frontend/              # React + Vite
│   ├── src/
│   │   ├── components/    # Layout, reusable components
│   │   ├── context/       # Auth context
│   │   ├── pages/         # Dashboard, Personnel, AI, Reports
│   │   ├── services/      # API client
│   │   └── index.css      # Design system
│   ├── Dockerfile
│   └── nginx.conf
├── backend/               # Node.js + Express
│   ├── routes/            # auth, personnel, dashboard, ai, reports
│   ├── middleware/        # JWT auth middleware
│   ├── db.js              # SQLite database module
│   ├── server.js          # Express + WebSocket server
│   └── Dockerfile
├── ai-service/            # Python + FastAPI
│   ├── main.py            # All AI models + API
│   ├── requirements.txt
│   └── Dockerfile
├── database/
│   ├── schema.sql         # Database schema
│   ├── seed.py            # Data generation script
│   └── cadre.db           # Pre-seeded SQLite database
├── docker-compose.yml
└── README.md
```

---

## 📊 Database

The database comes pre-seeded with **1000+ realistic personnel records** including:
- Indian Air Force rank structures (ACM → LAC)
- 5 branches: Flying, Technical, Administration, Logistics, Medical
- Skills, training records, medical data, and performance assessments
- 20+ operational units across India

---

## 📝 License

This project is developed for research and educational purposes based on the CADRE-IAF research paper on AI-driven human resource intelligence for defense workforce management.
