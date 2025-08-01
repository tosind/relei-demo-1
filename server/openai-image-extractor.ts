import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';
import { PDFDocument } from 'pdf-lib';

interface ExtractedImage {
  id: string;
  dataUrl: string;
  description: string;
  relevance: string;
  caption: string;
  section: string;
  tags: string[];
}

export class OpenAIImageExtractor {
  private openai: OpenAI;

  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured');
    }
    
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }

  /**
   * Extract images from PDF using OpenAI Vision
   */
  async extractImagesFromPDF(filePath: string): Promise<ExtractedImage[]> {
    try {
      console.log(`🔍 Extracting images from PDF: ${filePath}`);
      
      const pdfBuffer = fs.readFileSync(filePath);
      const pdfDoc = await PDFDocument.load(pdfBuffer);
      const pages = pdfDoc.getPages();
      
      const extractedImages: ExtractedImage[] = [];
      
      // Convert each page to image and analyze with OpenAI Vision
      for (let i = 0; i < Math.min(pages.length, 20); i++) { // Limit to first 20 pages
        try {
          console.log(`📄 Processing page ${i + 1}/${pages.length}`);
          
          // For now, we'll extract embedded images from the PDF
          // This is a simplified approach - in production you'd use pdf2pic or similar
          const pageImages = await this.extractImagesFromPage(pdfDoc, i);
          
          for (const imageData of pageImages) {
            const analysis = await this.analyzeImageWithOpenAI(imageData);
            
            // Only include images that pass the filtering criteria
            if (analysis.shouldInclude) {
              extractedImages.push({
                id: `pdf-image-${i}-${extractedImages.length}`,
                dataUrl: imageData,
                description: analysis.description,
                relevance: analysis.relevance,
                caption: analysis.caption,
                section: analysis.suggestedSection,
                tags: analysis.tags
              });
            } else {
              console.log(`🚫 Skipping image on page ${i + 1}: likely logo or placeholder`);
            }
          }
        } catch (pageError) {
          console.warn(`Failed to process page ${i + 1}:`, pageError);
        }
      }
      
      console.log(`✅ Extracted ${extractedImages.length} images from PDF`);
      return extractedImages;
      
    } catch (error) {
      console.error('Error extracting images from PDF:', error);
      return [];
    }
  }

  /**
   * Extract embedded images from a PDF page
   */
  private async extractImagesFromPage(pdfDoc: PDFDocument, pageIndex: number): Promise<string[]> {
    try {
      // This is a simplified extraction - in practice you'd use a more sophisticated PDF parser
      // For now, return empty array as we'll focus on the analysis workflow
      return [];
    } catch (error) {
      console.warn(`Failed to extract images from page ${pageIndex}:`, error);
      return [];
    }
  }

  /**
   * Analyze image with OpenAI Vision API - Enhanced to exclude logos and placeholders
   */
  private async analyzeImageWithOpenAI(imageDataUrl: string): Promise<{
    description: string;
    relevance: string;
    caption: string;
    suggestedSection: string;
    tags: string[];
    shouldInclude: boolean;
  }> {
    try {
      const response = await this.openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Analyze this image from a case study document. 

IMPORTANT: EXCLUDE images that are:
- Company logos or brand marks
- Generic placeholder images or stock photos
- Pure decorative elements without substantive content
- Low-quality or unclear images
- Simple icons or basic graphics

ONLY INCLUDE images that contain:
- Meaningful data, charts, or diagrams
- Screenshots of actual products or interfaces
- Process flows or technical diagrams
- Photos of real implementations or results
- Infographics with substantive information

For INCLUDED images, provide:
1. A detailed description of what's shown
2. The relevance to a business case study
3. A suitable caption (max 60 characters)
4. Which section this would fit best in: Problem/Objective, Constraints/Requirements, Approach/Strategy, Solution, Implementation/Execution, Results/Impact, or Key Learnings/Next Steps
5. Up to 5 human-readable tags (3-15 characters each, like "chart", "workflow", "results", "interface", "data")
6. Whether this image should be included (true/false)

Respond in JSON format: {"description": "...", "relevance": "...", "caption": "...", "suggestedSection": "...", "tags": ["tag1", "tag2", "tag3"], "shouldInclude": true/false}`
              },
              {
                type: "image_url",
                image_url: {
                  url: imageDataUrl
                }
              }
            ]
          }
        ],
        max_tokens: 500,
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        description: result.description || 'Image from document',
        relevance: result.relevance || 'Supporting visual content',
        caption: result.caption || 'Document image',
        suggestedSection: result.suggestedSection || 'Solution',
        tags: result.tags || ['content'],
        shouldInclude: result.shouldInclude !== false // Include by default if not specified
      };
      
    } catch (error) {
      console.error('Error analyzing image with OpenAI:', error);
      return {
        description: 'Image from document',
        relevance: 'Supporting visual content',
        caption: 'Document image',
        suggestedSection: 'Solution',
        tags: ['content'],
        shouldInclude: true
      };
    }
  }

  /**
   * Analyze standalone image file
   */
  async analyzeImageFile(filePath: string): Promise<ExtractedImage> {
    try {
      const imageBuffer = fs.readFileSync(filePath);
      const base64Image = imageBuffer.toString('base64');
      const mimeType = this.getMimeType(path.extname(filePath));
      const dataUrl = `data:${mimeType};base64,${base64Image}`;
      
      const analysis = await this.analyzeImageWithOpenAI(dataUrl);
      
      return {
        id: `image-${Date.now()}`,
        dataUrl,
        description: analysis.description,
        relevance: analysis.relevance,
        caption: analysis.caption,
        section: analysis.suggestedSection,
        tags: analysis.tags
      };
      
    } catch (error) {
      console.error('Error analyzing image file:', error);
      throw error;
    }
  }

  private getMimeType(extension: string): string {
    const mimeTypes: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.bmp': 'image/bmp'
    };
    
    return mimeTypes[extension.toLowerCase()] || 'image/jpeg';
  }
}