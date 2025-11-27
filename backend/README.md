# README for Backend Setup

## Backend Setup and Installation

This backend uses FastAPI with Hugging Face models for CMMC assistant functionality.

### Prerequisites
- Python 3.8+
- pip or conda
- CUDA (optional, for GPU acceleration)

### Installation

1. Create a virtual environment:
```bash
# Using venv
python -m venv venv

# Or using conda
conda create -n cmmc-backend python=3.10
```

2. Activate the virtual environment:
```bash
# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

### Running the Backend

Start the development server:
```bash
python main.py
```

Or use uvicorn directly:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`

### API Endpoints

- `GET /` - Health check
- `POST /chat` - Send message to CMMC assistant
- `POST /upload-document` - Upload CMMC documents
- `GET /document-count` - Get count of uploaded documents
- `DELETE /clear-documents` - Clear all documents

### Project Structure

```
backend/
├── main.py                    # FastAPI application
├── config.py                  # Configuration settings
├── requirements.txt           # Python dependencies
├── models/
│   ├── cmmc_assistant.py      # CMMC AI assistant logic
│   └── document_processor.py  # Document upload and processing
└── utils/
    └── document_generator.py  # CMMC document generation
```

### Environment Variables

You can set the following environment variables in a `.env` file:

```
HF_MODEL_NAME=meta-llama/Llama-2-7b-chat-hf
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
CHUNK_SIZE=512
DEVICE=cuda
```

### Notes

- The backend uses GPT-2 for text generation by default (lightweight)
- Replace with Llama or other models if you have sufficient resources
- Embeddings are generated using sentence-transformers
- Documents are stored in `backend/documents/` directory
- Semantic search is performed on uploaded documents

### Troubleshooting

If you encounter CUDA/GPU issues, the backend will automatically fall back to CPU.

For Hugging Face model downloads, ensure you have internet connection and adequate disk space (~5-10GB for models).
