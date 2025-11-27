from typing import List
from docx import Document
from docx.shared import Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from datetime import datetime


class CMCCDocumentGenerator:
    """Generate CMMC compliance documents"""
    
    @staticmethod
    def generate_cmmc_level_document(level: int, organization: str = "Your Organization") -> bytes:
        """
        Generate a CMMC level document in DOCX format
        
        Args:
            level: CMMC level (1, 2, or 3)
            organization: Organization name
            
        Returns:
            Document bytes
        """
        doc = Document()
        
        # Title
        title = doc.add_heading(f"CMMC Level {level} Compliance Document", 0)
        title.alignment = WD_ALIGN_PARAGRAPH.CENTER
        
        # Metadata
        doc.add_paragraph(f"Organization: {organization}")
        doc.add_paragraph(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        doc.add_paragraph(f"CMMC Level: {level}")
        
        doc.add_paragraph()  # Spacing
        
        # Level description
        doc.add_heading(f"Level {level} Overview", 1)
        
        level_descriptions = {
            1: {
                "name": "Foundational",
                "description": "Foundation for a basic cyber hygiene program to protect Federal Contract Information (FCI)",
                "objective": "Protect Federal Contract Information on non-networked and networked information systems"
            },
            2: {
                "name": "Advanced",
                "description": "Intermediate cyber security practices that offer greater protection against targeted cyber attacks",
                "objective": "Protect Federal Contract Information against a broader range of cyber threats including persistent cyber actors"
            },
            3: {
                "name": "Expert",
                "description": "Advanced cyber security practices and government-level security capabilities",
                "objective": "Protect Federal Contract Information and defend against nation-state level cyber threats"
            }
        }
        
        if level in level_descriptions:
            desc = level_descriptions[level]
            doc.add_paragraph(f"Level Name: {desc['name']}", style='List Bullet')
            doc.add_paragraph(f"Description: {desc['description']}", style='List Bullet')
            doc.add_paragraph(f"Objective: {desc['objective']}", style='List Bullet')
        
        doc.add_paragraph()
        
        # Key practices
        doc.add_heading(f"Key Practices for Level {level}", 1)
        
        practices = {
            1: [
                "Access Control",
                "Asset Management",
                "Awareness and Training",
                "Configuration Management",
                "Data Protection",
                "Incident Response",
                "Information Protection Processes and Procedures",
                "Personnel Security",
                "Recovery Planning",
                "Security Assessment",
                "System and Communications Protection",
                "System and Information Integrity"
            ],
            2: [
                "Advanced Access Control",
                "Advanced Asset Management",
                "Advanced Configuration Management",
                "Advanced Incident Response",
                "Advanced Audit and Accountability",
                "Supply Chain Risk Management",
                "Advanced System Monitoring"
            ],
            3: [
                "Advanced Threat Detection",
                "Incident Response Optimization",
                "Zero Trust Architecture",
                "Advanced Supply Chain Management",
                "Continuous Monitoring and Analytics",
                "Nation-State Level Defenses"
            ]
        }
        
        for practice in practices.get(level, []):
            doc.add_paragraph(practice, style='List Bullet')
        
        doc.add_paragraph()
        
        # Requirements
        doc.add_heading("Implementation Requirements", 1)
        
        requirements = [
            ("Documentation", "Maintain comprehensive documentation of all cybersecurity policies and procedures"),
            ("Training", "Provide annual cybersecurity awareness training to all personnel"),
            ("Access Control", "Implement least privilege access principles and multi-factor authentication"),
            ("Incident Response", "Establish and test incident response procedures"),
            ("Vulnerability Management", "Conduct regular vulnerability scanning and timely patching"),
            ("Risk Assessment", "Perform annual risk assessments"),
            ("Backup and Recovery", "Implement backup and recovery procedures"),
            ("Supply Chain Management", "Assess and manage risks from suppliers and service providers"),
        ]
        
        for req_name, req_desc in requirements:
            p = doc.add_paragraph()
            p.add_run(f"{req_name}: ").bold = True
            p.add_run(req_desc)
        
        doc.add_paragraph()
        
        # Assessment information
        doc.add_heading("Assessment Information", 1)
        doc.add_paragraph("Third-Party Assessment Organization (3PAO) Authorized Assessors will verify compliance with CMMC practices during the formal assessment process.", style='Normal')
        
        # Footer
        doc.add_paragraph()
        footer_paragraph = doc.add_paragraph("This document is subject to the Export Control Regulations (EAR) and the International Traffic in Arms Regulations (ITAR) if applicable.")
        footer_paragraph.runs[0].font.size = Pt(9)
        footer_paragraph.runs[0].font.italic = True
        
        # Save to bytes
        from io import BytesIO
        doc_bytes = BytesIO()
        doc.save(doc_bytes)
        doc_bytes.seek(0)
        return doc_bytes.getvalue()
