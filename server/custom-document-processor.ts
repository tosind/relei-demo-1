// Custom DocumentProcessor.ts - Your implementation adapted for our system

import * as mammoth from 'mammoth';
import * as JSZip from 'jszip';

// Dynamic PDF.js import
let pdfjsLib: any = null;

async function initPdfJs() {
  if (!pdfjsLib) {
    try {
      pdfjsLib = await import('pdfjs-dist');
      // Configure worker
      if (pdfjsLib.GlobalWorkerOptions) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdfjs-dist/build/pdf.worker.mjs';
      }
    } catch (error) {
      console.warn('PDF.js not available:', error.message);
    }
  }
  return pdfjsLib;
}

// Type definitions
export type ExtractionMethod =
  | 'pdf-text'
  | 'pdf-image'
  | 'pdf-page'
  | 'docx-text'
  | 'docx-image'
  | 'pptx-text'
  | 'pptx-image'
  | 'pptx-notes';

export interface ExtractedBlock {
  id: string;
  type: 'text' | 'image';
  content: string; // Text content or base64 data URL for images
  source: string;
  extractionMethod: ExtractionMethod;
  confidence?: number;
  needsOCR?: boolean;
}

export interface ProcessOptions {
  extractText?: boolean;
  extractImages?: boolean;
  renderPages?: boolean;
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

export class CustomDocumentProcessor {
  private defaultOptions: ProcessOptions = {
    extractText: true,
    extractImages: true,
    renderPages: true, // Enable for comparison
  };

  /**
   * Process a file and extract its content
   */
  public async processFile(
    fileBuffer: Buffer,
    fileName: string,
    options?: Partial<ProcessOptions>
  ): Promise<ExtractedBlock[]> {
    const opts = { ...this.defaultOptions, ...options };
    const ext = fileName.split('.').pop()?.toLowerCase();

    console.log(`🔧 Processing: ${fileName}, buffer: ${typeof fileBuffer}, isBuffer: ${Buffer.isBuffer(fileBuffer)}, size: ${fileBuffer?.length || 'undefined'}`);

    try {
      if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
        throw new Error(`Invalid file buffer for ${fileName}: ${typeof fileBuffer}`);
      }

      switch (ext) {
        case 'pdf':
          return this.processPDF(fileBuffer, fileName, opts);
        case 'docx':
          return this.processDOCX(fileBuffer, fileName, opts);
        case 'pptx':
          return this.processPPTX(fileBuffer, fileName, opts);
        default:
          throw new Error(`Unsupported file type: ${ext}`);
      }
    } catch (error) {
      console.error(`Error processing ${fileName}:`, error);
      throw error;
    }
  }

  /**
   * Process a PDF file - extract embedded images using raw PDF parsing
   */
  private async processPDF(
    fileBuffer: Buffer,
    fileName: string,
    options: ProcessOptions
  ): Promise<ExtractedBlock[]> {
    const blocks: ExtractedBlock[] = [];
    
    console.log(`🔧 Custom processor: Extracting embedded images from ${fileName}...`);
    
    // Extract text using simple approach first
    if (options.extractText) {
      try {
        const textContent = await this.extractTextFromPDF(fileBuffer);
        if (textContent && textContent.length > 50) {
          blocks.push({
            id: generateId(),
            type: 'text',
            content: textContent,
            source: `${fileName} (Text Extraction)`,
            extractionMethod: 'pdf-text-basic',
            confidence: 0.85,
          });
        }
      } catch (error) {
        console.warn(`Could not extract text from ${fileName}:`, error);
      }
    }
    
    // Extract embedded images using raw PDF parsing
    if (options.extractImages) {
      try {
        const embeddedImages = await this.extractEmbeddedImagesFromPDF(fileBuffer, fileName);
        blocks.push(...embeddedImages);
        console.log(`✅ Extracted ${embeddedImages.length} embedded images from ${fileName}`);
      } catch (error) {
        console.warn(`Could not extract embedded images from ${fileName}:`, error);
      }
    }
    
    console.log(`✅ Custom processor: Extracted ${blocks.length} blocks from ${fileName}`);
    return blocks;
  }

  /**
   * Extract images from a PDF page
   */
  private async extractImagesFromPDFPage(
    page: any,
    fileName: string,
    pageNum: number,
    pdfjs: any
  ): Promise<ExtractedBlock[]> {
    const images: ExtractedBlock[] = [];
    
    try {
      const ops = await page.getOperatorList();
      
      for (let i = 0; i < ops.fnArray.length; i++) {
        if (ops.fnArray[i] === pdfjs.OPS.paintImageXObject) {
          const imgName = ops.argsArray[i][0];
          
          try {
            const pageObjects = await page.objs.objs;
            
            if (pageObjects[imgName]) {
              const imgObj = pageObjects[imgName];
              
              // Simple fallback - just create a placeholder for now
              // In a real implementation, you'd need proper Canvas handling
              const placeholderData = this.createImagePlaceholder(200, 200);
              
              images.push({
                id: generateId(),
                type: 'image',
                content: placeholderData,
                source: `${fileName} (Page ${pageNum} - Embedded Image ${images.length + 1})`,
                extractionMethod: 'pdf-image',
                needsOCR: true,
              });
            }
          } catch (imgError) {
            console.warn(`Could not extract image ${imgName}:`, imgError);
          }
        }
      }
    } catch (error) {
      console.warn(`Error extracting embedded images from page ${pageNum}:`, error);
    }
    
    return images;
  }

  /**
   * Render a PDF page to an image using server-side canvas
   */
  private async renderPDFPageToImage(page: any, scale: number = 1.5): Promise<string> {
    const viewport = page.getViewport({ scale });
    
    // Use dynamic import for canvas since it might not be available
    try {
      const { createCanvas } = await import('canvas');
      const canvas = createCanvas(viewport.width, viewport.height);
      const context = canvas.getContext('2d');
      
      await page.render({
        canvasContext: context,
        viewport: viewport,
      }).promise;
      
      return canvas.toDataURL('image/png');
    } catch (canvasError) {
      console.warn('Canvas not available, creating placeholder:', canvasError);
      return this.createImagePlaceholder(viewport.width, viewport.height);
    }
  }

  /**
   * Create a simple placeholder image when canvas fails
   */
  private createImagePlaceholder(width: number, height: number, label?: string): string {
    // Create a simple SVG placeholder
    const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#f0f0f0"/>
      <text x="50%" y="50%" font-family="Arial" font-size="16" fill="#666" text-anchor="middle" dominant-baseline="middle">
        ${label || `PDF Page ${width}x${height}`}
      </text>
    </svg>`;
    
    const base64 = Buffer.from(svg).toString('base64');
    return `data:image/svg+xml;base64,${base64}`;
  }

  /**
   * Extract embedded images from PDF using raw binary parsing
   */
  private async extractEmbeddedImagesFromPDF(
    fileBuffer: Buffer,
    fileName: string
  ): Promise<ExtractedBlock[]> {
    const images: ExtractedBlock[] = [];
    
    try {
      if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
        throw new Error('Invalid file buffer for image extraction');
      }
      
      const pdfString = fileBuffer.toString('binary');
      
      // Extract JPEG images
      const jpegImages = this.extractJPEGImages(pdfString, fileName);
      images.push(...jpegImages);
      
      // Extract PNG/FlateDecode images
      const pngImages = this.extractPNGImages(pdfString, fileName);
      images.push(...pngImages);
      
      // Extract inline images
      const inlineImages = this.extractInlineImages(pdfString, fileName);
      images.push(...inlineImages);
      
      console.log(`🖼️ Embedded image extraction: ${jpegImages.length} JPEG, ${pngImages.length} PNG, ${inlineImages.length} inline`);
      
    } catch (error) {
      console.warn(`Error during embedded image extraction:`, error);
    }
    
    return images;
  }

  /**
   * Extract JPEG images from PDF
   */
  private extractJPEGImages(pdfString: string, fileName: string): ExtractedBlock[] {
    const images: ExtractedBlock[] = [];
    
    // Look for JPEG image objects
    const jpegPattern = /obj[\s\S]*?\/Type\s*\/XObject[\s\S]*?\/Subtype\s*\/Image[\s\S]*?\/Filter\s*\/DCTDecode[\s\S]*?stream([\s\S]*?)endstream/g;
    
    let match;
    let imageIndex = 1;
    
    while ((match = jpegPattern.exec(pdfString)) !== null) {
      try {
        const imageData = match[1].trim();
        
        // Convert binary string to base64
        const base64Data = Buffer.from(imageData, 'binary').toString('base64');
        const dataUrl = `data:image/jpeg;base64,${base64Data}`;
        
        images.push({
          id: generateId(),
          type: 'image',
          content: dataUrl,
          source: `${fileName} (Embedded JPEG ${imageIndex})`,
          extractionMethod: 'pdf-embedded-jpeg',
          confidence: 0.9,
        });
        
        imageIndex++;
      } catch (error) {
        console.warn(`Failed to extract JPEG image ${imageIndex}:`, error);
      }
    }
    
    return images;
  }

  /**
   * Extract PNG/FlateDecode images from PDF
   */
  private extractPNGImages(pdfString: string, fileName: string): ExtractedBlock[] {
    const images: ExtractedBlock[] = [];
    
    // Skip PNG extraction for now since FlateDecode decompression is complex
    // Let the robust processor handle page renders instead
    console.log(`📋 Skipping PNG/FlateDecode extraction - letting robust processor handle page renders`);
    
    return images;
  }

  /**
   * Extract inline images from PDF
   */
  private extractInlineImages(pdfString: string, fileName: string): ExtractedBlock[] {
    const images: ExtractedBlock[] = [];
    
    // Skip inline image extraction for now since it requires complex decompression
    // Let the robust processor handle page renders instead
    console.log(`📋 Skipping inline image extraction - letting robust processor handle page renders`);
    
    return images;
  }

  /**
   * Extract text from PDF using simple approach
   */
  private async extractTextFromPDF(fileBuffer: Buffer): Promise<string> {
    try {
      if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
        throw new Error('Invalid file buffer');
      }
      
      // Simple text extraction - look for text between BT and ET markers
      const pdfString = fileBuffer.toString('binary');
      const textPattern = /BT[\s\S]*?ET/g;
      const matches = pdfString.match(textPattern) || [];
      
      let extractedText = '';
      for (const match of matches.slice(0, 50)) { // Limit to first 50 text blocks
        // Extract text strings from the text block
        const stringPattern = /\((.*?)\)/g;
        let stringMatch;
        while ((stringMatch = stringPattern.exec(match)) !== null) {
          extractedText += stringMatch[1] + ' ';
        }
      }
      
      return extractedText.trim();
    } catch (error) {
      console.warn('Simple text extraction failed:', error);
      return '';
    }
  }

  /**
   * Process a DOCX file
   */
  private async processDOCX(
    fileBuffer: Buffer,
    fileName: string,
    options: ProcessOptions
  ): Promise<ExtractedBlock[]> {
    const blocks: ExtractedBlock[] = [];
    
    // Extract text
    if (options.extractText) {
      try {
        const result = await mammoth.extractRawText({ buffer: fileBuffer });
        const paragraphs = result.value.split('\n\n').filter(p => p.trim());
        
        paragraphs.forEach((paragraph, index) => {
          if (paragraph.trim()) {
            blocks.push({
              id: generateId(),
              type: 'text',
              content: paragraph.trim(),
              source: `${fileName} (Section ${index + 1})`,
              extractionMethod: 'docx-text',
              confidence: this.calculateTextConfidence(paragraph),
            });
          }
        });
      } catch (error) {
        console.warn('Could not extract text from DOCX:', error);
      }
    }
    
    // Extract images
    if (options.extractImages) {
      try {
        const zip = await JSZip.loadAsync(fileBuffer);
        const mediaFolder = zip.folder('word/media');
        
        if (mediaFolder) {
          const imagePromises: Promise<void>[] = [];
          let imageCount = 1;
          
          mediaFolder.forEach((relativePath, zipFile) => {
            if (zipFile.name.match(/\.(jpg|jpeg|png|gif|bmp|tiff|tif|webp|svg|emf|wmf)$/i)) {
              imagePromises.push(
                zipFile.async('base64').then(base64 => {
                  const mimeType = this.getMimeType(zipFile.name);
                  blocks.push({
                    id: generateId(),
                    type: 'image',
                    content: `data:${mimeType};base64,${base64}`,
                    source: `${fileName} (Image ${imageCount++} - ${this.getImageName(relativePath)})`,
                    extractionMethod: 'docx-image',
                    needsOCR: true,
                  });
                })
              );
            }
          });
          
          await Promise.all(imagePromises);
        }
      } catch (error) {
        console.warn('Could not extract media from DOCX:', error);
      }
    }
    
    return blocks;
  }

  /**
   * Process a PPTX file
   */
  private async processPPTX(
    fileBuffer: Buffer,
    fileName: string,
    options: ProcessOptions
  ): Promise<ExtractedBlock[]> {
    const blocks: ExtractedBlock[] = [];
    const zip = await JSZip.loadAsync(fileBuffer);
    
    // Extract text from slides
    if (options.extractText) {
      let slideIndex = 1;
      
      while (true) {
        const slideFile = zip.file(`ppt/slides/slide${slideIndex}.xml`);
        if (!slideFile) break;
        
        const slideXml = await slideFile.async('text');
        const textMatches = slideXml.match(/<a:t[^>]*>([^<]+)<\/a:t>/g);
        
        if (textMatches) {
          const slideTexts = textMatches
            .map(match => match.replace(/<[^>]+>/g, '').trim())
            .filter(text => text.length > 0);
          
          if (slideTexts.length > 0) {
            const combinedText = slideTexts.join(' ');
            if (combinedText.length > 10) {
              blocks.push({
                id: generateId(),
                type: 'text',
                content: combinedText,
                source: `${fileName} (Slide ${slideIndex})`,
                extractionMethod: 'pptx-text',
                confidence: this.calculateTextConfidence(combinedText),
              });
            }
          }
        }
        
        slideIndex++;
      }
    }
    
    // Extract images
    if (options.extractImages) {
      try {
        const mediaFolder = zip.folder('ppt/media');
        if (mediaFolder) {
          const imagePromises: Promise<void>[] = [];
          let imageCount = 1;
          
          mediaFolder.forEach((relativePath, zipFile) => {
            if (zipFile.name.match(/\.(jpg|jpeg|png|gif|bmp|tiff|tif|webp|svg|emf|wmf)$/i)) {
              imagePromises.push(
                zipFile.async('base64').then(base64 => {
                  const mimeType = this.getMimeType(zipFile.name);
                  blocks.push({
                    id: generateId(),
                    type: 'image',
                    content: `data:${mimeType};base64,${base64}`,
                    source: `${fileName} (Image ${imageCount++})`,
                    extractionMethod: 'pptx-image',
                    needsOCR: true,
                  });
                })
              );
            }
          });
          
          await Promise.all(imagePromises);
        }
      } catch (error) {
        console.warn('Could not extract media from PPTX:', error);
      }
    }
    
    return blocks;
  }

  /**
   * Calculate text confidence score based on content quality
   */
  private calculateTextConfidence(text: string): number {
    const length = text.length;
    const wordCount = text.split(/\s+/).filter(w => w.length > 0).length;
    const hasNumbers = /\d/.test(text);
    const hasPunctuation = /[.,!?;:]/.test(text);
    
    let confidence = 0.5;
    if (length > 50) confidence += 0.2;
    if (wordCount > 10) confidence += 0.1;
    if (hasNumbers) confidence += 0.1;
    if (hasPunctuation) confidence += 0.1;
    
    return Math.min(confidence, 1.0);
  }

  /**
   * Get MIME type from file extension
   */
  private getMimeType(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase();
    const mimeTypes: Record<string, string> = {
      'jpg': 'image/jpeg', 'jpeg': 'image/jpeg',
      'png': 'image/png', 'gif': 'image/gif',
      'bmp': 'image/bmp', 'tiff': 'image/tiff', 'tif': 'image/tiff',
      'webp': 'image/webp', 'svg': 'image/svg+xml',
      'emf': 'image/x-emf', 'wmf': 'image/x-wmf'
    };
    return ext && mimeTypes[ext] ? mimeTypes[ext] : 'image/jpeg';
  }

  /**
   * Get image name from path
   */
  private getImageName(relativePath: string): string {
    const parts = relativePath.split('/');
    return parts[parts.length - 1] || 'Embedded Image';
  }
}