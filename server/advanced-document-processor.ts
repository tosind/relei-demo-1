import fs from 'fs';
import path from 'path';

/**
 * Advanced Document Processor - Based on proven frontend approach
 * Handles PDF, DOCX, PPTX with reliable text and image extraction
 * Includes OpenAI Vision integration for image analysis
 */
export class AdvancedDocumentProcessor {
  private openaiApiKey: string;

  constructor() {
    this.openaiApiKey = process.env.OPENAI_API_KEY || '';
  }

  /**
   * Process any supported document format
   */
  async processDocument(filePath: string, originalName: string): Promise<ProcessedDocument> {
    const fileType = path.extname(originalName).toLowerCase().slice(1);
    const extractedContent: ContentBlock[] = [];

    console.log(`🚀 Processing ${fileType.toUpperCase()} document: ${originalName}`);

    try {
      switch (fileType) {
        case 'pdf':
          await this.processPDF(filePath, originalName, extractedContent);
          break;
        case 'docx':
          await this.processDOCX(filePath, originalName, extractedContent);
          break;
        case 'pptx':
          await this.processPPTX(filePath, originalName, extractedContent);
          break;
        default:
          throw new Error(`Unsupported file type: ${fileType}`);
      }

      console.log(`✅ Extracted ${extractedContent.length} content blocks from ${originalName}`);

      return {
        textContent: extractedContent.filter(block => block.type === 'text'),
        imageContent: extractedContent.filter(block => block.type === 'image'),
        allContent: extractedContent,
        processingMethod: 'advanced-processor',
        confidence: this.calculateConfidence(extractedContent)
      };

    } catch (error) {
      console.error(`❌ Error processing ${originalName}:`, error);
      return {
        textContent: [],
        imageContent: [],
        allContent: [],
        processingMethod: 'failed',
        confidence: 0
      };
    }
  }

  /**
   * Process PDF files using pdfjs-dist (server-side version)
   */
  private async processPDF(filePath: string, fileName: string, extractedContent: ContentBlock[]): Promise<void> {
    try {
      // Import pdfjs-dist for server-side PDF processing
      const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.js');
      
      const dataBuffer = await fs.promises.readFile(filePath);
      const uint8Array = new Uint8Array(dataBuffer);
      
      const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
      const pdf = await loadingTask.promise;

      console.log(`📄 Processing PDF with ${pdf.numPages} pages`);

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        
        // Extract text using PDF.js
        const textContent = await page.getTextContent();
        const text = textContent.items.map((item: any) => item.str).join(' ').trim();
        
        // For good text extraction, use PDF text directly
        if (text && text.length > 20 && !this.isContentCorrupted(text)) {
          extractedContent.push({
            type: 'text',
            content: text,
            source: `${fileName} (Page ${i})`,
            extractionMethod: 'pdf-native',
            confidence: 0.9
          });
        } else {
          // If text extraction is poor, render page as image for Vision API
          const pageImageData = await this.renderPDFPageToBase64(page, 2.0);
          
          extractedContent.push({
            type: 'image',
            content: pageImageData,
            source: `${fileName} (Page ${i} - Full Page)`,
            extractionMethod: 'pdf-embedded',
            needsVision: true,
            confidence: 0.7
          });
        }
      }
    } catch (error) {
      console.error('PDF processing failed:', error);
      throw error;
    }
  }

  /**
   * Render PDF page to base64 image for Vision API
   */
  private async renderPDFPageToBase64(page: any, scale: number = 1.5): Promise<string> {
    try {
      // Import canvas for server-side rendering
      const { createCanvas } = await import('canvas');
      
      const viewport = page.getViewport({ scale });
      const canvas = createCanvas(viewport.width, viewport.height);
      const context = canvas.getContext('2d');

      await page.render({
        canvasContext: context,
        viewport: viewport
      }).promise;

      return canvas.toDataURL('image/png');
    } catch (error) {
      console.error('Failed to render PDF page:', error);
      return '';
    }
  }

  /**
   * Process DOCX files using mammoth
   */
  private async processDOCX(filePath: string, fileName: string, extractedContent: ContentBlock[]): Promise<void> {
    try {
      const mammoth = await import('mammoth');
      const JSZip = await import('jszip');
      
      const dataBuffer = await fs.promises.readFile(filePath);
      
      // Extract text using mammoth with better formatting
      const textResult = await mammoth.extractRawText({ buffer: dataBuffer });
      
      if (textResult.value.trim()) {
        // Split into meaningful paragraphs and add as separate blocks
        const paragraphs = textResult.value.split('\n\n').filter(p => p.trim());
        paragraphs.forEach((paragraph, index) => {
          if (paragraph.trim() && paragraph.length > 10) {
            extractedContent.push({
              type: 'text',
              content: paragraph.trim(),
              source: `${fileName} (Section ${index + 1})`,
              extractionMethod: 'docx-native',
              confidence: 0.9
            });
          }
        });
      }

      // Enhanced image extraction from DOCX
      try {
        const zip = await JSZip.default.loadAsync(dataBuffer);
        const mediaFolder = zip.folder('word/media');
        
        if (mediaFolder) {
          const imagePromises: Promise<void>[] = [];
          let imageCount = 1;
          
          mediaFolder.forEach((relativePath, file) => {
            if (file.name.match(/\.(jpg|jpeg|png|gif|bmp|tiff|webp)$/i)) {
              imagePromises.push(
                file.async('base64').then(base64 => {
                  const mimeType = this.getMimeType(file.name);
                  extractedContent.push({
                    type: 'image',
                    content: `data:${mimeType};base64,${base64}`,
                    source: `${fileName} (Image ${imageCount})`,
                    extractionMethod: 'docx-embedded',
                    needsVision: true,
                    confidence: 0.8
                  });
                  imageCount++;
                })
              );
            }
          });
          await Promise.all(imagePromises);
        }
      } catch (error) {
        console.warn('Could not extract media from DOCX:', error);
      }
    } catch (error) {
      console.error('DOCX processing failed:', error);
      throw error;
    }
  }

  /**
   * Process PPTX files using JSZip
   */
  private async processPPTX(filePath: string, fileName: string, extractedContent: ContentBlock[]): Promise<void> {
    try {
      const JSZip = await import('jszip');
      
      const dataBuffer = await fs.promises.readFile(filePath);
      const zip = await JSZip.default.loadAsync(dataBuffer);
      
      // Enhanced text extraction from slides
      let slideIndex = 1;
      
      while (true) {
        const slideFile = zip.file(`ppt/slides/slide${slideIndex}.xml`);
        if (!slideFile) break;
        
        const slideXml = await slideFile.async('text');
        
        // Extract text content with better parsing
        const textMatches = slideXml.match(/<a:t[^>]*>([^<]+)<\/a:t>/g);
        
        if (textMatches) {
          const slideTexts = textMatches
            .map(match => match.replace(/<[^>]+>/g, '').trim())
            .filter(text => text.length > 0);
          
          // Group related text elements
          if (slideTexts.length > 0) {
            const combinedText = slideTexts.join(' ');
            if (combinedText.length > 10) {
              extractedContent.push({
                type: 'text',
                content: combinedText,
                source: `${fileName} (Slide ${slideIndex})`,
                extractionMethod: 'pptx-native',
                confidence: 0.8
              });
            }
          }
        }
        
        slideIndex++;
      }

      // Enhanced image extraction from PPTX
      try {
        const mediaFolder = zip.folder('ppt/media');
        if (mediaFolder) {
          const imagePromises: Promise<void>[] = [];
          let imageCount = 1;
          
          mediaFolder.forEach((relativePath, file) => {
            if (file.name.match(/\.(jpg|jpeg|png|gif|bmp|tiff|webp|emf|wmf)$/i)) {
              imagePromises.push(
                file.async('base64').then(base64 => {
                  const mimeType = this.getMimeType(file.name);
                  extractedContent.push({
                    type: 'image',
                    content: `data:${mimeType};base64,${base64}`,
                    source: `${fileName} (Image ${imageCount})`,
                    extractionMethod: 'pptx-embedded',
                    needsVision: true,
                    confidence: 0.8
                  });
                  imageCount++;
                })
              );
            }
          });
          await Promise.all(imagePromises);
        }
      } catch (error) {
        console.warn('Could not extract media from PPTX:', error);
      }
    } catch (error) {
      console.error('PPTX processing failed:', error);
      throw error;
    }
  }

  /**
   * Process images with OpenAI Vision API
   */
  async processImageWithVision(imageContent: ContentBlock): Promise<string | null> {
    if (!this.openaiApiKey) {
      console.warn('OpenAI API key not provided for Vision processing');
      return null;
    }

    try {
      const OpenAI = await import('openai');
      const openai = new OpenAI.default({ apiKey: this.openaiApiKey });

      console.log(`🔍 Analyzing image with OpenAI Vision: ${imageContent.source}`);

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [{
          role: "user",
          content: [{
            type: "text",
            text: "Extract all text content from this image. Preserve formatting and structure. If this is a chart, diagram, or infographic, describe the key information and data points clearly."
          }, {
            type: "image_url",
            image_url: { url: imageContent.content }
          }]
        }],
        max_tokens: 1000
      });

      const extractedText = response.choices[0].message.content;
      console.log(`✅ Vision extraction successful: ${extractedText?.slice(0, 100)}...`);
      
      return extractedText;
    } catch (error) {
      console.error('OpenAI Vision API error:', error);
      return null;
    }
  }

  /**
   * Get MIME type from filename
   */
  private getMimeType(filename: string): string {
    const ext = path.extname(filename).toLowerCase().slice(1);
    const mimeTypes: { [key: string]: string } = {
      'jpg': 'image/jpeg', 'jpeg': 'image/jpeg',
      'png': 'image/png', 'gif': 'image/gif',
      'bmp': 'image/bmp', 'tiff': 'image/tiff',
      'webp': 'image/webp', 'svg': 'image/svg+xml'
    };
    return mimeTypes[ext] || 'image/jpeg';
  }

  /**
   * Check if content appears corrupted
   */
  private isContentCorrupted(content: string): boolean {
    if (!content || content.length < 20) return false;
    
    const corruptionPatterns = [
      'tsndvd2', 'DAGuU', 'BABmxdu0nAQ', '$ u}', 'dck &', 
      'D:20250727', 'Canva Canva', '+w_ _^', 'loH S >h',
      'N? fL #S d FG', 'gB `~ d 7i', 'ZOAYX B@', '=O=(K :M'
    ];
    
    const hasPatterns = corruptionPatterns.some(pattern => content.includes(pattern));
    const specialCharRatio = (content.match(/[\$\{\}\[\]\\~\|`\^%#@&=<>]/g) || []).length / content.length;
    const singleCharWordRatio = (content.match(/\b[a-zA-Z]\b/g) || []).length / content.length;
    const nonAlphaNumRatio = (content.match(/[^\w\s\.\,\!\?\;\:\-\(\)]/g) || []).length / content.length;
    
    return hasPatterns || specialCharRatio > 0.05 || singleCharWordRatio > 0.1 || nonAlphaNumRatio > 0.2;
  }

  /**
   * Calculate overall confidence score
   */
  private calculateConfidence(extractedContent: ContentBlock[]): number {
    if (extractedContent.length === 0) return 0;
    
    const totalConfidence = extractedContent.reduce((sum, block) => sum + (block.confidence || 0.5), 0);
    return Math.min(totalConfidence / extractedContent.length, 1.0);
  }
}

// Type definitions
export interface ContentBlock {
  type: 'text' | 'image';
  content: string;
  source: string;
  extractionMethod: 'pdf-native' | 'pdf-embedded' | 'docx-native' | 'docx-embedded' | 'pptx-native' | 'pptx-embedded' | 'vision-extracted';
  needsVision?: boolean;
  confidence?: number;
}

export interface ProcessedDocument {
  textContent: ContentBlock[];
  imageContent: ContentBlock[];
  allContent: ContentBlock[];
  processingMethod: string;
  confidence: number;
}