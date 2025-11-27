from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import json
from typing import List, Optional
from models.document_processor import DocumentProcessor
from models.cmmc_assistant import CMCCAssistant
from config import settings

# Initialize FastAPI app
app = FastAPI(title="CMMC Assistant Backend", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize models
doc_processor = DocumentProcessor(settings.DOCUMENTS_DIR)
cmmc_assistant = CMCCAssistant(doc_processor)


# Pydantic models
class Message(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    conversation_history: Optional[List[Message]] = None


class ChatResponse(BaseModel):
    response: str
    sources: list
    confidence: float


class HealthResponse(BaseModel):
    status: str


@app.get("/", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Process user message and return CMMC-related response
    """
    try:
        history = []
        if request.conversation_history:
            history = [
                {"role": msg.role, "content": msg.content}
                for msg in request.conversation_history
            ]
        
        response = cmmc_assistant.generate_response(
            user_message=request.message,
            conversation_history=history
        )
        
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/upload-document")
async def upload_document(file: UploadFile = File(...)):
    """
    Upload and process a document
    """
    try:
        if not file.filename:
            raise HTTPException(status_code=400, detail="No filename provided")
        
        # Validate file type
        allowed_extensions = ['.txt', '.pdf', '.docx']
        file_ext = os.path.splitext(file.filename)[1].lower()
        
        if file_ext not in allowed_extensions:
            raise HTTPException(
                status_code=400,
                detail=f"File type not allowed. Allowed types: {', '.join(allowed_extensions)}"
            )
        
        # Process document
        result = await doc_processor.process_uploaded_file(file)
        
        return {
            "message": "Document processed successfully",
            "filename": result["filename"],
            "chunks": result["chunks"]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/document-count")
async def get_document_count():
    """
    Get count of uploaded documents
    """
    try:
        count = doc_processor.get_document_count()
        return {"count": count}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/documents")
async def get_documents():
    """
    Get list of all uploaded documents with metadata
    """
    try:
        documents = doc_processor.get_documents_list()
        return {"documents": documents}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/clear-documents")
async def clear_documents():
    """
    Clear all uploaded documents
    """
    try:
        doc_processor.clear_documents()
        cmmc_assistant.clear_context()
        return {"message": "All documents cleared successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
