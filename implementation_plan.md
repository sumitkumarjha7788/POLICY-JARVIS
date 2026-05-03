# FRIDAY Assistant Implementation Plan

This document outlines the step-by-step technical implementation of the FRIDAY Adaptive Policy Intelligence Console based on the architecture defined in the README.

## User Review Required

> [!IMPORTANT]
> Please review the technology choices and directory structure below. The plan involves creating a Python/FastAPI backend, a Next.js frontend, and orchestrating them alongside PostgreSQL and ChromaDB using Docker Compose.

## Proposed Changes

### 1. Directory Structure & Docker Setup
We will set up a monorepo structure to house both the backend and frontend, and use Docker Compose to run everything together.

#### [NEW] [docker-compose.yml](file:///c:/Users/sumit/Downloads/Projects/FRIDAY/docker-compose.yml)
- Configures 4 services: `backend`, `frontend`, `postgres` (with initial DB setup), and `chromadb`.
- Mounts necessary volumes for persistent data.

---

### 2. Backend (FastAPI)

We will build the backend inside a `/backend` directory.

#### [NEW] [backend/requirements.txt](file:///c:/Users/sumit/Downloads/Projects/FRIDAY/backend/requirements.txt)
- `fastapi`, `uvicorn`, `sqlalchemy`, `psycopg2-binary`, `chromadb`, `requests`, `pydantic`.

#### [NEW] [backend/database.py](file:///c:/Users/sumit/Downloads/Projects/FRIDAY/backend/database.py)
- Configures the SQLAlchemy connection to the PostgreSQL database.

#### [NEW] [backend/models.py](file:///c:/Users/sumit/Downloads/Projects/FRIDAY/backend/models.py)
- Defines the SQLAlchemy ORM models for the `sources`, `embeddings` (metadata), and `logs` tables.

#### [NEW] [backend/etl.py](file:///c:/Users/sumit/Downloads/Projects/FRIDAY/backend/etl.py)
- Contains the ETL logic and dummy/live fetchers (e.g., `fetch_india`) to ingest raw government data.

#### [NEW] [backend/main.py](file:///c:/Users/sumit/Downloads/Projects/FRIDAY/backend/main.py)
- Initializes the FastAPI application.
- Implements the `/query` endpoint (Raw vs AI mode logic).
- Implements the `/commit` endpoint (Approval logic, Chroma embedding, Postgres logging).

#### [NEW] [backend/Dockerfile](file:///c:/Users/sumit/Downloads/Projects/FRIDAY/backend/Dockerfile)
- Docker image definition for the Python 3.11 environment running Uvicorn.

---

### 3. Frontend (Next.js)

We will generate a Next.js application in the `/frontend` directory using `create-next-app`.

#### [NEW] /frontend (Next.js App)
- **Framework**: Next.js with React and TailwindCSS (for modern, rich aesthetics).
- **Core Components**:
  - `TogglePanel`: Switch between "Raw Mode" and "AI Mode".
  - `DataPanel`: Displays raw fetched data.
  - `AIAnalysisPanel`: Shows the LLM-generated analysis.
  - `CommitPanel`: Approve or Reject buttons.
- **Dockerfile**: A frontend Dockerfile to build and serve the Next.js app in the Docker network.

## Verification Plan

### Automated/Manual Tests
- **Docker Build**: Run `docker-compose up --build -d` to ensure all 4 containers start successfully.
- **Backend API Test**: Use the provided `cURL` examples to test `/query` and `/commit` endpoints.
- **Frontend UI Test**: Open `http://localhost:3000` to verify the UI renders correctly, the toggle works, and it successfully communicates with `http://localhost:8000`.
