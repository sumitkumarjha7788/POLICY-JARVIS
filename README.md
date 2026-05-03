# FRIDAY Assistant (Adaptive Policy Intelligence Console)

## 📖 Overview
FRIDAY is an adaptive intelligence assistant inspired by Marvel’s strategist AI, but designed for **policy‑aligned behavioral dynamics**.  
It analyzes **technology adoption, policy changes, and international events** to forecast **behavioral and socio‑technical outcomes**.  

Unlike defense‑oriented systems, FRIDAY is anchored to **authoritative sources** (Govts, UN, WTO, EU, etc.), with a **toggle console** ensuring:
- **Raw Mode** → Govt data only.  
- **AI Mode** → Independent analysis via LLM.  
- **Manual Validation** → User approves/rejects AI output.  
- **Knowledge Storage** → PostgreSQL + Chroma + audit logs.

---

## 🏗️ Architecture

```text
[User Question]
       ↓
[Govt Source Fetcher] → [Raw Data Panel]
       ↓
   [Console Toggle]
   ┌───────────────┐
   │ Mode A: Raw   │
   │ Mode B: AI    │
   └───────────────┘
       ↓
[AI Analysis Panel] → [Manual Validation]
       ↓
[Knowledge Storage: PostgreSQL + Chroma + Audit Logs]
```

---

## ⚙️ Tech Stack

- **LLM Layer**:  
  - Mistral‑7B / LLaMA‑2‑7B (quantized GGUF/INT4).  
  - Runs locally on RTX 5070 (8 GB VRAM).  
  - Inference via `llama.cpp` or `Ollama`.

- **Data Storage**:  
  - PostgreSQL → structured Govt data + logs.  
  - Chroma → vector embeddings for semantic search.  

- **ETL Layer**:  
  - Python + Pandas/Polars for ingestion and cleaning.  
  - Modular fetchers for global Govt/Org APIs.  

- **Backend**:  
  - FastAPI with endpoints `/query` and `/commit`.  
  - Integrates PostgreSQL + Chroma.  

- **Frontend**:  
  - Next.js/React console deployed on Vercel.  
  - Panels for Raw Data, AI Analysis, Commit.  

- **Deployment**:  
  - Dockerized backend + PostgreSQL + Chroma.  
  - Frontend hosted on Vercel.  

---

## 🗄️ PostgreSQL Schema

```sql
CREATE TABLE sources (
    id SERIAL PRIMARY KEY,
    title TEXT,
    body TEXT,
    source_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE embeddings (
    id SERIAL PRIMARY KEY,
    source_id INT REFERENCES sources(id),
    vector FLOAT8[],
    country TEXT,
    org TEXT,
    domain TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE logs (
    id SERIAL PRIMARY KEY,
    question TEXT,
    ai_output TEXT,
    approved BOOLEAN,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🔍 ETL Ingestion (Top 5 Sources)

### Integrated APIs
1. **India (API Setu / OGD)** → `https://api.data.gov.in/resource/{id}?api-key=...`  
2. **US (data.gov)** → `https://api.gsa.gov/technology/datagov/v3/action/package_search?...`  
3. **EU (data.europa.eu)** → `https://data.europa.eu/api/hub/search?...`  
4. **UN (UNdata SDMX)** → `http://data.un.org/ws/rest/...`  
5. **WTO (Timeseries API)** → `https://apiportal.wto.org/timeseries/v1/data?...`

### Modular Fetcher Example
```python
def fetch_india():
    url = "https://api.data.gov.in/resource/9d3f0b9b-EXAMPLE?api-key=YOUR_KEY"
    res = requests.get(url).json()
    for item in res.get("records", []):
        store_source(item.get("title","India Data"), str(item), url,
                     country="India", org="Govt of India", domain="Economics")
```

---

## 🌐 Backend (FastAPI)

Endpoints:
- **`/query`** →  
  - Mode `"raw"` → fetch Govt data.  
  - Mode `"ai"` → semantic search + LLM analysis.  

- **`/commit`** →  
  - Approve → store in logs + embed in Chroma.  
  - Reject → log only.  

---

## 💻 Frontend (Next.js on Vercel)

Panels:
- **TogglePanel** → Raw vs AI.  
- **DataPanel** → Govt data.  
- **AIAnalysis** → AI output + context.  
- **CommitPanel** → Approve/Reject AI output.  

Environment variable:
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
```

---

## 🐳 Deployment

### Dockerfile (Backend)
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### docker-compose.yml
```yaml
version: "3.9"

services:
  backend:
    build: ./app
    ports: ["8000:8000"]
    environment:
      POSTGRES_DB: friday_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
      POSTGRES_HOST: postgres
      CHROMA_HOST: chroma
      CHROMA_PORT: 8001
    depends_on: [postgres, chroma]

  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: friday_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    ports: ["5432:5432"]
    volumes: [pgdata:/var/lib/postgresql/data]

  chroma:
    image: chromadb/chroma:latest
    ports: ["8001:8001"]
    volumes: [chromadata:/chroma/data]

volumes:
  pgdata:
  chromadata:
```

---

## 🚀 API Usage Examples (cURL / Postman)

You can easily test the endpoints once your stack is running via `docker-compose up`.

### 1. Query Endpoint (`/query`)

This endpoint lets you search for data in either `raw` (Government data direct) or `ai` (LLM-analyzed) mode.

**cURL Request (AI Mode):**
```bash
curl -X POST "http://localhost:8000/query" \
     -H "Content-Type: application/json" \
     -d '{
           "query": "What are the latest renewable energy policies in India?",
           "mode": "ai"
         }'
```

**Response Example:**
```json
{
  "status": "success",
  "mode": "ai",
  "ai_analysis": "Based on the recent MNRE guidelines, India has introduced...",
  "sources_used": [
    {
      "title": "National Green Hydrogen Mission",
      "url": "https://api.data.gov.in/resource/..."
    }
  ]
}
```

### 2. Commit Endpoint (`/commit`)

Used in the manual validation step to approve or reject the AI's output. Approved data gets embedded into ChromaDB and permanently stored in PostgreSQL logs.

**cURL Request (Approve):**
```bash
curl -X POST "http://localhost:8000/commit" \
     -H "Content-Type: application/json" \
     -d '{
           "query": "What are the latest renewable energy policies in India?",
           "ai_output": "Based on the recent MNRE guidelines, India has introduced...",
           "action": "approve"
         }'
```

**Response Example:**
```json
{
  "status": "success",
  "action": "approved",
  "message": "Analysis successfully logged and embedded into ChromaDB."
}
```

---

## 📈 Expansion Path
- Add **GPU inference container** (llama.cpp/Ollama).  
- Add **scheduler** (cron/Prefect/Airflow) for ETL refresh.  
- Add **NGINX reverse proxy** for secure cloud deployment.  
- Scale DBs → managed services (RDS, Pinecone, Weaviate).  
- Build **audit dashboards** for compliance and reproducibility.  

---

## ✅ Summary
This README consolidates:
- Conceptual design (FRIDAY console).  
- Backend + frontend scaffolds.  
- PostgreSQL + Chroma integration.  
- Docker deployment.  
- Modular ETL ingestion with **actual global sources**.  
- **API testing examples** for immediate developer onboarding.

You now have a **production‑ready blueprint** for building FRIDAY as a scalable, policy‑aligned intelligence assistant.
