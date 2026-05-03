from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database import engine, Base, get_db
import models
from etl import fetch_and_store

import chromadb
from chromadb.config import Settings
import os

# Create Database Tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="FRIDAY Assistant API")

# Allow CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize ChromaDB client with retry
CHROMA_HOST = os.getenv("CHROMA_HOST", "localhost")
CHROMA_PORT = os.getenv("CHROMA_PORT", "8001")

import time

collection = None
for i in range(5):
    try:
        chroma_client = chromadb.HttpClient(host=CHROMA_HOST, port=CHROMA_PORT)
        collection = chroma_client.get_or_create_collection(name="friday_knowledge")
        print("Connected to ChromaDB successfully.")
        break
    except Exception as e:
        print(f"ChromaDB connection attempt {i+1} failed: {e}")
        time.sleep(5)

if not collection:
    print("Warning: Could not connect to ChromaDB after 5 attempts.")

class QueryRequest(BaseModel):
    query: str
    mode: str  # 'raw' or 'ai'

class CommitRequest(BaseModel):
    query: str
    ai_output: str
    action: str # 'approve' or 'reject'

@app.on_event("startup")
def startup_event():
    # Initial data ingestion
    from database import SessionLocal
    db = SessionLocal()
    fetch_and_store(db)
    db.close()

@app.post("/query")
def query_data(req: QueryRequest, db: Session = Depends(get_db)):
    # Simple keyword search (split by space)
    keywords = req.query.split()
    query_obj = db.query(models.Source)
    
    if keywords:
        filters = []
        for kw in keywords:
            filters.append(models.Source.title.ilike(f"%{kw}%"))
            filters.append(models.Source.body.ilike(f"%{kw}%"))
        from sqlalchemy import or_
        query_obj = query_obj.filter(or_(*filters))
    
    if req.mode == "raw":
        sources = query_obj.limit(5).all()
        
        # Fallback to general data if no match found
        if not sources:
            sources = db.query(models.Source).limit(5).all()
            
        return {
            "status": "success",
            "mode": "raw",
            "data": [{"title": s.title, "body": s.body, "url": s.source_url} for s in sources]
        }
    elif req.mode == "ai":
        # Fetch matching data for context using the same query object
        sources = query_obj.limit(3).all()
        
        if not sources:
            sources = db.query(models.Source).limit(2).all()
            
        context = "\n".join([f"Source: {s.title}\nContent: {s.body}" for s in sources])
        
        # Improved Mock AI response
        ai_analysis = f"Analysis for query: '{req.query}'\n\nBased on the retrieved policy documents, here is the synthesis:\n"
        if sources:
            ai_analysis += f"The data indicates a focus on {sources[0].title}. "
            if "India" in context:
                ai_analysis += "Specifically, Indian policy frameworks highlight long-term sustainability. "
            if "EU" in context or "European" in context:
                ai_analysis += "European directives emphasize cross-border regulatory alignment. "
        else:
            ai_analysis += "No specific policy alignment found for this directive. Suggest broadening the search parameters."
        
        return {
            "status": "success",
            "mode": "ai",
            "ai_analysis": ai_analysis,
            "sources_used": [{"title": s.title, "url": s.source_url} for s in sources]
        }
    else:
        raise HTTPException(status_code=400, detail="Invalid mode")

import uuid

@app.post("/commit")
def commit_analysis(req: CommitRequest, db: Session = Depends(get_db)):
    approved = True if req.action.lower() == "approve" else False
    
    # Store log in postgres
    new_log = models.Log(
        question=req.query,
        ai_output=req.ai_output,
        approved=approved
    )
    db.add(new_log)
    db.commit()
    db.refresh(new_log)
    
    # If approved, store in Chroma
    if approved and collection:
        doc_id = str(uuid.uuid4())
        try:
            collection.add(
                documents=[req.ai_output],
                metadatas=[{"question": req.query, "log_id": new_log.id}],
                ids=[doc_id]
            )
            return {"status": "success", "action": "approved", "message": "Analysis logged and embedded into ChromaDB."}
        except Exception as e:
            return {"status": "partial_success", "action": "approved", "message": f"Logged to DB, but failed to embed in Chroma: {e}"}
            
    return {"status": "success", "action": req.action, "message": "Analysis logged."}
