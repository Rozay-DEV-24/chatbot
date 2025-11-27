import os
import json
import shutil
from typing import List, Dict
from pathlib import Path
from fastapi import UploadFile
from pypdf import PdfReader
from docx import Document
from config import settings


class DocumentProcessor:
    """Handle document upload, parsing, and chunking"""
    
    def __init__(self, documents_dir: str):
        self.documents_dir = documents_dir
        self.metadata_file = os.path.join(documents_dir, "metadata.json")
        self.chunks_file = os.path.join(documents_dir, "chunks.json")
        os.makedirs(documents_dir, exist_ok=True)
        self._load_metadata()
    
    def _load_metadata(self):
        """Load document metadata from file"""
        if os.path.exists(self.metadata_file):
            with open(self.metadata_file, 'r') as f:
                self.metadata = json.load(f)
        else:
            self.metadata = {}
    
    def _save_metadata(self):
        """Save document metadata to file"""
        with open(self.metadata_file, 'w') as f:
            json.dump(self.metadata, f, indent=2)
    
    def _extract_text_from_txt(self, file_path: str) -> str:
        """Extract text from .txt file"""
        with open(file_path, 'r', encoding='utf-8') as f:
            return f.read()
    
    def _extract_text_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF file"""
        text = ""
        try:
            with open(file_path, 'rb') as f:
                pdf_reader = PdfReader(f)
                for page_num in range(len(pdf_reader.pages)):
                    page = pdf_reader.pages[page_num]
                    text += page.extract_text() + "\n"
        except Exception as e:
            print(f"Error extracting PDF: {e}")
        return text
    
    def _extract_text_from_docx(self, file_path: str) -> str:
        """Extract text from DOCX file"""
        text = ""
        try:
            doc = Document(file_path)
            for para in doc.paragraphs:
                text += para.text + "\n"
            for table in doc.tables:
                for row in table.rows:
                    for cell in row.cells:
                        text += cell.text + "\n"
        except Exception as e:
            print(f"Error extracting DOCX: {e}")
        return text
    
    def _extract_text(self, file_path: str, file_ext: str) -> str:
        """Extract text based on file type"""
        if file_ext.lower() == '.txt':
            return self._extract_text_from_txt(file_path)
        elif file_ext.lower() == '.pdf':
            return self._extract_text_from_pdf(file_path)
        elif file_ext.lower() == '.docx':
            return self._extract_text_from_docx(file_path)
        else:
            raise ValueError(f"Unsupported file type: {file_ext}")
    
    def _chunk_text(self, text: str, chunk_size: int = 512, overlap: int = 50) -> List[str]:
        """Split text into overlapping chunks"""
        chunks = []
        for i in range(0, len(text), chunk_size - overlap):
            chunk = text[i:i + chunk_size]
            if chunk.strip():
                chunks.append(chunk)
        return chunks
    
    async def process_uploaded_file(self, file: UploadFile) -> Dict:
        """Process uploaded file and store chunks"""
        file_name = file.filename
        file_path = os.path.join(self.documents_dir, file_name)
        
        # Save uploaded file
        content = await file.read()
        with open(file_path, 'wb') as f:
            f.write(content)
        
        # Extract text
        file_ext = os.path.splitext(file_name)[1].lower()
        text = self._extract_text(file_path, file_ext)
        
        # Create chunks
        chunks = self._chunk_text(text, settings.CHUNK_SIZE, settings.CHUNK_OVERLAP)
        
        # Store metadata
        self.metadata[file_name] = {
            "chunks": len(chunks),
            "size": len(text),
            "file_path": file_path
        }
        self._save_metadata()
        
        # Save chunks
        chunks_data = self._load_chunks()
        chunks_data[file_name] = chunks
        self._save_chunks(chunks_data)
        
        return {
            "filename": file_name,
            "chunks": len(chunks)
        }
    
    def _load_chunks(self) -> Dict:
        """Load all chunks from file"""
        if os.path.exists(self.chunks_file):
            with open(self.chunks_file, 'r', encoding='utf-8') as f:
                return json.load(f)
        return {}
    
    def _save_chunks(self, chunks_data: Dict):
        """Save chunks to file"""
        with open(self.chunks_file, 'w', encoding='utf-8') as f:
            json.dump(chunks_data, f, indent=2)
    
    def get_all_chunks(self) -> List[str]:
        """Get all text chunks from all documents"""
        chunks_data = self._load_chunks()
        all_chunks = []
        for file_chunks in chunks_data.values():
            all_chunks.extend(file_chunks)
        return all_chunks
    
    def get_document_count(self) -> int:
        """Get count of uploaded documents"""
        return len(self.metadata)

    def get_documents_list(self) -> List[Dict]:
        """Get list of uploaded documents with metadata"""
        documents = []
        for filename, metadata in self.metadata.items():
            documents.append({
                "filename": filename,
                "chunks": metadata.get("chunks", 0),
                "size": metadata.get("size", 0)
            })
        return documents

    def clear_documents(self):
        """Clear all documents and chunks"""
        if os.path.exists(self.documents_dir):
            shutil.rmtree(self.documents_dir)
        os.makedirs(self.documents_dir, exist_ok=True)
        self.metadata = {}
