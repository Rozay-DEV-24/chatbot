import os
from pathlib import Path
from typing import List
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Base directory
BASE_DIR = Path(__file__).resolve().parent

# Documents storage
DOCUMENTS_DIR = os.path.join(BASE_DIR, os.getenv("DOCUMENTS_DIR", "documents"))
os.makedirs(DOCUMENTS_DIR, exist_ok=True)

# CORS settings
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:5173,http://127.0.0.1:3000,http://127.0.0.1:5173").split(",")

# Model settings
HF_MODEL_NAME = os.getenv("HF_MODEL_NAME", "gpt2")
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "sentence-transformers/all-MiniLM-L6-v2")

# Chunk settings
CHUNK_SIZE = int(os.getenv("CHUNK_SIZE", "512"))
CHUNK_OVERLAP = int(os.getenv("CHUNK_OVERLAP", "50"))

# Device settings
DEVICE = os.getenv("DEVICE", "cuda" if __import__("torch").cuda.is_available() else "cpu")

# API settings
API_HOST = os.getenv("API_HOST", "0.0.0.0")
API_PORT = int(os.getenv("API_PORT", "8000"))

# Hugging Face settings
HF_TOKEN = os.getenv("HF_TOKEN", None)

class Settings:
    DOCUMENTS_DIR = DOCUMENTS_DIR
    ALLOWED_ORIGINS = ALLOWED_ORIGINS
    HF_MODEL_NAME = HF_MODEL_NAME
    EMBEDDING_MODEL = EMBEDDING_MODEL
    CHUNK_SIZE = CHUNK_SIZE
    CHUNK_OVERLAP = CHUNK_OVERLAP
    DEVICE = DEVICE
    API_HOST = API_HOST
    API_PORT = API_PORT
    HF_TOKEN = HF_TOKEN

settings = Settings()
