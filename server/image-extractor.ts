import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import OpenAI from 'openai';

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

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
}

export class ImageExtractor {
  async extractImagesFromPDF(filePath: string): Promise<ExtractedImage[]> {
    return new Promise((resolve) => {
      console.log(`🖼️ Extracting images from PDF: ${filePath}`);
      
      // Enhanced Python script to extract both embedded images AND render pages with visual content
      const pythonScript = `
import sys
import fitz  # PyMuPDF
import base64
import json

def has_significant_graphics(page):
    """Check if a page has significant visual content beyond just text"""
    # Get page dimensions
    rect = page.rect
    page_area = rect.width * rect.height
    
    # Count drawings and images
    drawings = page.get_drawings()
    images = page.get_images()
    
    # Check for significant graphical content
    has_drawings = len(drawings) > 10  # More than just lines/borders
    has_images = len(images) > 0
    
    # Check text density - pages with less text likely have more visual content
    text = page.get_text()
    text_density = len(text) / page_area if page_area > 0 else 0
    low_text_density = text_density < 0.5  # Threshold for visual-heavy pages
    
    return has_images or (has_drawings and low_text_density)

def extract_images_from_pdf(pdf_path):
    try:
        doc = fitz.open(pdf_path)
        images = []
        
        for page_num in range(len(doc)):
            page = doc.load_page(page_num)
            
            # First, extract embedded images
            image_list = page.get_images()
            for img_index, img in enumerate(image_list):
                try:
                    xref = img[0]
                    pix = fitz.Pixmap(doc, xref)
                    
                    # Skip very small images (likely icons/bullets)
                    if pix.width < 50 or pix.height < 50:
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
                    images.append({
                        "data": img_b64,
                        "format": "png",
                        "page": page_num + 1,
                        "index": len(images),
                        "width": pix.width,
                        "height": pix.height,
                        "source": "embedded"
                    })
                    pix = None
                except Exception as e:
                    print(f"Error extracting embedded image: {e}", file=sys.stderr)
            
            # For pages with visual content but no embedded images, render the whole page
            if has_significant_graphics(page) and not image_list:
                try:
                    # Render page at high resolution
                    mat = fitz.Matrix(2.0, 2.0)  # 2x zoom for better quality
                    pix = page.get_pixmap(matrix=mat)
                    img_data = pix.tobytes("png")
                    img_b64 = base64.b64encode(img_data).decode()
                    
                    images.append({
                        "data": img_b64,
                        "format": "png",
                        "page": page_num + 1,
                        "index": len(images),
                        "width": pix.width,
                        "height": pix.height,
                        "source": "page_render"
                    })
                    pix = None
                except Exception as e:
                    print(f"Error rendering page {page_num + 1}: {e}", file=sys.stderr)
        
        doc.close()
        return {"success": True, "images": images}
    except Exception as e:
        return {"success": False, "error": str(e), "images": []}

if __name__ == "__main__":
    pdf_path = sys.argv[1]
    result = extract_images_from_pdf(pdf_path)
    print(json.dumps(result))
`;

      // Write temporary Python script
      const tempScriptPath = path.join(process.cwd(), 'temp_image_extractor.py');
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
          console.error('Python image extraction failed:', stderr);
          resolve([]);
          return;
        }

        try {
          const result = JSON.parse(stdout);
          if (result.success && result.images) {
            console.log(`✅ Extracted ${result.images.length} images from PDF`);
            
            // Analyze images with OpenAI Vision
            const analyzedImages = await this.analyzeImagesWithOpenAI(result.images);
            resolve(analyzedImages);
          } else {
            console.error('Image extraction failed:', result.error);
            resolve([]);
          }
        } catch (parseError) {
          console.error('Failed to parse image extraction output:', parseError);
          resolve([]);
        }
      });

      pythonProcess.on('error', (error) => {
        console.error('Failed to start Python process:', error);
        resolve([]);
      });
    });
  }

  async extractImagesFromPPTX(filePath: string): Promise<ExtractedImage[]> {
    return new Promise((resolve) => {
      console.log(`🖼️ Extracting images from PPTX: ${filePath}`);
      
      const pythonScript = `
import sys
from pptx import Presentation
import base64
import json
import io
from PIL import Image

def extract_images_from_pptx(pptx_path):
    try:
        prs = Presentation(pptx_path)
        images = []
        
        for slide_num, slide in enumerate(prs.slides):
            for shape_index, shape in enumerate(slide.shapes):
                if hasattr(shape, 'image'):
                    try:
                        image = shape.image
                        image_bytes = image.blob
                        img_b64 = base64.b64encode(image_bytes).decode()
                        
                        # Try to get image dimensions
                        width, height = None, None
                        try:
                            pil_image = Image.open(io.BytesIO(image_bytes))
                            width, height = pil_image.size
                        except:
                            pass
                        
                        images.append({
                            "data": img_b64,
                            "format": image.ext.lower().replace('.', ''),
                            "slide": slide_num + 1,
                            "index": shape_index,
                            "width": width,
                            "height": height
                        })
                    except Exception as e:
                        print(f"Error extracting image from slide {slide_num + 1}: {e}", file=sys.stderr)
        
        return {"success": True, "images": images}
    except Exception as e:
        return {"success": False, "error": str(e), "images": []}

if __name__ == "__main__":
    pptx_path = sys.argv[1]
    result = extract_images_from_pptx(pptx_path)
    print(json.dumps(result))
`;

      const tempScriptPath = path.join(process.cwd(), 'temp_pptx_extractor.py');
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
        try {
          fs.unlinkSync(tempScriptPath);
        } catch (e) {
          // Ignore cleanup errors
        }

        if (code !== 0) {
          console.error('Python PPTX image extraction failed:', stderr);
          resolve([]);
          return;
        }

        try {
          const result = JSON.parse(stdout);
          if (result.success && result.images) {
            console.log(`✅ Extracted ${result.images.length} images from PPTX`);
            
            const analyzedImages = await this.analyzeImagesWithOpenAI(result.images);
            resolve(analyzedImages);
          } else {
            console.error('PPTX image extraction failed:', result.error);
            resolve([]);
          }
        } catch (parseError) {
          console.error('Failed to parse PPTX extraction output:', parseError);
          resolve([]);
        }
      });

      pythonProcess.on('error', (error) => {
        console.error('Failed to start Python process:', error);
        resolve([]);
      });
    });
  }

  async analyzeImagesWithOpenAI(images: ExtractedImage[]): Promise<ExtractedImage[]> {
    if (!process.env.OPENAI_API_KEY) {
      console.log('⚠️ No OpenAI API key found, skipping image analysis');
      return images;
    }

    // Process more images with smart batching - OpenAI for first 8, then Gemini for the rest
    const maxOpenAIImages = 8; // Increased from 5 to 8
    const imagesToAnalyze = images.slice(0, maxOpenAIImages);
    console.log(`🔍 Analyzing ${imagesToAnalyze.length} images with OpenAI Vision...`);
    
    const analyzedImages: ExtractedImage[] = [];
    
    // Analyze first few images only
    for (let i = 0; i < imagesToAnalyze.length; i++) {
      const image = imagesToAnalyze[i];
      
      try {
        const response = await openai.chat.completions.create({
          model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `Analyze this image and provide a JSON response with the following structure:
{
  "category": "content|logo|decorative|chart|screenshot|diagram",
  "description": "Brief description of the image",
  "tags": ["tag1", "tag2", "tag3"],
  "isUseful": true/false,
  "businessRelevance": "high|medium|low"
}

Categories:
- content: Charts, graphs, screenshots, product images, process diagrams
- logo: Company logos, brand symbols, icons
- decorative: Generic backgrounds, stock photos, decorative elements
- chart: Data visualizations, charts, graphs
- screenshot: Interface screenshots, app screens
- diagram: Process flows, technical diagrams, wireframes

Only mark isUseful as true for images that would be valuable in a business case study.`
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/${image.format};base64,${image.data}`
                  }
                }
              ]
            }
          ],
          max_tokens: 200,
          response_format: { type: "json_object" }
        });

        const analysisText = response.choices[0].message.content;
        let analysisData;
        
        try {
          analysisData = JSON.parse(analysisText || '{}');
        } catch (parseError) {
          console.error('Failed to parse OpenAI analysis JSON:', parseError);
          analysisData = {
            category: 'content',
            description: 'Image extracted from document',
            tags: ['extracted'],
            isUseful: true,
            businessRelevance: 'medium'
          };
        }
        
        analyzedImages.push({
          ...image,
          analysis: analysisData.description || 'Professional image extracted from document',
          category: analysisData.category || 'content',
          tags: analysisData.tags || ['extracted'],
          isUseful: analysisData.isUseful !== false, // Default to true
          businessRelevance: analysisData.businessRelevance || 'medium'
        });
        
      } catch (error) {
        console.error(`❌ Failed to analyze image ${i + 1}:`, error);
        
        analyzedImages.push({
          ...image,
          analysis: 'Professional image extracted from document',
          category: 'content',
          tags: ['extracted'],
          isUseful: true,
          businessRelevance: 'medium'
        });
      }
    }
    
    // Use Gemini for remaining images (more cost-effective for bulk processing)
    const remainingImages = images.slice(imagesToAnalyze.length);
    if (remainingImages.length > 0) {
      console.log(`📊 Processing ${remainingImages.length} additional images with Gemini (cost-effective bulk processing)...`);
      
      try {
        const geminiAnalyzedImages = await this.analyzeImagesWithGemini(remainingImages);
        analyzedImages.push(...geminiAnalyzedImages);
      } catch (geminiError) {
        console.error('Gemini bulk analysis failed, using default classification:', geminiError);
        
        // Fallback to default classification for remaining images
        for (const image of remainingImages) {
          analyzedImages.push({
            ...image,
            analysis: 'Professional image extracted from document',
            category: 'content', 
            tags: ['extracted'],
            isUseful: true,
            businessRelevance: 'medium'
          });
        }
      }
    }
    
    console.log(`✅ Completed analysis of ${analyzedImages.length} images`);
    return analyzedImages;
  }

  async analyzeImagesWithGemini(images: ExtractedImage[]): Promise<ExtractedImage[]> {
    if (!process.env.GEMINI_API_KEY) {
      console.log('⚠️ No Gemini API key found, skipping bulk analysis');
      return images.map(image => ({
        ...image,
        analysis: 'Professional image extracted from document',
        category: 'content',
        tags: ['extracted'],
        isUseful: true,
        businessRelevance: 'medium'
      }));
    }

    try {
      const { GoogleGenerativeAI } = await import('@google/generative-ai');
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
      
      const analyzedImages: ExtractedImage[] = [];
      
      // Process images in batches of 10 for Gemini (much higher capacity than OpenAI)
      const batchSize = 10;
      for (let i = 0; i < images.length; i += batchSize) {
        const batch = images.slice(i, i + batchSize);
        
        for (const image of batch) {
          try {
            const prompt = `Analyze this image and classify it for business case study usage. Respond with JSON:
{
  "category": "content|logo|decorative|chart|screenshot|diagram",
  "description": "Brief description of the image", 
  "tags": ["tag1", "tag2", "tag3"],
  "isUseful": true/false,
  "businessRelevance": "high|medium|low"
}

Categories:
- content: Charts, graphs, screenshots, product images, process diagrams
- logo: Company logos, brand symbols, icons  
- decorative: Generic backgrounds, stock photos, decorative elements
- chart: Data visualizations, charts, graphs
- screenshot: Interface screenshots, app screens
- diagram: Process flows, technical diagrams, wireframes

Mark isUseful as true only for valuable business case study content.`;

            const result = await model.generateContent([
              prompt,
              {
                inlineData: {
                  data: image.data,
                  mimeType: `image/${image.format}`
                }
              }
            ]);
            
            const response = await result.response;
            const analysisText = response.text();
            
            let analysisData;
            try {
              // Extract JSON from response (Gemini sometimes adds extra text)
              const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
              analysisData = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
            } catch (parseError) {
              console.error('Failed to parse Gemini analysis JSON:', parseError);
              analysisData = {
                category: 'content',
                description: 'Image extracted from document',
                tags: ['extracted'],
                isUseful: true,
                businessRelevance: 'medium'
              };
            }
            
            analyzedImages.push({
              ...image,
              analysis: analysisData.description || 'Professional image extracted from document',
              category: analysisData.category || 'content',
              tags: analysisData.tags || ['extracted'],
              isUseful: analysisData.isUseful !== false,
              businessRelevance: analysisData.businessRelevance || 'medium'
            });
            
          } catch (error) {
            console.error(`❌ Failed to analyze image with Gemini:`, error);
            
            analyzedImages.push({
              ...image,
              analysis: 'Professional image extracted from document',
              category: 'content',
              tags: ['extracted'],
              isUseful: true,
              businessRelevance: 'medium'
            });
          }
        }
        
        // Small delay between batches to respect rate limits
        if (i + batchSize < images.length) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
      
      console.log(`✅ Gemini analyzed ${analyzedImages.length} additional images`);
      return analyzedImages;
      
    } catch (error) {
      console.error('Error initializing Gemini for bulk analysis:', error);
      return images.map(image => ({
        ...image,
        analysis: 'Professional image extracted from document',
        category: 'content',
        tags: ['extracted'],
        isUseful: true,
        businessRelevance: 'medium'
      }));
    }
  }

  async extractImages(filePath: string, fileType: string): Promise<ExtractedImage[]> {
    const extension = path.extname(filePath).toLowerCase();
    
    if (extension === '.pdf') {
      return this.extractImagesFromPDF(filePath);
    } else if (extension === '.pptx') {
      return this.extractImagesFromPPTX(filePath);
    } else {
      console.log(`⚠️ Image extraction not supported for file type: ${extension}`);
      return [];
    }
  }
}