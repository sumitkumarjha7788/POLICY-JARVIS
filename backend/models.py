from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey, ARRAY, Float
from sqlalchemy.sql import func
from database import Base

class Source(Base):
    __tablename__ = "sources"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(Text, nullable=False)
    body = Column(Text, nullable=False)
    source_url = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class EmbeddingMeta(Base):
    """
    Metadata relating to embeddings stored in ChromaDB
    We use Float arrays for vector if storing in Postgres (pgvector)
    but since we use ChromaDB, we might just store metadata here.
    """
    __tablename__ = "embeddings"

    id = Column(Integer, primary_key=True, index=True)
    source_id = Column(Integer, ForeignKey("sources.id"), nullable=True)
    # Storing vector in postgres if pgvector is installed, or omit if relying entirely on chroma.
    # For now, we omit the raw vector from Postgres and rely on ChromaDB for embeddings search.
    country = Column(String(100), nullable=True)
    org = Column(String(100), nullable=True)
    domain = Column(String(100), nullable=True)
    chroma_id = Column(String(100), nullable=True, unique=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Log(Base):
    __tablename__ = "logs"

    id = Column(Integer, primary_key=True, index=True)
    question = Column(Text, nullable=False)
    ai_output = Column(Text, nullable=True)
    approved = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
