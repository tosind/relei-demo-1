#!/usr/bin/env python3
import os
import io
import base64
import sys
import json
from typing import List, Dict, Any, Optional
import PyMuPDF  # fitz
from PIL import Image
from pptx import Presentation
from pptx.enum.shapes import MSO_SHAPE_TYPE
from docx import Document
import requests
import boto3
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from dotenv import load_dotenv

# Configuration from environment
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
TOGETHER_API_KEY = os.getenv("TOGETHER_API_KEY")
TOGETHER_BASE_URL = "https://api.together.xyz/v1/chat/completions"

load_dotenv()
aws_access_key = os.getenv("AWS_ACCESS_KEY_ID")
aws_secret_key = os.getenv("AWS_SECRET_ACCESS_KEY")
aws_region = os.getenv("AWS_DEFAULT_REGION", "us-east-1")
if aws_access_key and aws_secret_key:
    textract_client = boto3.client(
        'textract',
        aws_access_key_id=aws_access_key,
        aws_secret_access_key=aws_secret_key,
        region_name=aws_region
    )
else:
    textract_client = None

def extract_text_from_image_with_textract(image_bytes):
    if not textract_client:
        return ""
    try:
        response = textract_client.detect_document_text(Document={'Bytes': image_bytes})
        extracted_text = ""
        for item in response['Blocks']:
            if item['BlockType'] == 'LINE':
                extracted_text += item['Text'] + '\n'
        return extracted_text
    except Exception as e:
        print(f"Textract error: {e}")
        return ""

def extract_text_from_images_parallel(image_bytes_list, max_workers=5):
    def process_image(image_bytes):
        return extract_text_from_image_with_textract(image_bytes)
    extracted_texts = [None] * len(image_bytes_list)
    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        future_to_idx = {executor.submit(process_image, img): idx for idx, img in enumerate(image_bytes_list)}
        for future in as_completed(future_to_idx):
            idx = future_to_idx[future]
            try:
                extracted_texts[idx] = future.result()
            except Exception as e:
                print(f"Error processing image {idx}: {e}")
                extracted_texts[idx] = ""
    return extracted_texts

class DocumentProcessor:
    """Handles PDF, PPTX, DOCX, and TXT document processing"""
    
    def extract_pdf_content(self, file_path: str) -> Dict[str, Any]:
        """Extract text and images from PDF"""
        doc = PyMuPDF.open(file_path)
        content = {
            "text": "",
            "images": [],
            "pages": [],
            "metadata": {
                "page_count": len(doc),
                "file_type": "pdf"
            }
        }
        
        for page_num in range(len(doc)):
            page = doc[page_num]
            
            # Extract text
            page_text = page.get_text()
            content["text"] += f"\n--- Page {page_num + 1} ---\n{page_text}"
            
            # Extract images
            image_list = page.get_images()
            page_images = []
            
            for img_index, img in enumerate(image_list):
                try:
                    xref = img[0]
                    pix = PyMuPDF.Pixmap(doc, xref)
                    
                    if pix.n - pix.alpha < 4:  # Skip if not RGB/GRAY
                        img_data = pix.tobytes("png")
                        img_base64 = base64.b64encode(img_data).decode()
                        ocr_text = extract_text_from_image_with_textract(img_data) if textract_client else ""
                        page_images.append({
                            "data": img_base64,
                            "format": "png",
                            "page": page_num + 1,
                            "index": img_index,
                            "width": pix.width,
                            "height": pix.height,
                            "ocr_text": ocr_text
                        })
                    pix = None
                except Exception as e:
                    print(f"Error extracting image {img_index} from page {page_num + 1}: {e}", file=sys.stderr)
            
            content["images"].extend(page_images)
            content["pages"].append({
                "page_num": page_num + 1,
                "text": page_text,
                "image_count": len(page_images)
            })
        
        doc.close()
        return content
    
    def extract_docx_content(self, file_path: str) -> Dict[str, Any]:
        """Extract text and images from DOCX"""
        doc = Document(file_path)
        content = {
            "text": "",
            "images": [],
            "paragraphs": [],
            "metadata": {
                "paragraph_count": len(doc.paragraphs),
                "file_type": "docx"
            }
        }
        
        full_text = []
        paragraph_texts = []
        
        # Extract text from paragraphs
        for para in doc.paragraphs:
            para_text = para.text.strip()
            if para_text:
                full_text.append(para_text)
                paragraph_texts.append(para_text)
        
        content["text"] = "\n".join(full_text)
        content["paragraphs"] = paragraph_texts
        
        # Extract images from document
        image_count = 0
        for rel in doc.part.rels.values():
            if "image" in rel.target_ref:
                try:
                    image_data = rel.target_part.blob
                    img_base64 = base64.b64encode(image_data).decode()
                    
                    # Try to determine image format from the relationship
                    image_format = "png"  # default
                    if hasattr(rel.target_part, 'content_type'):
                        if "jpeg" in rel.target_part.content_type:
                            image_format = "jpeg"
                        elif "png" in rel.target_part.content_type:
                            image_format = "png"
                    
                    content["images"].append({
                        "data": img_base64,
                        "format": image_format,
                        "source": "docx_embedded",
                        "index": image_count
                    })
                    image_count += 1
                except Exception as e:
                    print(f"Could not extract image: {str(e)}", file=sys.stderr)
        
        content["metadata"]["image_count"] = len(content["images"])
        return content
    
    def extract_txt_content(self, file_path: str) -> Dict[str, Any]:
        """Extract text from TXT file"""
        with open(file_path, 'rb') as file:
            try:
                # Try UTF-8 first
                content_text = file.read().decode('utf-8')
            except UnicodeDecodeError:
                # Fallback to latin-1 if UTF-8 fails
                file.seek(0)
                content_text = file.read().decode('latin-1')
        
        # Split into lines for easier processing
        lines = content_text.split('\n')
        non_empty_lines = [line.strip() for line in lines if line.strip()]
        
        content = {
            "text": content_text,
            "images": [],  # No images in plain text files
            "lines": non_empty_lines,
            "metadata": {
                "line_count": len(lines),
                "word_count": len(content_text.split()),
                "file_type": "txt"
            }
        }
        
        return content
    
    def extract_pptx_content(self, file_path: str) -> Dict[str, Any]:
        """Extract text and images from PPTX"""
        prs = Presentation(file_path)
        content = {
            "text": "",
            "images": [],
            "slides": [],
            "metadata": {
                "slide_count": len(prs.slides),
                "file_type": "pptx"
            }
        }
        
        for slide_num, slide in enumerate(prs.slides):
            slide_text = ""
            slide_images = []
            
            # Extract text from shapes
            for shape in slide.shapes:
                if hasattr(shape, "text"):
                    slide_text += shape.text + "\n"
                
                # Extract images
                if shape.shape_type == MSO_SHAPE_TYPE.PICTURE:
                    try:
                        image_stream = io.BytesIO(shape.image.blob)
                        img = Image.open(image_stream)
                        
                        # Convert to base64
                        buffered = io.BytesIO()
                        img.save(buffered, format="PNG")
                        img_base64 = base64.b64encode(buffered.getvalue()).decode()
                        ocr_text = extract_text_from_image_with_textract(buffered.getvalue()) if textract_client else ""
                        slide_images.append({
                            "data": img_base64,
                            "format": "png",
                            "slide": slide_num + 1,
                            "shape_id": shape.shape_id,
                            "width": img.width,
                            "height": img.height,
                            "ocr_text": ocr_text
                        })
                    except Exception as e:
                        print(f"Error extracting image from slide {slide_num + 1}: {e}", file=sys.stderr)
            
            content["text"] += f"\n--- Slide {slide_num + 1} ---\n{slide_text}"
            content["images"].extend(slide_images)
            content["slides"].append({
                "slide_num": slide_num + 1,
                "text": slide_text,
                "image_count": len(slide_images)
            })
        
        content["metadata"]["total_images"] = len(content["images"])
        # Fallback: If text is weak, try PPTX->PDF->Image->OCR
        if len(content["text"].strip()) < 30 and textract_client:
            try:
                import tempfile
                import subprocess
                with tempfile.TemporaryDirectory() as temp_dir:
                    subprocess.run([
                        'libreoffice', '--headless', '--convert-to', 'pdf', '--outdir', temp_dir, file_path
                    ], check=True, capture_output=True)
                    pdf_files = [f for f in os.listdir(temp_dir) if f.endswith('.pdf')]
                    if pdf_files:
                        pdf_path = os.path.join(temp_dir, pdf_files[0])
                        # Convert PDF pages to images
                        subprocess.run([
                            'pdftoppm', '-png', '-r', '300', pdf_path, os.path.join(temp_dir, 'page')
                        ], check=True, capture_output=True)
                        page_images = sorted([os.path.join(temp_dir, f) for f in os.listdir(temp_dir) if f.endswith('.png')])
                        # OCR in parallel
                        with open(pdf_path, 'rb') as f:
                            pdf_bytes = f.read()
                        ocr_texts = extract_text_from_images_parallel([open(img, 'rb').read() for img in page_images])
                        fallback_text = "\n".join([t for t in ocr_texts if t])
                        if fallback_text:
                            content["text"] += "\n[Fallback OCR]:\n" + fallback_text
            except Exception as e:
                print(f"PPTX fallback OCR failed: {e}", file=sys.stderr)
        return content

class AIProcessor:
    """Handles AI model interactions for analysis and generation"""
    
    def analyze_image_with_gpt4_vision(self, image_base64: str, context: str = "") -> str:
        """Analyze image using GPT-4 Vision for complex visual content"""
        if not OPENAI_API_KEY:
            return "OpenAI API key not configured"
        
        import openai
        client = openai.OpenAI(api_key=OPENAI_API_KEY)
        
        try:
            response = client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "text",
                                "text": f"Analyze this image from a case study document. Extract all text, describe charts/graphs/diagrams, and explain the key insights. Context: {context}"
                            },
                            {
                                "type": "image_url",
                                "image_url": {
                                    "url": f"data:image/png;base64,{image_base64}"
                                }
                            }
                        ]
                    }
                ],
                max_tokens=1000
            )
            return response.choices[0].message.content
        except Exception as e:
            return f"Error analyzing image: {str(e)}"
    
    def process_with_together_ai(self, prompt: str, model: str = "meta-llama/Llama-3.1-8B-Instruct-Turbo") -> str:
        """Process text using Together AI models for cost-effective analysis"""
        if not TOGETHER_API_KEY:
            return "Together AI API key not configured"
        
        headers = {
            "Authorization": f"Bearer {TOGETHER_API_KEY}",
            "Content-Type": "application/json"
        }
        
        data = {
            "model": model,
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": 2000,
            "temperature": 0.7
        }
        
        try:
            response = requests.post(TOGETHER_BASE_URL, headers=headers, json=data)
            response.raise_for_status()
            result = response.json()
            return result["choices"][0]["message"]["content"]
        except Exception as e:
            return f"Error with Together AI: {str(e)}"

def process_document(file_path: str) -> Dict[str, Any]:
    """Main function to process a document and return extracted content"""
    processor = DocumentProcessor()
    ai_processor = AIProcessor()
    
    # Determine file type
    file_extension = os.path.splitext(file_path)[1].lower()
    
    try:
        if file_extension == '.pdf':
            content = processor.extract_pdf_content(file_path)
        elif file_extension == '.pptx':
            content = processor.extract_pptx_content(file_path)
        elif file_extension == '.docx':
            content = processor.extract_docx_content(file_path)
        elif file_extension == '.txt':
            content = processor.extract_txt_content(file_path)
        else:
            raise ValueError(f"Unsupported file type: {file_extension}")
        
        # Analyze images if present
        if content["images"] and OPENAI_API_KEY:
            for i, image in enumerate(content["images"]):
                try:
                    analysis = ai_processor.analyze_image_with_gpt4_vision(
                        image["data"], 
                        f"Image {i+1} from {os.path.basename(file_path)}"
                    )
                    image["analysis"] = analysis
                except Exception as e:
                    image["analysis"] = f"Analysis failed: {str(e)}"
        
        return {
            "success": True,
            "content": content,
            "file_path": file_path,
            "extraction_method": "python_processor"
        }
        
    except Exception as e:
        return {
            "success": False,
            "error": str(e),
            "file_path": file_path
        }

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print(json.dumps({"success": False, "error": "Usage: python processor.py <file_path>"}))
        sys.exit(1)
    
    file_path = sys.argv[1]
    result = process_document(file_path)
    print(json.dumps(result))