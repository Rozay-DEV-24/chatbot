from typing import List, Dict, Optional
from sentence_transformers import SentenceTransformer, util
from transformers import pipeline
from config import settings
import torch


class CMCCAssistant:
    """CMMC AI Assistant using Hugging Face models"""
    
    # CMMC knowledge base
    CMMC_KNOWLEDGE = {
        "levels": {
            "level_1": {
                "name": "Foundational",
                "description": "Basic cyber hygiene practices",
                "practices": [
                    "Access control",
                    "Asset management",
                    "Awareness and training",
                    "Configuration management",
                    "Data protection",
                    "Incident response",
                    "Information protection processes and procedures",
                    "Personnel security",
                    "Recovery planning",
                    "Security assessment",
                    "System and communications protection",
                    "System and information integrity"
                ]
            },
            "level_2": {
                "name": "Advanced",
                "description": "Intermediate cyber security practices",
                "practices": [
                    "Access control enhancements",
                    "Advanced configuration management",
                    "Advanced asset management",
                    "Enhanced incident response",
                    "Advanced audit and accountability",
                    "Supply chain risk management",
                    "Advanced system monitoring"
                ]
            },
            "level_3": {
                "name": "Expert",
                "description": "Advanced and proactive cyber practices",
                "practices": [
                    "Advanced threat detection",
                    "Incident response optimization",
                    "Advanced access controls",
                    "Zero trust architecture",
                    "Advanced supply chain management",
                    "Continuous monitoring and analytics"
                ]
            }
        },
        "requirements": {
            "documentation": "Maintain comprehensive documentation of all policies and procedures",
            "training": "Provide annual cybersecurity awareness training",
            "access_control": "Implement least privilege access principles",
            "incident_response": "Establish incident response procedures",
            "vulnerability_management": "Regular vulnerability scanning and patching",
            "risk_assessment": "Conduct annual risk assessments",
            "backup_recovery": "Implement backup and recovery procedures",
            "supplier_management": "Assess and manage supplier risks"
        }
    }
    
    def __init__(self, document_processor):
        self.document_processor = document_processor
        self.device = settings.DEVICE
        
        # Initialize embedding model for semantic search
        self.embedding_model = SentenceTransformer(
            settings.EMBEDDING_MODEL,
            device=self.device
        )
        
        # Initialize text generation pipeline
        self.text_generator = pipeline(
            "text-generation",
            model="gpt2",  # Using GPT-2 as it's lightweight; replace with Llama if you have resources
            device=0 if self.device == "cuda" else -1
        )
        
        self.conversation_context = []
    
    def _search_documents(self, query: str, top_k: int = 3) -> List[Dict]:
        """Search uploaded documents for relevant content"""
        chunks = self.document_processor.get_all_chunks()
        
        if not chunks:
            return []
        
        try:
            # Encode query and chunks
            query_embedding = self.embedding_model.encode(query, convert_to_tensor=True)
            chunk_embeddings = self.embedding_model.encode(chunks, convert_to_tensor=True)
            
            # Calculate similarity
            cos_scores = util.pytorch_cos_sim(query_embedding, chunk_embeddings)[0]
            
            # Get top-k results
            top_results = torch.topk(cos_scores, k=min(top_k, len(chunks)))
            
            sources = []
            for score, idx in zip(top_results[0], top_results[1]):
                sources.append({
                    "content": chunks[int(idx)][:500],  # Limit to 500 chars
                    "metadata": {"source": "uploaded_documents"},
                    "relevance": float(score)
                })
            
            return sources
        except Exception as e:
            print(f"Error searching documents: {e}")
            return []
    
    def _get_cmmc_knowledge(self, query: str) -> tuple:
        """Get relevant CMMC knowledge based on query"""
        query_lower = query.lower()

        # Check for general level queries
        if any(word in query_lower for word in ["levels", "maturity levels", "tiers", "certification levels"]):
            # Return all levels summary
            return {
                "type": "levels_overview",
                "levels": self.CMMC_KNOWLEDGE["levels"]
            }, 0.9

        # Check for specific level queries
        for level_key, level_info in self.CMMC_KNOWLEDGE["levels"].items():
            if any(word in query_lower for word in [level_info["name"].lower(), level_key.replace("_", " "), f"level {level_key[-1]}"]):
                return level_info, 0.9

        # Check for requirement-related queries
        for req_key, req_desc in self.CMMC_KNOWLEDGE["requirements"].items():
            if any(word in query_lower for word in req_key.split("_")):
                return {
                    "requirement": req_key,
                    "description": req_desc
                }, 0.8

        return None, 0.0
    
    def _generate_response(self, context: str, user_message: str, cmmc_info: Optional[Dict] = None, doc_sources: Optional[List[Dict]] = None) -> str:
        """Generate response using template-based approach with context"""
        user_message_lower = user_message.lower()

        # Build response based on available information
        response_parts = []

        # Check if this is a general "what is CMMC" question
        is_general_what_is_query = any(word in user_message_lower for word in ['what is cmmc', 'what is the cmmc', 'explain cmmc'])

        # If general what-is query, provide overview first
        if is_general_what_is_query and not cmmc_info:
            response_parts.append("CMMC (Cybersecurity Maturity Model Certification) is a unified standard for implementing cybersecurity across the Defense Industrial Base (DIB).")
            response_parts.append("\n\nIt includes:")
            response_parts.append("\n• 3 maturity levels")
            response_parts.append("\n• Security domains covering various aspects")
            response_parts.append("\n• Required practices and processes")

        # If we have CMMC knowledge, use it
        if cmmc_info:
            if "type" in cmmc_info and cmmc_info["type"] == "levels_overview":
                # Overview of all levels
                response_parts.append("CMMC has three maturity levels:")
                for level_key in ["level_1", "level_2", "level_3"]:
                    level_info = cmmc_info["levels"][level_key]
                    level_num = level_key.split("_")[1]
                    response_parts.append(f"\n\n**Level {level_num} ({level_info['name']})**")
                    response_parts.append(f"\n{level_info['description']}")
                    response_parts.append(f"\nKey practices include: {', '.join(level_info['practices'][:3])}...")
            elif "name" in cmmc_info:  # Specific level information
                response_parts.append(f"CMMC {cmmc_info.get('name', '')} Level:")
                response_parts.append(f"\n\n{cmmc_info.get('description', '')}")
                if "practices" in cmmc_info:
                    response_parts.append("\n\nKey Practices:")
                    for practice in cmmc_info["practices"][:5]:
                        response_parts.append(f"\n• {practice}")
            elif "requirement" in cmmc_info:  # Requirement information
                response_parts.append(f"CMMC Requirement - {cmmc_info['requirement'].replace('_', ' ').title()}:")
                response_parts.append(f"\n\n{cmmc_info['description']}")

        # If we have document sources, add relevant information
        if doc_sources and len(doc_sources) > 0:
            if response_parts:
                response_parts.append("\n\nAdditionally, from your uploaded documents:")
            else:
                response_parts.append("Based on your uploaded documents:")
            for i, source in enumerate(doc_sources[:2], 1):
                content = source['content'][:300]
                response_parts.append(f"\n\n{i}. {content}...")

        # If we don't have specific info, provide general CMMC guidance
        if not response_parts:
            if any(word in user_message_lower for word in ['level', 'tier']):
                response_parts.append("CMMC has three maturity levels:")
                response_parts.append("\n\n• Level 1 (Foundational): Basic cyber hygiene practices")
                response_parts.append("\n• Level 2 (Advanced): Intermediate cyber security practices")
                response_parts.append("\n• Level 3 (Expert): Advanced and proactive cyber practices")
            elif any(word in user_message_lower for word in ['what', 'explain', 'tell me about']):
                response_parts.append("CMMC (Cybersecurity Maturity Model Certification) is a unified standard for implementing cybersecurity across the Defense Industrial Base (DIB).")
                response_parts.append("\n\nIt includes:")
                response_parts.append("\n• 3 maturity levels")
                response_parts.append("\n• Security domains covering various aspects")
                response_parts.append("\n• Required practices and processes")
                response_parts.append("\n\nWhat specific aspect would you like to know more about?")
            else:
                response_parts.append("I can help you with information about:")
                response_parts.append("\n• CMMC maturity levels (1-3)")
                response_parts.append("\n• Security requirements and practices")
                response_parts.append("\n• Compliance and assessment procedures")
                response_parts.append("\n• Document-specific guidance based on your uploads")
                response_parts.append("\n\nPlease ask a specific question about CMMC!")

        return "".join(response_parts)
    
    def generate_response(self, user_message: str, conversation_history: List = None) -> Dict:
        """Generate response with document search and CMMC knowledge"""
        
        if conversation_history is None:
            conversation_history = []
        
        # Search documents
        doc_sources = self._search_documents(user_message)
        
        # Get CMMC knowledge
        cmmc_info, cmmc_confidence = self._get_cmmc_knowledge(user_message)
        
        # Build context
        context_parts = []
        
        if cmmc_info:
            context_parts.append(f"CMMC Knowledge: {str(cmmc_info)}")
        
        if doc_sources:
            context_parts.append(f"Relevant Documents: {' '.join([s['content'][:200] for s in doc_sources])}")
        
        context = " ".join(context_parts) if context_parts else "General CMMC knowledge"

        # Generate response
        response_text = self._generate_response(context, user_message, cmmc_info, doc_sources)
        
        # Calculate overall confidence
        confidence = (cmmc_confidence + (sum(s["relevance"] for s in doc_sources) / len(doc_sources) if doc_sources else 0)) / 2
        confidence = min(confidence, 1.0)
        
        return {
            "response": response_text,
            "sources": doc_sources,
            "confidence": float(confidence)
        }
    
    def clear_context(self):
        """Clear conversation context"""
        self.conversation_context = []
