# OwnerOS — Financial Intelligence Dashboard
**POC v0.1 · May 2026 · Sample Data Only**

A unified business + personal cash flow dashboard for small business owners in consulting and contingent staffing.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Chart.js, React Router |
| Backend | Python 3.11, FastAPI, Uvicorn |
| Containerization | Docker + Docker Compose |
| Reverse Proxy | Nginx (production) |

---

## Project Structure

```
owneros/
├── frontend/                  # React application
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar/
│   │   │   ├── Topbar/
│   │   │   ├── KPICards/
│   │   │   ├── BusinessPanel/
│   │   │   ├── PersonalPanel/
│   │   │   └── charts/
│   │   ├── pages/
│   │   ├── styles/
│   │   └── data/              # Sample data (POC)
│   ├── Dockerfile
│   └── package.json
├── backend/                   # FastAPI application
│   ├── app/
│   │   ├── main.py
│   │   ├── routers/
│   │   ├── models/
│   │   └── data/              # Sample JSON data
│   ├── requirements.txt
│   └── Dockerfile
├── docker-compose.yml
├── docker-compose.prod.yml    # AWS EC2 production variant
└── README.md
```

---

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- [Node.js 18+](https://nodejs.org/) (for local dev without Docker)
- [Python 3.11+](https://www.python.org/) (for local dev without Docker)
- [Visual Studio Code](https://code.visualstudio.com/) recommended

---

## Quick Start — Docker (Recommended)

### 1. Clone / open the project in VS Code
```bash
code owneros/
```

### 2. Start all services
```bash
docker-compose up --build
```

### 3. Access the app
| Service | URL |
|---|---|
| Frontend (React) | http://localhost:8200 |
| Backend (FastAPI) | http://localhost:8100 |
| API Docs (Swagger) | http://localhost:8100/docs |
| API Docs (Redoc) | http://localhost:8100/redoc |

### 4. Stop services
```bash
docker-compose down
```

### 5. Rebuild after code changes
```bash
docker-compose up --build --force-recreate
```

---

## Local Development (Without Docker)

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8100
```

### Frontend
```bash
cd frontend
npm install
npm start                        # Runs on http://localhost:3000
```

---

## AWS EC2 Deployment (Later Phase)

### 1. On your EC2 instance (Ubuntu 22.04 recommended)
```bash
sudo apt update && sudo apt install -y docker.io docker-compose git
sudo usermod -aG docker $USER
```

### 2. Copy project to EC2
```bash
scp -r ./owneros ec2-user@<EC2_IP>:~/owneros
```

### 3. Run production compose
```bash
cd owneros
docker-compose -f docker-compose.prod.yml up -d --build
```

### EC2 Security Group — Required Inbound Rules
| Port | Protocol | Purpose |
|---|---|---|
| 22 | TCP | SSH access |
| 80 | TCP | HTTP (Nginx) |
| 443 | TCP | HTTPS (after SSL setup) |
| 3000 | TCP | React (dev only, close in prod) |
| 8000 | TCP | FastAPI (dev only, close in prod) |

> **Production note**: In `docker-compose.prod.yml`, traffic routes through Nginx on port 80. Ports 3000 and 8000 are internal only.

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/kpis` | KPI summary cards |
| GET | `/api/receivables` | Receivables forecast list |
| GET | `/api/payables` | Payables + payroll obligations |
| GET | `/api/pl-summary` | Pay period P&L |
| GET | `/api/personal` | Personal financials |
| GET | `/api/bridge-analysis` | Bridge capacity calculation |

All endpoints accept `?period=pay_period\|month\|quarter` query parameter.

---

## VS Code Recommended Extensions

Install via VS Code Extensions panel:
- `ms-python.python` — Python / FastAPI
- `ms-azuretools.vscode-docker` — Docker management
- `dbaeumer.vscode-eslint` — JavaScript linting
- `esbenp.prettier-vscode` — Code formatting
- `bradlc.vscode-tailwindcss` — (future use)

---

## POC Scope Reminder

- ✅ Sample/synthetic data only — no live API integrations
- ✅ Desktop dashboard layout
- ❌ No QBO / Paychex / bank feed connections (Phase 2)
- ❌ No authentication (Phase 2)
- ❌ No mobile responsive design (Phase 2)

---

*OwnerOS POC v0.1 · Internal Use Only*
