import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { SmartImageFilter } from './image-filter';

// Initialize OpenAI only if API key is available
let openai: any = null;

function initializeOpenAI() {
  try {
    if (process.env.OPENAI_API_KEY) {
      const OpenAI = require('openai');
      openai = new OpenAI({ 
        apiKey: process.env.OPENAI_API_KEY 
      });
      console.log('✅ OpenAI initialized for image analysis');
    } else {
      console.log('⚠️ OpenAI API key not found - image analysis will be limited');
    }
  } catch (error) {
    console.log('⚠️ Failed to initialize OpenAI - image analysis will be limited');
  }
}

// Initialize on module load
initializeOpenAI();

export interface ExtractedImage {
  data: string; // base64 encoded
  format: string;
  page?: number;
  slide?: number;
  index: number;
  analysis?: string;
  category?: 'content' | 'logo' | 'decorative' | 'chart' | 'screenshot' | 'diagram';
  tags?: string[];
  isUseful?: boolean;
  businessRelevance?: 'high' | 'medium' | 'low';
  width?: number;
  height?: number;
  source: 'embedded' | 'extracted';
}

export class ProperImageExtractor {
  private imageFilter: SmartImageFilter;

  constructor(filterType: 'case-study' | 'presentation' | 'default' = 'case-study') {
    switch (filterType) {
      case 'case-study':
        this.imageFilter = SmartImageFilter.createCaseStudyFilter();
        break;
      case 'presentation':
        this.imageFilter = SmartImageFilter.createPresentationFilter();
        break;
      default:
        this.imageFilter = new SmartImageFilter();
    }
  }
  
  /**
   * Extract and filter images for case study use
   */
  async extractAndFilterImages(filePath: string, fileType: 'pdf' | 'pptx'): Promise<ExtractedImage[]> {
    console.log(`🖼️ Extracting and filtering images from ${fileType.toUpperCase()}: ${filePath}`);
    
    // Extract all images first
    let allImages: ExtractedImage[] = [];
    
    if (fileType === 'pdf') {
      allImages = await this.extractEmbeddedImagesFromPDF(filePath);
    } else if (fileType === 'pptx') {
      allImages = await this.extractEmbeddedImagesFromPPTX(filePath);
    }
    
    if (allImages.length === 0) {
      console.log('⚠️ No images extracted from document');
      return [];
    }
    
    console.log(`📊 Extracted ${allImages.length} total images`);
    
    // Filter images for case study relevance
    const filterResult = this.imageFilter.filterImagesForCaseStudy(allImages);
    
    // Log filtering statistics
    console.log(this.imageFilter.getFilteringStats(filterResult));
    
    return filterResult.accepted;
  }

  /**
   * Extract ACTUAL embedded images from PDF (not page renders)
   */
  async extractEmbeddedImagesFromPDF(filePath: string): Promise<ExtractedImage[]> {
    return new Promise((resolve) => {
      console.log(`🖼️ Extracting EMBEDDED images from PDF: ${filePath}`);
      
      // Check if Python is available
      const pythonProcess = spawn('python3', ['--version']);
      pythonProcess.on('error', (error) => {
        console.error('❌ Python3 not found - cannot extract images');
        console.error('💡 Please install Python3 and PyMuPDF: pip install PyMuPDF');
        resolve([]);
        return;
      });
      
      pythonProcess.on('close', (code) => {
        if (code !== 0) {
          console.error('❌ Python3 not available - cannot extract images');
          resolve([]);
          return;
        }
        
        // Continue with extraction if Python is available
        this.performPDFExtraction(filePath, resolve);
      });
    });
  }

  private performPDFExtraction(filePath: string, resolve: (images: ExtractedImage[]) => void) {
    // Python script that focuses ONLY on embedded image extraction
      const pythonScript = `
import sys
import fitz  # PyMuPDF
import base64
import json
import os

def extract_embedded_images_from_pdf(pdf_path):
    """Extract ONLY embedded images, not page renders"""
    try:
        doc = fitz.open(pdf_path)
        images = []
        total_embedded = 0
        
        for page_num in range(len(doc)):
            page = doc.load_page(page_num)
            
            # Get ALL embedded images from this page
            image_list = page.get_images()
            print(f"Page {page_num + 1}: Found {len(image_list)} embedded images")
            
            for img_index, img in enumerate(image_list):
                try:
                    xref = img[0]
                    pix = fitz.Pixmap(doc, xref)
                    
                    # Skip very small images (likely icons/bullets)
                    if pix.width < 30 or pix.height < 30:
                        pix = None
                        continue
                    
                    # Convert to PNG
                    if pix.n - pix.alpha < 4:  # GRAY or RGB
                        img_data = pix.tobytes("png")
                    else:  # CMYK or other formats
                        rgb_pix = fitz.Pixmap(fitz.csRGB, pix)
                        img_data = rgb_pix.tobytes("png")
                        rgb_pix = None
                    
                    img_b64 = base64.b64encode(img_data).decode()
                    
                    # Determine image category based on size and position
                    category = 'content'
                    if pix.width > 400 and pix.height > 300:
                        category = 'chart' if pix.width > 600 else 'screenshot'
                    elif pix.width < 100 or pix.height < 100:
                        category = 'decorative'
                    
                    images.append({
                        "data": img_b64,
                        "format": "png",
                        "page": page_num + 1,
                        "index": total_embedded,
                        "width": pix.width,
                        "height": pix.height,
                        "source": "embedded",
                        "category": category,
                        "isUseful": pix.width > 50 and pix.height > 50,
                        "businessRelevance": "high" if pix.width > 200 and pix.height > 200 else "medium"
                    })
                    
                    total_embedded += 1
                    pix = None
                    
                except Exception as e:
                    print(f"Error extracting embedded image {img_index} from page {page_num + 1}: {e}", file=sys.stderr)
        
        doc.close()
        print(f"Total embedded images extracted: {total_embedded}")
        return {"success": True, "images": images, "total_embedded": total_embedded}
        
    except Exception as e:
        return {"success": False, "error": str(e), "images": [], "total_embedded": 0}

if __name__ == "__main__":
    pdf_path = sys.argv[1]
    result = extract_embedded_images_from_pdf(pdf_path)
    print(json.dumps(result))
`;

      // Write temporary Python script
      const tempScriptPath = path.join(process.cwd(), 'temp_embedded_extractor.py');
      fs.writeFileSync(tempScriptPath, pythonScript);

      const pythonProcess = spawn('python3', [tempScriptPath, filePath]);
      let stdout = '';
      let stderr = '';

      pythonProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      pythonProcess.on('close', async (code) => {
        // Clean up temp script
        try {
          fs.unlinkSync(tempScriptPath);
        } catch (e) {
          // Ignore cleanup errors
        }

        if (code !== 0) {
          console.error('Python embedded extraction failed:', stderr);
          resolve([]);
          return;
        }

        try {
          const result = JSON.parse(stdout);
          if (result.success && result.images) {
            console.log(`✅ Extracted ${result.total_embedded} EMBEDDED images from PDF`);
            
            // Analyze images with OpenAI Vision
            const analyzedImages = await this.analyzeImagesWithOpenAI(result.images);
            resolve(analyzedImages);
          } else {
            console.error('Embedded image extraction failed:', result.error);
            resolve([]);
          }
        } catch (parseError) {
          console.error('Failed to parse embedded extraction output:', parseError);
          resolve([]);
        }
      });

      pythonProcess.on('error', (error) => {
        console.error('Failed to start Python process:', error);
        resolve([]);
      });
    });
  }

  /**
   * Extract ACTUAL embedded images from PPTX (not slide renders)
   */
  async extractEmbeddedImagesFromPPTX(filePath: string): Promise<ExtractedImage[]> {
    return new Promise((resolve) => {
      console.log(`🖼️ Extracting EMBEDDED images from PPTX: ${filePath}`);
      
      // Check if Python is available
      const pythonProcess = spawn('python3', ['--version']);
      pythonProcess.on('error', (error) => {
        console.error('❌ Python3 not found - cannot extract images');
        console.error('💡 Please install Python3 and python-pptx: pip install python-pptx Pillow');
        resolve([]);
        return;
      });
      
      pythonProcess.on('close', (code) => {
        if (code !== 0) {
          console.error('❌ Python3 not available - cannot extract images');
          resolve([]);
          return;
        }
        
        // Continue with extraction if Python is available
        this.performPPTXExtraction(filePath, resolve);
      });
    });
  }

  private performPPTXExtraction(filePath: string, resolve: (images: ExtractedImage[]) => void) {
    const pythonScript = `
import sys
from pptx import Presentation
import base64
import json
import io
from PIL import Image

def extract_embedded_images_from_pptx(pptx_path):
    """Extract ONLY embedded images from PPTX, not slide renders"""
    try:
        prs = Presentation(pptx_path)
        images = []
        total_embedded = 0
        
        for slide_num, slide in enumerate(prs.slides):
            slide_images = 0
            
            # Extract images from shapes
            for shape in slide.shapes:
                if hasattr(shape, 'image') and shape.image:
                    try:
                        image = shape.image
                        image_bytes = image.blob
                        
                        # Convert to PIL Image to get dimensions
                        pil_image = Image.open(io.BytesIO(image_bytes))
                        width, height = pil_image.size
                        
                        # Skip very small images
                        if width < 30 or height < 30:
                            continue
                        
                        # Convert to PNG for consistency
                        if pil_image.format != 'PNG':
                            png_buffer = io.BytesIO()
                            pil_image.save(png_buffer, format='PNG')
                            image_bytes = png_buffer.getvalue()
                        
                        img_b64 = base64.b64encode(image_bytes).decode()
                        
                        # Determine category
                        category = 'content'
                        if width > 400 and height > 300:
                            category = 'chart' if width > 600 else 'screenshot'
                        elif width < 100 or height < 100:
                            category = 'decorative'
                        
                        images.append({
                            "data": img_b64,
                            "format": "png",
                            "slide": slide_num + 1,
                            "index": total_embedded,
                            "width": width,
                            "height": height,
                            "source": "embedded",
                            "category": category,
                            "isUseful": width > 50 and height > 50,
                            "businessRelevance": "high" if width > 200 and height > 200 else "medium"
                        })
                        
                        total_embedded += 1
                        slide_images += 1
                        
                    except Exception as e:
                        print(f"Error extracting image from slide {slide_num + 1}: {e}", file=sys.stderr)
            
            print(f"Slide {slide_num + 1}: Found {slide_images} embedded images")
        
        print(f"Total embedded images extracted: {total_embedded}")
        return {"success": True, "images": images, "total_embedded": total_embedded}
        
    except Exception as e:
        return {"success": False, "error": str(e), "images": [], "total_embedded": 0}

if __name__ == "__main__":
    pptx_path = sys.argv[1]
    result = extract_embedded_images_from_pptx(pptx_path)
    print(json.dumps(result))
`;

      // Write temporary Python script
      const tempScriptPath = path.join(process.cwd(), 'temp_pptx_embedded_extractor.py');
      fs.writeFileSync(tempScriptPath, pythonScript);

      const pythonProcess = spawn('python3', [tempScriptPath, filePath]);
      let stdout = '';
      let stderr = '';

      pythonProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      pythonProcess.on('close', async (code) => {
        // Clean up temp script
        try {
          fs.unlinkSync(tempScriptPath);
        } catch (e) {
          // Ignore cleanup errors
        }

        if (code !== 0) {
          console.error('Python PPTX embedded extraction failed:', stderr);
          resolve([]);
          return;
        }

        try {
          const result = JSON.parse(stdout);
          if (result.success && result.images) {
            console.log(`✅ Extracted ${result.total_embedded} EMBEDDED images from PPTX`);
            
            // Analyze images with OpenAI Vision
            const analyzedImages = await this.analyzeImagesWithOpenAI(result.images);
            resolve(analyzedImages);
          } else {
            console.error('PPTX embedded image extraction failed:', result.error);
            resolve([]);
          }
        } catch (parseError) {
          console.error('Failed to parse PPTX embedded extraction output:', parseError);
          resolve([]);
        }
      });

      pythonProcess.on('error', (error) => {
        console.error('Failed to start Python process:', error);
        resolve([]);
      });
    });
  }

  /**
   * Analyze extracted images with OpenAI Vision
   */
  async analyzeImagesWithOpenAI(images: ExtractedImage[]): Promise<ExtractedImage[]> {
    console.log(`🔍 Analyzing ${images.length} extracted images...`);
    
    // If OpenAI is not available, return images with basic analysis
    if (!openai) {
      console.log('⚠️ OpenAI not available - using basic image analysis');
      return images.map(image => ({
        ...image,
        analysis: `Image ${image.index} (${image.width}x${image.height}) from ${image.source}`,
        tags: this.extractTagsFromAnalysis(''),
        category: image.category || 'content'
      }));
    }
    
    const analyzedImages: ExtractedImage[] = [];
    
    for (const image of images) {
      try {
        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `Analyze this image from a business document. Extract all text, describe charts/graphs/diagrams, and explain the key insights. 
                  Focus on business relevance and categorize as: content, logo, decorative, chart, screenshot, or diagram.
                  Provide a concise analysis in 2-3 sentences.`
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/png;base64,${image.data}`
                  }
                }
              ]
            }
          ],
          max_tokens: 300
        });

        const analysis = response.choices[0]?.message?.content || '';
        
        // Update image with analysis
        analyzedImages.push({
          ...image,
          analysis,
          tags: this.extractTagsFromAnalysis(analysis),
          category: this.determineCategoryFromAnalysis(analysis, image.category)
        });
        
        console.log(`✅ Analyzed image ${image.index} (${image.width}x${image.height})`);
        
      } catch (error) {
        console.error(`❌ Failed to analyze image ${image.index}:`, error);
        // Return image with basic analysis if OpenAI fails
        analyzedImages.push({
          ...image,
          analysis: `Image ${image.index} (${image.width}x${image.height}) from ${image.source}`,
          tags: this.extractTagsFromAnalysis(''),
          category: image.category || 'content'
        });
      }
    }
    
    return analyzedImages;
  }

  /**
   * Extract tags from analysis text
   */
  private extractTagsFromAnalysis(analysis: string): string[] {
    const tags: string[] = [];
    const lowerAnalysis = analysis.toLowerCase();
    
    if (lowerAnalysis.includes('chart') || lowerAnalysis.includes('graph')) tags.push('chart');
    if (lowerAnalysis.includes('logo')) tags.push('logo');
    if (lowerAnalysis.includes('screenshot')) tags.push('screenshot');
    if (lowerAnalysis.includes('diagram')) tags.push('diagram');
    if (lowerAnalysis.includes('data') || lowerAnalysis.includes('metrics')) tags.push('data');
    if (lowerAnalysis.includes('text') || lowerAnalysis.includes('content')) tags.push('text');
    
    return tags;
  }

  /**
   * Determine category from analysis
   */
  private determineCategoryFromAnalysis(analysis: string, defaultCategory: string): string {
    const lowerAnalysis = analysis.toLowerCase();
    
    if (lowerAnalysis.includes('chart') || lowerAnalysis.includes('graph')) return 'chart';
    if (lowerAnalysis.includes('logo')) return 'logo';
    if (lowerAnalysis.includes('screenshot')) return 'screenshot';
    if (lowerAnalysis.includes('diagram')) return 'diagram';
    if (lowerAnalysis.includes('decorative') || lowerAnalysis.includes('icon')) return 'decorative';
    
    return defaultCategory;
  }

  /**
   * Main extraction method
   */
  async extractImages(filePath: string, fileType: string): Promise<ExtractedImage[]> {
    console.log(`🚀 Starting PROPER image extraction for ${fileType} file: ${filePath}`);
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      console.error(`❌ File not found: ${filePath}`);
      return [];
    }
    
    try {
      switch (fileType.toLowerCase()) {
        case 'pdf':
          return await this.extractEmbeddedImagesFromPDF(filePath);
        case 'pptx':
          return await this.extractEmbeddedImagesFromPPTX(filePath);
        default:
          console.error(`Unsupported file type: ${fileType}`);
          return [];
      }
    } catch (error) {
      console.error('Error in proper image extraction:', error);
      return [];
    }
  }
} 