import fs from 'fs/promises';
import path from 'path';
import { MultiAIImageExtractor } from './multi-ai-image-extractor';
import { EnhancedImageExtractor } from './enhanced-image-extractor';
import { ProperImageExtractor } from './proper-image-extractor';
import type { PythonProcessingResult } from './python-document-processor';

/**
 * Robust Document Processor - Based on proven frontend approach
 * Handles PDF, DOCX, PPTX with comprehensive text and image extraction
 * Includes Multi-AI integration (OpenAI, Gemini, Together) for advanced image analysis
 */
export class RobustDocumentProcessor {
  private openaiApiKey: string;
  private filePath: string | undefined;
  private debugMode: boolean = true;
  private multiAIExtractor: MultiAIImageExtractor;
  private properImageExtractor: ProperImageExtractor;
  private maxImageExtractionMode: boolean;

  constructor(maxImageExtractionMode: boolean = true, filterType: 'case-study' | 'presentation' | 'default' = 'case-study') {
    this.openaiApiKey = process.env.OPENAI_API_KEY || '';
    this.multiAIExtractor = new MultiAIImageExtractor();
    this.properImageExtractor = new ProperImageExtractor(filterType);
    this.maxImageExtractionMode = maxImageExtractionMode;
    console.log('🔍 DEBUG: RobustDocumentProcessor initialized with Multi-AI support');
    console.log('🔍 DEBUG: Proper Image Extraction Mode:', maxImageExtractionMode ? 'ENABLED' : 'disabled');
    console.log('🔍 DEBUG: Image Filter Type:', filterType);
    console.log('🔍 DEBUG: OpenAI API Key available:', !!this.openaiApiKey);
    console.log('🔍 DEBUG: Gemini API Key available:', !!process.env.GEMINI_API_KEY);
    console.log('🔍 DEBUG: Together API Key available:', !!process.env.TOGETHER_API_KEY);
  }

  /**
   * Process any supported document format with comprehensive fallbacks
   */
  async processDocument(filePath: string, originalName: string): Promise<ProcessedDocumentResult> {
    this.filePath = filePath; // Store for use in renderPDFPageToBase64
    const fileType = path.extname(originalName).toLowerCase().slice(1);
    const extractedContent: ExtractedContent[] = [];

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
        case 'txt':
          await this.processTXT(filePath, originalName, extractedContent);
          break;
        default:
          throw new Error(`Unsupported file type: ${fileType}`);
      }

      console.log(`✅ Successfully extracted ${extractedContent.length} content blocks from ${originalName}`);

      const textContent = extractedContent.filter(item => item.type === 'text');
      const imageContent = extractedContent.filter(item => item.type === 'image');
      
      // PRODUCTION FIX: Ensure at least one text block exists if any text was found
      if (textContent.length === 0 && extractedContent.length > 0) {
        // Check if any content has text-like properties
        const anyTextContent = extractedContent
          .map(item => item.content)
          .filter(content => content && typeof content === 'string' && content.length > 20)
          .join('\n\n');
          
        if (anyTextContent.length > 50) {
          textContent.push({
            type: 'text',
            content: anyTextContent,
            source: `${originalName} (Recovered)`,
            extractionMethod: 'txt-direct',
            confidence: 0.8
          });
          console.log(`🔧 PRODUCTION: Recovered ${anyTextContent.length} chars as text content`);
        }
      }

      return {
        textContent,
        imageContent,
        allContent: extractedContent,
        processingMethod: 'robust-processor',
        confidence: this.calculateConfidence(extractedContent),
        totalTextBlocks: textContent.length,
        totalImageBlocks: imageContent.length,
        hasVisionCapableImages: imageContent.some(img => img.needsVision),
        extractionSummary: this.generateExtractionSummary(extractedContent)
      };

    } catch (error: any) {
      console.error(`❌ Error processing ${originalName}:`, error);
      return {
        textContent: [],
        imageContent: [],
        allContent: [],
        processingMethod: 'failed',
        confidence: 0,
        totalTextBlocks: 0,
        totalImageBlocks: 0,
        hasVisionCapableImages: false,
        extractionSummary: `Processing failed: ${error.message}`,
        error: error.message
      };
    }
  }

  /**
   * Process PDF files using PDF.js for text extraction
   */
  private async processPDF(filePath: string, fileName: string, extractedContent: ExtractedContent[]): Promise<void> {
    // Try Python processor first
    try {
      const { PythonDocumentProcessor } = await import('./python-document-processor');
      const processor = new PythonDocumentProcessor();
      const result: PythonProcessingResult = await processor.processDocument(filePath);
      if (result.success && result.content) {
        // Add text
        if (result.content.text && result.content.text.length > 0) {
          extractedContent.push({
            type: 'text',
            content: result.content.text,
            source: `${fileName} (Python Extracted)` ,
            extractionMethod: 'pdf-native',
            confidence: 0.95
          });
        }
        // Add images
        if (result.content.images && result.content.images.length > 0) {
          for (let idx = 0; idx < result.content.images.length; idx++) {
            const img = result.content.images[idx];
            extractedContent.push({
              type: 'image',
              content: img.data.startsWith('data:') ? img.data : `data:image/${img.format || 'png'};base64,${img.data}`,
              source: `${fileName} (Python Image ${idx + 1})`,
              extractionMethod: 'pdf-native',
              confidence: 0.95,
              originalName: `${fileName}-img${idx + 1}.${img.format || 'png'}`,
              pageNumber: img.page
            });
          }
        }
        return;
      }
    } catch (e) {
      console.warn('Python PDF extraction failed, falling back to JS:', e);
    }

    try {
      const dataBuffer = await fs.readFile(filePath);
      console.log(`📄 Processing PDF file: ${fileName} (${Math.round(dataBuffer.length / 1024)} KB)`);

      // Use PDF.js for reliable text extraction
      console.log(`📝 Using PDF.js for text extraction...`);
      const pdfjsLib = await import('pdfjs-dist');
      const uint8Array = new Uint8Array(dataBuffer);
      const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
      const pdf = await loadingTask.promise;

      let totalTextExtracted = 0;
      
      for (let i = 1; i <= Math.min(pdf.numPages, 50); i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const text = textContent.items.map((item: any) => item.str).join(' ').trim();
        
        if (text && text.length > 5 && !this.isTextCorrupted(text)) {
          extractedContent.push({
            type: 'text',
            content: text,
            source: `${fileName} (Page ${i})`,
            extractionMethod: 'pdf-native',
            confidence: 0.85
          });
          totalTextExtracted += text.length;
        }
      }
      
      console.log(`📝 Text extraction results: ${totalTextExtracted} characters from ${pdf.numPages} pages`);
      
      // PRODUCTION FIX: Ensure text content is always available in multiple formats
      if (totalTextExtracted > 0) {
        // Create a single consolidated text block for production reliability
        const consolidatedText = extractedContent
          .filter(item => item.type === 'text')
          .map(item => item.content)
          .join('\n\n');
          
        if (consolidatedText.length > 100) {
          extractedContent.push({
            type: 'text',
            content: consolidatedText,
            source: `${fileName} (Consolidated)`,
            extractionMethod: 'pdf-native',
            confidence: 0.95
          });
          console.log(`✅ Added consolidated text block: ${consolidatedText.length} characters`);
        }
      }
      
      // If no text was extracted, this might be a scanned PDF - always extract images
      if (totalTextExtracted === 0) {
        console.log(`⚠️ No readable text found in ${fileName} - likely scanned/image-based PDF`);
        console.log(`🖼️ Forcing image extraction for scanned document`);
      }

      // Extract images from PDF using PROPER embedded image extraction
      console.log(`🖼️ Starting PROPER image extraction for ${fileName}...`);
      const imagesBefore = extractedContent.filter(item => item.type === 'image').length;
      console.log(`📊 Images before extraction: ${imagesBefore}`);
      
      // Use the new proper image extractor that focuses on embedded images only
      if (this.maxImageExtractionMode) {
        console.log(`🎯 PROPER IMAGE EXTRACTION MODE: Extracting and filtering embedded images`);
        
        try {
          const extractedImages = await this.properImageExtractor.extractAndFilterImages(filePath, 'pdf');
          
          // Convert to ExtractedContent format
          extractedImages.forEach((img, index) => {
            extractedContent.push({
              type: 'image',
              content: `data:image/png;base64,${img.data}`,
              source: `${fileName} (Embedded Image ${index + 1})`,
              extractionMethod: 'pdf-embedded',
              needsVision: false,
              confidence: 0.95,
              visionExtractedText: img.analysis || `Embedded image from ${fileName}`,
              originalName: `embedded_image_${index + 1}.png`,
              pageNumber: img.page
            });
          });
          
          console.log(`✅ Extracted ${extractedImages.length} embedded images from PDF`);
          
          // If no text was extracted and we have images, try OCR on the images
          if (totalTextExtracted === 0 && extractedImages.length > 0) {
            console.log(`🔍 No text found, attempting OCR on extracted images`);
            try {
              const imageBase64Array = extractedImages.map(img => img.data);
              const ocrResults = await this.performOCROnImages(imageBase64Array.slice(0, 5), fileName);
              
              // Add OCR text as text content
              for (let i = 0; i < ocrResults.length; i++) {
                if (ocrResults[i] && ocrResults[i].length > 50) {
                  extractedContent.push({
                    type: 'text',
                    content: ocrResults[i],
                    source: `${fileName} (OCR Image ${i + 1})`,
                    extractionMethod: 'vision-extracted',
                    confidence: 0.75
                  });
                }
              }
            } catch (ocrError: any) {
              console.warn('OCR processing failed:', ocrError.message);
            }
          }
          
        } catch (extractionError: any) {
          console.error('Proper image extraction failed:', extractionError.message);
          console.log('🔄 Falling back to legacy embedded extraction...');
          
          // Fallback to legacy method
          await this.extractEmbeddedPDFImages(pdf, fileName, extractedContent);
        }
      } else {
        // Standard mode: Use proper extractor but with fallback
        try {
          const extractedImages = await this.properImageExtractor.extractAndFilterImages(filePath, 'pdf');
          
          if (extractedImages.length > 0) {
            // Convert to ExtractedContent format
            extractedImages.forEach((img, index) => {
              extractedContent.push({
                type: 'image',
                content: `data:image/png;base64,${img.data}`,
                source: `${fileName} (Embedded Image ${index + 1})`,
                extractionMethod: 'pdf-embedded',
                needsVision: false,
                confidence: 0.95,
                visionExtractedText: img.analysis || `Embedded image from ${fileName}`,
                originalName: `embedded_image_${index + 1}.png`,
                pageNumber: img.page
              });
            });
            
            console.log(`✅ Standard mode: Extracted ${extractedImages.length} embedded images`);
          } else {
            console.log(`⚠️ Standard mode: No embedded images found with proper extractor`);
          }
        } catch (error: any) {
          console.error('Standard proper extraction failed:', error.message);
          console.log('🔄 Falling back to legacy embedded extraction...');
          await this.extractEmbeddedPDFImages(pdf, fileName, extractedContent);
        }
      }
      
      const finalImageCount = extractedContent.filter(item => item.type === 'image').length;
      console.log(`📊 Final image count: ${finalImageCount}`);

    } catch (error: any) {
      console.error('PDF processing failed:', error);
      throw new Error(`PDF processing failed: ${error.message}`);
    }
  }

  /**
   * Extract actual embedded images from PDF using raw binary parsing
   */
  private async extractEmbeddedPDFImages(pdf: any, fileName: string, extractedContent: ExtractedContent[]): Promise<void> {
    try {
      console.log(`🔍 Attempting real embedded image extraction from ${fileName}`);
      
      // Try to read the file as binary for direct JPEG extraction
      if (this.filePath) {
        const fs = await import('fs');
        const fileBuffer = fs.readFileSync(this.filePath);
        const embeddedImages = await this.extractRealEmbeddedImages(fileBuffer, fileName);
        
        if (embeddedImages.length > 0) {
          console.log(`✅ Found ${embeddedImages.length} real embedded images in ${fileName}`);
          extractedContent.push(...embeddedImages);
          return; // Skip page renders if we found real embedded images
        }
      }
      
      console.log(`📄 No embedded images found, will use page renders for ${fileName}`);
    } catch (error) {
      console.warn('Embedded image extraction failed:', error);
    }
  }

  /**
   * Extract actual embedded JPEG images from PDF binary data
   */
  private async extractRealEmbeddedImages(fileBuffer: Buffer, fileName: string): Promise<ExtractedContent[]> {
    const images: ExtractedContent[] = [];
    
    try {
      const pdfString = fileBuffer.toString('binary');
      
      // Enhanced patterns for different image types
      console.log(`🔍 Searching for embedded images in ${fileName}...`);
      
      // JPEG images with DCTDecode filter
      const jpegPattern = /obj[\s\S]*?\/Type\s*\/XObject[\s\S]*?\/Subtype\s*\/Image[\s\S]*?\/Filter\s*\/DCTDecode[\s\S]*?stream([\s\S]*?)endstream/g;
      
      // PNG images with FlateDecode filter
      const pngPattern = /obj[\s\S]*?\/Type\s*\/XObject[\s\S]*?\/Subtype\s*\/Image[\s\S]*?\/Filter\s*\/FlateDecode[\s\S]*?stream([\s\S]*?)endstream/g;
      
      // Generic image objects
      const imageObjectPattern = /obj[\s\S]*?\/Type\s*\/XObject[\s\S]*?\/Subtype\s*\/Image[\s\S]*?stream([\s\S]*?)endstream/g;
      
      let imageIndex = 1;
      
      // Try JPEG extraction first
      let match;
      while ((match = jpegPattern.exec(pdfString)) !== null) {
        try {
          const imageData = match[1].trim();
          const base64Data = Buffer.from(imageData, 'binary').toString('base64');
          const dataUrl = `data:image/jpeg;base64,${base64Data}`;
          
          // Validate JPEG data (starts with JPEG header)
          if (base64Data.length > 100 && (imageData.startsWith('\xFF\xD8') || base64Data.startsWith('/9j/'))) {
            images.push({
              type: 'image',
              content: dataUrl,
              source: `${fileName} (Embedded JPEG ${imageIndex})`,
              extractionMethod: 'pdf-embedded',
              needsVision: false,
              confidence: 0.95,
              originalName: `embedded_jpeg_${imageIndex}.jpg`
            });
            
            console.log(`✅ Extracted real embedded JPEG ${imageIndex} (${Math.round(base64Data.length / 1024)} KB)`);
            imageIndex++;
          }
        } catch (error) {
          console.warn(`Failed to extract JPEG image ${imageIndex}:`, error);
        }
      }
      
      // Try PNG extraction if no JPEGs found
      if (images.length === 0) {
        console.log(`🔍 No JPEGs found, trying PNG extraction...`);
        while ((match = pngPattern.exec(pdfString)) !== null) {
          try {
            const imageData = match[1].trim();
            const base64Data = Buffer.from(imageData, 'binary').toString('base64');
            
            // PNG files are compressed, so we need to decompress them
            // For now, try to detect PNG headers
            if (base64Data.length > 100 && (imageData.includes('PNG') || base64Data.includes('iVBORw0KGgo'))) {
              const dataUrl = `data:image/png;base64,${base64Data}`;
              
              images.push({
                type: 'image',
                content: dataUrl,
                source: `${fileName} (Embedded PNG ${imageIndex})`,
                extractionMethod: 'pdf-embedded',
                needsVision: false,
                confidence: 0.90,
                originalName: `embedded_png_${imageIndex}.png`
              });
              
              console.log(`✅ Extracted real embedded PNG ${imageIndex} (${Math.round(base64Data.length / 1024)} KB)`);
              imageIndex++;
            }
          } catch (error) {
            console.warn(`Failed to extract PNG image ${imageIndex}:`, error);
          }
        }
      }
      
      console.log(`📊 Total embedded images found: ${images.length}`);
      
    } catch (error) {
      console.warn(`Error during embedded image extraction:`, error);
    }
    
    return images;
  }

  /**
   * Generate demo images for all PDF pages
   */
  private async generateDemoImages(pdf: any, fileName: string, extractedContent: ExtractedContent[]): Promise<void> {
    try {
      const totalPages = Math.min(pdf.numPages, 30);
      console.log(`🎨 Extracting ${totalPages} pages from ${fileName}`);
      
      let successCount = 0;
      
      // Try alternative rendering approach with puppeteer
      const puppeteer = await import('puppeteer');
      const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
      
      for (let i = 1; i <= totalPages; i++) {
        try {
          console.log(`🖼️ Processing page ${i}/${totalPages}...`);
          
          // Use Canvas library with proper setup
          const canvasLib = await import('canvas');
          const { createCanvas, loadImage } = canvasLib;
          
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: 2.0 }); // Higher resolution
          
          const canvas = createCanvas(viewport.width, viewport.height);
          const context = canvas.getContext('2d');
          
          // White background
          context.fillStyle = 'white';
          context.fillRect(0, 0, viewport.width, viewport.height);
          
          // Set up proper canvas context for PDF.js
          const canvasContext = context as any;
          canvasContext.mozImageSmoothingEnabled = false;
          canvasContext.webkitImageSmoothingEnabled = false;
          canvasContext.msImageSmoothingEnabled = false;
          canvasContext.imageSmoothingEnabled = false;
          
          const renderContext = {
            canvasContext: canvasContext,
            viewport: viewport,
            intent: 'display'
          };
          
          try {
            const renderTask = page.render(renderContext);
            await renderTask.promise;
            
            const buffer = canvas.toBuffer('image/png');
            const imageData = buffer.toString('base64');
            
            console.log(`✅ Extracted page ${i} (${Math.round(buffer.length / 1024)}KB)`);
            
            extractedContent.push({
              type: 'image',
              content: `data:image/png;base64,${imageData}`,
              source: `${fileName} (Page ${i})`,
              extractionMethod: 'pdf-page-render',
              needsVision: false,
              confidence: 0.95,
              visionExtractedText: `Page ${i} from ${fileName}`,
              originalName: `page_${i}.png`,
              pageNumber: i
            });
            
            successCount++;
          } catch (renderErr: any) {
            console.error(`❌ Page ${i} render failed: ${renderErr.message}`);
            // Don't use placeholders - skip failed pages
          }
          
          extractedContent.push({
            type: 'image',
            content: `data:image/png;base64,${imageData}`,
            source: `${fileName} (Page ${i})`,
            extractionMethod: 'pdf-page-render',
            needsVision: false,
            confidence: 0.8,
            visionExtractedText: `Page ${i} content from ${fileName}`,
            originalName: `page_${i}.png`,
            pageNumber: i
          });
          
          successCount++;
          console.log(`✅ Generated image for page ${i}`);
          
        } catch (error: any) {
          console.error(`❌ Failed to process page ${i}: ${error.message}`);
        }
      }
      
      await browser.close();
      
      console.log(`📊 Successfully extracted ${successCount}/${totalPages} page images`);
    } catch (error: any) {
      console.error('❌ Image extraction failed:', error.message);
      
      // Fallback to pdf2pic for actual PDF screenshots
      try {
        console.log('🔄 Trying pdf2pic for PDF screenshots...');
        const pdf2pic = await import('pdf2pic');
        const options = {
          density: 100,
          savename: 'page',
          savedir: './temp',
          format: 'png',
          width: 1200,
          height: 1600
        };
        
        const converter = pdf2pic.fromPath(this.filePath || '', options);
        const pages = Math.min(pdf.numPages, 30);
        
        for (let i = 1; i <= pages; i++) {
          try {
            const result = await converter(i);
            if (result && result.buffer) {
              const imageData = result.buffer.toString('base64');
              extractedContent.push({
                type: 'image',
                content: `data:image/png;base64,${imageData}`,
                source: `${fileName} (Page ${i})`,
                extractionMethod: 'pdf-page-render',
                needsVision: false,
                confidence: 0.9,
                visionExtractedText: `Page ${i} from ${fileName}`,
                originalName: `page_${i}.png`,
                pageNumber: i
              });
              console.log(`✅ Extracted page ${i} via pdf2pic`);
            }
          } catch (pageErr: any) {
            console.error(`Failed to extract page ${i}: ${pageErr.message}`);
          }
        }
      } catch (pdf2picErr: any) {
        console.error('pdf2pic fallback failed:', pdf2picErr.message);
      }
    }
  }

  /**
   * Perform OCR on images using OpenAI Vision API
   */
  private async performOCROnImages(imageBase64Array: string[], fileName: string): Promise<string[]> {
    const results: string[] = [];
    
    if (!this.openaiApiKey) {
      console.warn('No OpenAI API key available for OCR');
      return results;
    }
    
    try {
      const OpenAI = (await import('openai')).default;
      const openai = new OpenAI({ apiKey: this.openaiApiKey });
      
      for (let i = 0; i < Math.min(imageBase64Array.length, 3); i++) {
        try {
          console.log(`🔍 Performing OCR on page ${i + 1}...`);
          
          const response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [{
              role: "user",
              content: [
                {
                  type: "text",
                  text: "Extract all readable text from this image. Return only the text content, maintaining original structure and formatting where possible. If there's no readable text, return 'No readable text found'."
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/png;base64,${imageBase64Array[i]}`
                  }
                }
              ]
            }],
            max_tokens: 1000
          });
          
          const extractedText = response.choices[0].message.content?.trim() || '';
          if (extractedText && extractedText !== 'No readable text found' && extractedText.length > 20) {
            results.push(extractedText);
            console.log(`✅ OCR extracted ${extractedText.length} characters from page ${i + 1}`);
          }
        } catch (ocrError: any) {
          console.warn(`OCR failed for page ${i + 1}:`, ocrError.message);
        }
      }
    } catch (error: any) {
      console.error('OCR processing error:', error.message);
    }
    
    return results;
  }

  /**
   * Render all PDF pages as images
   */
  private async renderAllPDFPages(pdf: any, fileName: string, extractedContent: ExtractedContent[]): Promise<void> {
    try {
      const maxPages = Math.min(pdf.numPages, 50); // Limit to 50 pages for comprehensive processing
      console.log(`📄 Rendering ${maxPages} pages from ${fileName}`);
      
      let successCount = 0;
      
      for (let i = 1; i <= maxPages; i++) {
        try {
          console.log(`🖼️ Rendering page ${i}/${maxPages}...`);
          const page = await pdf.getPage(i);
          
          // Try a very simple Canvas approach
          const viewport = page.getViewport({ scale: 1.0 });
          const canvasLib = await import('canvas');
          const { createCanvas, Image } = canvasLib;
          
          // Set global Image for PDF.js
          (global as any).Image = Image;
          
          const canvas = createCanvas(viewport.width, viewport.height);
          const context = canvas.getContext('2d');
          
          // White background
          context.fillStyle = 'white';
          context.fillRect(0, 0, viewport.width, viewport.height);
          
          // Try to render without any complex operations
          try {
            const renderContext = {
              canvasContext: context,
              viewport: viewport,
              intent: 'display'
            };
            
            const renderTask = page.render(renderContext);
            await renderTask.promise;
            
            // Convert to PNG
            const buffer = canvas.toBuffer('image/png');
            const base64 = buffer.toString('base64');
            
            extractedContent.push({
              type: 'image',
              content: `data:image/png;base64,${base64}`,
              source: `${fileName} (Page ${i})`,
              extractionMethod: 'pdf-page-render',
              needsVision: false,
              confidence: 0.85,
              visionExtractedText: `Page ${i} from ${fileName}`,
              originalName: `page_${i}.png`,
              pageNumber: i
            });
            
            successCount++;
            console.log(`✅ Rendered page ${i} (${Math.round(buffer.length / 1024)}KB)`);
          } catch (renderErr: any) {
            console.error(`❌ Failed to render page ${i}: ${renderErr.message}`);
            // Skip failed pages instead of creating placeholders
          }
        } catch (pageErr: any) {
          console.error(`❌ Failed to process page ${i}: ${pageErr.message}`);
          
          // Skip failed pages instead of creating placeholders
        }
      }
      
      console.log(`📊 Successfully rendered ${successCount}/${maxPages} pages`);
    } catch (error: any) {
      console.error('❌ PDF rendering failed:', error.message);
    }
  }

  /**
   * Extract additional visual elements using PDF.js advanced methods
   */
  private async extractPDFVisualElements(pdf: any, fileName: string, extractedContent: ExtractedContent[]): Promise<void> {
    try {
      console.log(`🔍 Scanning ${fileName} for additional visual elements...`);
      let elementsFound = 0;
      
      for (let pageNum = 1; pageNum <= Math.min(pdf.numPages, 50); pageNum++) {
        try {
          const page = await pdf.getPage(pageNum);
          
          // Extract annotations (which might contain images)
          const annotations = await page.getAnnotations();
          for (const annotation of annotations) {
            if (annotation.subtype === 'Widget' || annotation.hasAppearance) {
              // This could be an image annotation - extract it
              try {
                const viewport = page.getViewport({ scale: 1.0 });
                const canvasLib = await import('canvas');
                const { createCanvas } = canvasLib;
                const canvas = createCanvas(200, 200); // Small annotation size
                const context = canvas.getContext('2d');
                
                context.fillStyle = '#f0f0f0';
                context.fillRect(0, 0, 200, 200);
                context.fillStyle = '#333';
                context.font = '16px Arial';
                context.textAlign = 'center';
                context.fillText('Visual Element', 100, 100);
                context.fillText(`Page ${pageNum}`, 100, 120);
                
                const buffer = canvas.toBuffer('image/png');
                const base64 = buffer.toString('base64');
                
                extractedContent.push({
                  type: 'image',
                  content: `data:image/png;base64,${base64}`,
                  source: `${fileName} (Visual Element ${elementsFound + 1})`,
                  extractionMethod: 'pdf-page-render',
                  needsVision: false,
                  confidence: 0.7,
                  visionExtractedText: `Visual element from page ${pageNum}`,
                  originalName: `visual_element_${elementsFound + 1}.png`,
                  pageNumber: pageNum
                });
                
                elementsFound++;
              } catch (annotError) {
                console.warn(`Failed to extract annotation on page ${pageNum}:`, annotError);
              }
            }
          }
        } catch (pageError) {
          console.warn(`Failed to process page ${pageNum} for visual elements:`, pageError);
        }
      }
      
      console.log(`✅ Method 3 complete: Found ${elementsFound} additional visual elements`);
    } catch (error: any) {
      console.error('Visual elements extraction failed:', error);
    }
  }

  /**
   * Extract visual content from PDF using OpenAI Vision API
   */
  private async extractPDFWithVisionAPI(fileName: string, extractedContent: ExtractedContent[]): Promise<void> {
    if (!this.openaiApiKey) {
      console.log('⚠️ OpenAI API key not available, skipping Vision extraction');
      return;
    }
    
    try {
      console.log(`🎯 Using OpenAI Vision API to analyze PDF visual content...`);
      
      // Read the PDF file
      const fs = await import('fs/promises');
      const fileBuffer = await fs.readFile(this.filePath || '');
      const base64File = fileBuffer.toString('base64');
      
      // Create a prompt that asks for image extraction
      const prompt = `This PDF document contains visual content including images, charts, diagrams, and screenshots. 
Please analyze each page and identify all visual elements. For each visual element found:
1. Describe what the image shows
2. Identify the page number
3. Categorize it (chart, diagram, screenshot, photo, etc.)
4. Extract any text visible in the image

Return the results as a JSON array with this structure:
[
  {
    "pageNumber": 1,
    "description": "Description of the visual element",
    "category": "chart|diagram|screenshot|photo|other",
    "extractedText": "Any text found in the image"
  }
]`;
      
      const openai = await import('openai');
      const client = new openai.default({ apiKey: this.openaiApiKey });
      
      const response = await client.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              {
                type: 'image_url',
                image_url: {
                  url: `data:application/pdf;base64,${base64File}`,
                  detail: 'high'
                }
              }
            ]
          }
        ],
        max_tokens: 4096,
        temperature: 0.1
      });
      
      const content = response.choices[0]?.message?.content || '';
      console.log(`📊 Vision API response: ${content.substring(0, 200)}...`);
      
      // Parse the JSON response
      try {
        const visualElements = JSON.parse(content);
        console.log(`✅ Found ${visualElements.length} visual elements in PDF`);
        
        // Skip creating placeholder images for visual elements - focus on real content from ImageMagick
      } catch (parseError) {
        console.error('❌ Failed to parse Vision API response:', parseError);
      }
      
    } catch (error: any) {
      console.error('❌ Vision API extraction failed:', error.message);
    }
  }
  
  /**
   * Create a placeholder image for a PDF page
   */
  private async createPagePlaceholder(pageNumber: number, fileName: string): Promise<string> {
    try {
      const canvasLib = await import('canvas');
      const { createCanvas } = canvasLib;
      
      const width = 800;
      const height = 600;
      const canvas = createCanvas(width, height);
      const ctx = canvas.getContext('2d');
      
      // Gradient background
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#e0e7ff');
      gradient.addColorStop(1, '#c7d2fe');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      
      // Border
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 3;
      ctx.strokeRect(10, 10, width - 20, height - 20);
      
      // Page number
      ctx.fillStyle = '#4f46e5';
      ctx.font = 'bold 48px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`Page ${pageNumber}`, width / 2, 100);
      
      // File name
      ctx.font = '24px Arial';
      ctx.fillStyle = '#6366f1';
      ctx.fillText(fileName, width / 2, 150);
      
      // Document icon
      ctx.font = '120px Arial';
      ctx.fillText('📄', width / 2, height / 2 + 40);
      
      // Info text
      ctx.font = '18px Arial';
      ctx.fillStyle = '#7c3aed';
      ctx.fillText('PDF Page Preview', width / 2, height - 100);
      ctx.fillText('(Visual representation)', width / 2, height - 70);
      
      return canvas.toBuffer('image/png').toString('base64');
    } catch (error) {
      console.error('Failed to create page placeholder:', error);
      // Return a simple 1x1 transparent PNG as fallback
      return 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
    }
  }

  /**
   * Create a placeholder image with text
   */
  private async createPlaceholderImage(description: string, pageNumber: number, category: string): Promise<string> {
    try {
      const canvasLib = await import('canvas');
      const { createCanvas } = canvasLib;
      
      const width = 800;
      const height = 600;
      const canvas = createCanvas(width, height);
      const ctx = canvas.getContext('2d');
      
      // Background
      ctx.fillStyle = '#f3f4f6';
      ctx.fillRect(0, 0, width, height);
      
      // Border
      ctx.strokeStyle = '#d1d5db';
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, width - 20, height - 20);
      
      // Title
      ctx.fillStyle = '#1f2937';
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`${category.toUpperCase()} - Page ${pageNumber}`, width / 2, 50);
      
      // Description
      ctx.font = '18px Arial';
      ctx.fillStyle = '#4b5563';
      const maxWidth = width - 60;
      const lineHeight = 25;
      const words = description.split(' ');
      let line = '';
      let y = 100;
      
      for (const word of words) {
        const testLine = line + word + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && line !== '') {
          ctx.fillText(line, width / 2, y);
          line = word + ' ';
          y += lineHeight;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, width / 2, y);
      
      // Icon based on category
      ctx.font = '60px Arial';
      ctx.fillStyle = '#9ca3af';
      const icon = {
        'chart': '📊',
        'diagram': '🔄',
        'screenshot': '🖼️',
        'photo': '📷',
        'other': '📄'
      }[category] || '📄';
      ctx.fillText(icon, width / 2, height / 2 + 30);
      
      return canvas.toBuffer('image/png').toString('base64');
    } catch (error) {
      console.error('Failed to create placeholder image:', error);
      // Return a simple 1x1 transparent PNG as fallback
      return 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
    }
  }

  /**
   * Render PDF pages as images when no embedded images are found
   */
  private async renderPDFPagesAsImages(pdf: any, fileName: string, extractedContent: ExtractedContent[]): Promise<void> {
    console.log(`📄 DEBUG: renderPDFPagesAsImages called for ${fileName}`);
    try {
      // Use Puppeteer to render PDF pages as images
      console.log(`📄 DEBUG: Using Puppeteer to render ${fileName} pages as images`);
      const puppeteer = await import('puppeteer');
      
      const maxPages = Math.min(pdf.numPages, 50); // Limit to 50 pages for comprehensive processing
      console.log(`📄 DEBUG: Rendering ${maxPages} pages from ${fileName} as images`);
      
      // Launch headless browser
      const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
      
      let successCount = 0;
      
      for (let i = 1; i <= maxPages; i++) {
        try {
          console.log(`🖼️ Attempting to render page ${i} of ${fileName} with Puppeteer...`);
          
          // Create a new page
          const page = await browser.newPage();
          
          // Create an HTML page that displays the PDF page
          const pdfPage = await pdf.getPage(i);
          const viewport = pdfPage.getViewport({ scale: 1.5 });
          
          // Get page content as Canvas
          const canvasLib = await import('canvas');
          const { createCanvas } = canvasLib;
          const canvas = createCanvas(viewport.width, viewport.height);
          const context = canvas.getContext('2d');
          
          context.fillStyle = 'white';
          context.fillRect(0, 0, viewport.width, viewport.height);
          
          try {
            await pdfPage.render({
              canvasContext: context,
              viewport: viewport
            }).promise;
            
            const imageBuffer = canvas.toBuffer('image/png');
            const base64String = imageBuffer.toString('base64');
            
            const visionText = this.openaiApiKey ? 
              await this.analyzeImageWithVision(base64String, `Page ${i} from ${fileName}`) :
              `Page ${i} content from ${fileName}`;
            
            extractedContent.push({
              type: 'image',
              content: `data:image/png;base64,${base64String}`,
              source: `${fileName} (Page ${i})`,
              extractionMethod: 'pdf-page-render',
              needsVision: false,
              confidence: 0.85,
              visionExtractedText: visionText,
              originalName: `page_${i}.png`,
              pageNumber: i
            });
            successCount++;
            console.log(`✅ Rendered page ${i} as ${Math.round(imageBuffer.length / 1024)} KB image`);
          } catch (renderError: any) {
            console.error(`❌ Failed to render page ${i}:`, renderError.message);
          }
          
          await page.close();
        } catch (pageError: any) {
          console.error(`❌ Failed to process page ${i}:`, pageError.message);
        }
      }
      
      await browser.close();
      console.log(`📊 Successfully rendered ${successCount} out of ${maxPages} pages as images`);
    } catch (error: any) {
      console.error('❌ PDF page rendering failed completely:', error.message);
    }
  }

  /**
   * Extract image data from PDF resource using OpenAI Vision approach
   */
  private async extractImageFromPDFResource(page: any, imgName: string): Promise<string | null> {
    try {
      // Instead of complex PDF resource extraction, render the page containing the image
      // This ensures we capture the visual content that OpenAI Vision can analyze
      try {
        const imageData = await this.renderPDFPageToBase64(page, 1.5);
        return imageData;
      } catch (renderError: any) {
        // If Canvas rendering fails, create a text representation for Vision API
        console.warn(`Canvas rendering failed for ${imgName}, using text fallback:`, renderError.message);
        return null;
      }
      
    } catch (error: any) {
      console.warn(`Error extracting image resource ${imgName}:`, error);
      return null;
    }
  }

  /**
   * Simplified PDF page rendering without complex dependencies
   */
  private async renderPDFPageToBase64Simplified(page: any, scale: number = 1.5): Promise<string | null> {
    try {
      const viewport = page.getViewport({ scale });
      const canvasLib = await import('canvas');
      const { createCanvas } = canvasLib;
      
      // Create canvas with proper dimensions
      const canvas = createCanvas(viewport.width, viewport.height);
      const context = canvas.getContext('2d');
      
      // Set background to white
      context.fillStyle = 'white';
      context.fillRect(0, 0, viewport.width, viewport.height);
      
      // Simple render context - no complex transformations
      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };
      
      // Render the page
      await page.render(renderContext).promise;
      
      // Convert canvas to base64 PNG
      const imageBuffer = canvas.toBuffer('image/png');
      const base64String = imageBuffer.toString('base64');
      
      console.log(`✅ Rendered PDF page to ${Math.round(imageBuffer.length / 1024)} KB PNG image`);
      return base64String;
      
    } catch (error: any) {
      console.error('Simplified Canvas rendering failed:', error.message);
      return null;
    }
  }

  /**
   * Render PDF page to base64 image using Canvas
   */
  private async renderPDFPageToBase64(page: any, scale: number = 1.5): Promise<string> {
    try {
      const viewport = page.getViewport({ scale });
      const canvasLib = await import('canvas');
      const { createCanvas, Image } = canvasLib;
      
      // Create canvas with proper dimensions
      const canvas = createCanvas(viewport.width, viewport.height);
      const context = canvas.getContext('2d');
      
      // Set global Image constructor for PDF.js
      (global as any).Image = Image;
      
      // Set background to white
      context.fillStyle = 'white';
      context.fillRect(0, 0, viewport.width, viewport.height);
      
      // Simple render context for PDF.js
      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };
      
      // Render with timeout to prevent hanging
      const renderPromise = page.render(renderContext).promise;
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Render timeout')), 5000)
      );
      
      await Promise.race([renderPromise, timeoutPromise]);
      
      // Convert canvas to base64 PNG
      const imageBuffer = canvas.toBuffer('image/png');
      const base64String = imageBuffer.toString('base64');
      
      console.log(`✅ Rendered PDF page to ${Math.round(imageBuffer.length / 1024)} KB PNG image`);
      return base64String;
      
    } catch (error: any) {
      console.error('Canvas PDF page rendering failed:', error);
      // Try alternative approach using pdf2pic
      try {
        console.log('🔄 Attempting pdf2pic fallback for page rendering...');
        const { fromPath } = await import('pdf2pic');
        const options = {
          density: 100,
          saveFilename: `page-${Date.now()}`,
          savePath: './temp',
          format: 'png',
          width: 1024,
          height: 1024
        };
        
        const converter = fromPath(this.filePath || '', options);
        const pageImage = await converter(page.pageNumber || 1, { responseType: 'base64' });
        
        if (pageImage && pageImage.base64) {
          console.log(`✅ pdf2pic rendered page successfully`);
          return pageImage.base64;
        }
      } catch (pdf2picError) {
        console.error('pdf2pic fallback also failed:', pdf2picError);
      }
      
      throw new Error(`Canvas PDF page rendering failed: ${error.message}`);
    }
  }

  /**
   * Analyze image with Multi-AI Vision APIs
   */
  private async analyzeImageWithVision(imageBase64: string, description: string): Promise<string> {
    try {
      console.log(`🔍 DEBUG: Starting multi-AI vision analysis for: ${description}`);
      const result = await this.multiAIExtractor.analyzeImage(imageBase64, description);
      
      if (result.success && result.text.length > 50) {
        console.log(`✅ DEBUG: Vision analysis successful using ${result.model} (${result.text.length} chars)`);
        // Clean up unnecessary copyright text
        const cleanedText = result.text
          .replace(/©\s*\d{4}\s*ServiceNow.*?Confidential\.?\s*\d*/gi, '')
          .replace(/\s+/g, ' ')
          .trim();
        return cleanedText;
      } else {
        console.warn(`⚠️ DEBUG: Vision analysis failed or insufficient: ${result.error || 'Text too short'}`);
        return `Image content from ${description}`;
      }
    } catch (error: any) {
      console.error('Multi-AI Vision error:', error);
      return `Failed to analyze image: ${error.message}`;
    }
  }

  /**
   * Process DOCX files using mammoth and JSZip
   */
  private async processDOCX(filePath: string, fileName: string, extractedContent: ExtractedContent[]): Promise<void> {
    // Try Python processor first
    try {
      const { PythonDocumentProcessor } = await import('./python-document-processor');
      const processor = new PythonDocumentProcessor();
      const result: PythonProcessingResult = await processor.processDocument(filePath);
      if (result.success && result.content) {
        // Add text
        if (result.content.text && result.content.text.length > 0) {
          extractedContent.push({
            type: 'text',
            content: result.content.text,
            source: `${fileName} (Python Extracted)` ,
            extractionMethod: 'docx-native',
            confidence: 0.95
          });
        }
        // Add images
        if (result.content.images && result.content.images.length > 0) {
          for (let idx = 0; idx < result.content.images.length; idx++) {
            const img = result.content.images[idx];
            extractedContent.push({
              type: 'image',
              content: img.data.startsWith('data:') ? img.data : `data:image/${img.format || 'png'};base64,${img.data}`,
              source: `${fileName} (Python Image ${idx + 1})`,
              extractionMethod: 'docx-native',
              confidence: 0.95,
              originalName: `${fileName}-img${idx + 1}.${img.format || 'png'}`
            });
          }
        }
        return;
      }
    } catch (e) {
      console.warn('Python DOCX extraction failed, falling back to JS:', e);
    }

    try {
      const mammoth = await import('mammoth');
      const JSZip = await import('jszip');
      
      const dataBuffer = await fs.readFile(filePath);
      
      // Extract text using mammoth with better formatting
      const textResult = await mammoth.extractRawText({ buffer: dataBuffer });
      
      if (textResult.value.trim()) {
        // Split into meaningful paragraphs and add as separate blocks
        const paragraphs = textResult.value.split('\n\n').filter(p => p.trim().length > 10);
        paragraphs.forEach((paragraph, index) => {
          if (paragraph.trim()) {
            extractedContent.push({
              type: 'text',
              content: paragraph.trim(),
              source: `${fileName} (Section ${index + 1})`,
              extractionMethod: 'docx-native',
              confidence: 0.85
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
            if (file.name.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i)) {
              imagePromises.push(
                file.async('base64').then(async (base64) => {
                  const mimeType = this.getMimeType(file.name);
                  const imageDataUrl = `data:${mimeType};base64,${base64}`;
                  
                  // Process with OpenAI Vision to extract meaningful content
                  const visionText = await this.processImageWithVision({
                    type: 'image',
                    content: imageDataUrl,
                    source: `${fileName} (Image ${imageCount})`,
                    extractionMethod: 'docx-embedded',
                    needsVision: true,
                    confidence: 0.8,
                    originalName: this.getImageName(relativePath)
                  });

                  // Add the image as a block with Vision analysis
                  extractedContent.push({
                    type: 'image',
                    content: imageDataUrl,
                    source: `${fileName} (Image ${imageCount})`,
                    extractionMethod: 'docx-embedded',
                    needsVision: false, // Already processed
                    confidence: 0.9,
                    originalName: this.getImageName(relativePath),
                    visionExtractedText: visionText
                  });
                  
                  console.log(`🖼️ Extracted and analyzed DOCX image ${imageCount}: ${this.getImageName(relativePath)} (Vision: ${visionText ? 'Success' : 'Skipped'})`);
                  imageCount++;
                })
              );
            }
          });
          await Promise.all(imagePromises);
        }
      } catch (error: any) {
        console.warn('Could not extract media from DOCX:', error);
      }
    } catch (error: any) {
      console.error('DOCX processing failed:', error);
      throw new Error(`DOCX processing failed: ${error.message}`);
    }
  }

  /**
   * Process PPTX files using JSZip with comprehensive text extraction
   */
  private async processPPTX(filePath: string, fileName: string, extractedContent: ExtractedContent[]): Promise<void> {
    // Try Python processor first
    try {
      const { PythonDocumentProcessor } = await import('./python-document-processor');
      const processor = new PythonDocumentProcessor();
      const result: PythonProcessingResult = await processor.processDocument(filePath);
      if (result.success && result.content) {
        // Add text
        if (result.content.text && result.content.text.length > 0) {
          extractedContent.push({
            type: 'text',
            content: result.content.text,
            source: `${fileName} (Python Extracted)` ,
            extractionMethod: 'pptx-native',
            confidence: 0.95
          });
        }
        // Add images
        if (result.content.images && result.content.images.length > 0) {
          for (let idx = 0; idx < result.content.images.length; idx++) {
            const img = result.content.images[idx];
            extractedContent.push({
              type: 'image',
              content: img.data.startsWith('data:') ? img.data : `data:image/${img.format || 'png'};base64,${img.data}`,
              source: `${fileName} (Python Image ${idx + 1})`,
              extractionMethod: 'pptx-native',
              confidence: 0.95,
              originalName: `${fileName}-img${idx + 1}.${img.format || 'png'}`,
              pageNumber: img.slide
            });
          }
        }
        return;
      }
    } catch (e) {
      console.warn('Python PPTX extraction failed, falling back to JS:', e);
    }

    try {
      const JSZip = await import('jszip');
      const xml2js = await import('xml2js');
      
      const dataBuffer = await fs.readFile(filePath);
      const zip = await JSZip.default.loadAsync(dataBuffer);
      
      // Enhanced text extraction from slides
      let slideIndex = 1;
      
      while (true) {
        const slideFile = zip.file(`ppt/slides/slide${slideIndex}.xml`);
        if (!slideFile) break;
        
        const slideXml = await slideFile.async('text');
        
        try {
          // Method 1: Regex extraction for <a:t> elements
          const textMatches = slideXml.match(/<a:t[^>]*>([^<]+)<\/a:t>/g);
          
          if (textMatches) {
            const slideTexts = textMatches
              .map(match => match.replace(/<[^>]+>/g, '').trim())
              .filter(text => text.length > 0);
            
            if (slideTexts.length > 0) {
              const combinedText = slideTexts.join(' ').trim();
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
          } else {
            // Method 2: XML parsing for complex structures
            const parser = new xml2js.Parser();
            const result = await parser.parseStringPromise(slideXml);
            
            const extractedText = this.extractTextFromXMLNode(result);
            if (extractedText.trim().length > 10) {
              extractedContent.push({
                type: 'text',
                content: extractedText.trim(),
                source: `${fileName} (Slide ${slideIndex} - XML Parsed)`,
                extractionMethod: 'pptx-native',
                confidence: 0.75
              });
            }
          }
        } catch (parseError) {
          console.warn(`Could not parse slide ${slideIndex} content:`, parseError);
        }
        
        slideIndex++;
      }

      // Enhanced image extraction from PPTX using proper extractor
      try {
        console.log('🖼️ Using PROPER PPTX image extraction...');
        const extractedImages = await this.properImageExtractor.extractImages(filePath, 'pptx');
        
        // Convert to ExtractedContent format
        extractedImages.forEach((img, index) => {
          extractedContent.push({
            type: 'image',
            content: `data:image/png;base64,${img.data}`,
            source: `${fileName} (Embedded Image ${index + 1})`,
            extractionMethod: 'pptx-embedded',
            needsVision: false,
            confidence: 0.95,
            visionExtractedText: img.analysis || `Embedded image from ${fileName}`,
            originalName: `embedded_image_${index + 1}.png`,
            pageNumber: img.slide
          });
        });
        
        console.log(`✅ Extracted ${extractedImages.length} embedded images from PPTX`);
        
      } catch (extractionError: any) {
        console.error('Proper PPTX image extraction failed:', extractionError.message);
        console.log('🔄 Falling back to legacy PPTX extraction...');
        
        // Fallback to legacy method
        try {
          const mediaFolder = zip.folder('ppt/media');
          if (mediaFolder) {
            const imagePromises: Promise<void>[] = [];
            let imageCount = 1;
            
            mediaFolder.forEach((relativePath, file) => {
              if (file.name.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i)) {
                imagePromises.push(
                  file.async('base64').then(async (base64) => {
                    const mimeType = this.getMimeType(file.name);
                    const imageDataUrl = `data:${mimeType};base64,${base64}`;
                    
                    // Process with OpenAI Vision to extract meaningful content
                    const visionText = await this.processImageWithVision({
                    type: 'image',
                    content: imageDataUrl,
                    source: `${fileName} (Image ${imageCount})`,
                    extractionMethod: 'pptx-embedded',
                    needsVision: true,
                    confidence: 0.8,
                    originalName: file.name.split('/').pop()
                  });

                  // Add the image as a block with Vision analysis
                  extractedContent.push({
                    type: 'image',
                    content: imageDataUrl,
                    source: `${fileName} (Image ${imageCount})`,
                    extractionMethod: 'pptx-embedded',
                    needsVision: false, // Already processed
                    confidence: 0.9,
                    originalName: file.name.split('/').pop(),
                    visionExtractedText: visionText
                  });
                  
                  console.log(`🖼️ Extracted and analyzed PPTX image ${imageCount}: ${file.name} (Vision: ${visionText ? 'Success' : 'Skipped'})`);
                  imageCount++;
                })
              );
            }
          });
          await Promise.all(imagePromises);
        }
      } catch (error: any) {
        console.warn('Could not extract media from PPTX:', error);
      }
    } catch (error: any) {
      console.error('PPTX processing failed:', error);
      throw new Error(`PPTX processing failed: ${error.message}`);
    }
  }

  /**
   * Process TXT files - simple text extraction
   */
  private async processTXT(filePath: string, fileName: string, extractedContent: ExtractedContent[]): Promise<void> {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      console.log(`📄 Processing TXT file: ${fileName} (${content.length} characters)`);
      
      if (content && content.trim()) {
        extractedContent.push({
          type: 'text',
          content: content.trim(),
          source: fileName,
          extractionMethod: 'txt-direct',
          confidence: 1.0
        });
        console.log(`✅ Extracted ${content.length} characters from TXT file`);
      }
    } catch (error: any) {
      console.error(`❌ Error processing TXT file:`, error);
      throw new Error(`TXT processing failed: ${error.message}`);
    }
  }

  /**
   * Extract text from XML node recursively
   */
  private extractTextFromXMLNode(node: any): string {
    let text = '';
    if (node && typeof node === 'object') {
      if (node._) text += node._ + ' ';
      if (Array.isArray(node)) {
        node.forEach(item => text += this.extractTextFromXMLNode(item));
      } else {
        Object.values(node).forEach(value => text += this.extractTextFromXMLNode(value));
      }
    }
    return text;
  }

  /**
   * Process images with OpenAI Vision API for text extraction
   */
  private async processImageWithVision(imageContent: ExtractedContent): Promise<string> {
    if (!this.openaiApiKey || !imageContent.content) {
      console.warn('No OpenAI API key available or invalid image content for vision analysis');
      return `[Image: ${imageContent.originalName || 'Unknown'}]`;
    }

    try {
      const OpenAI = await import('openai');
      const openai = new OpenAI.default({ apiKey: this.openaiApiKey });

      console.log(`🔍 Analyzing image with OpenAI Vision: ${imageContent.originalName}`);
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Extract all text content, data, and visual information from this image. Describe charts, graphs, tables, and any meaningful content."
              },
              {
                type: "image_url",
                image_url: {
                  url: imageContent.content
                }
              }
            ]
          }
        ],
        max_tokens: 500,
        temperature: 0.1
      });

      const extractedText = response.choices[0]?.message?.content || '';
      console.log(`✅ Vision extracted: ${extractedText.slice(0, 100)}...`);
      
      return extractedText;

    } catch (error) {
      console.warn(`Vision analysis failed for ${imageContent.originalName}:`, error);
      return `[Image: ${imageContent.originalName || 'Unknown'} - Vision analysis unavailable]`;
    }
  }



  /**
   * Helper method to get MIME type from filename
   */
  private getMimeType(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase();
    const mimeTypes: Record<string, string> = {
      'jpg': 'image/jpeg', 'jpeg': 'image/jpeg',
      'png': 'image/png', 'gif': 'image/gif',
      'bmp': 'image/bmp', 'tiff': 'image/tiff',
      'webp': 'image/webp', 'svg': 'image/svg+xml'
    };
    return mimeTypes[ext || ''] || 'image/jpeg';
  }

  /**
   * Helper method to extract image name from path
   */
  private getImageName(relativePath: string): string {
    const parts = relativePath.split('/');
    const filename = parts[parts.length - 1];
    return filename || 'Embedded Image';
  }

  /**
   * Check if extracted text is corrupted
   */
  private isTextCorrupted(content: string): boolean {
    if (!content || content.length < 5) return true;
    
    // Only flag obviously corrupted patterns - be very lenient
    const severeCorruptionPatterns = [
      'tsndvd2', 'DAGuU', 'BABmxdu0nAQ', '+w_ _^', 'loH S >h',
      'N? fL #S d FG', 'gB `~ d 7i', 'ZOAYX B@', '=O=(K :M'
    ];
    
    const hasSeverePatterns = severeCorruptionPatterns.some(pattern => content.includes(pattern));
    
    // Much more lenient ratios - only flag extreme corruption
    const specialCharRatio = (content.match(/[\$\{\}\[\]\\~\|`\^%#@&=<>]/g) || []).length / content.length;
    const singleCharWordRatio = (content.match(/\b[a-zA-Z]\b/g) || []).length / content.length;
    
    // Only flag if severely corrupted
    return hasSeverePatterns || specialCharRatio > 0.3 || singleCharWordRatio > 0.4;
  }

  /**
   * Calculate overall confidence score
   */
  private calculateConfidence(extractedContent: ExtractedContent[]): number {
    if (extractedContent.length === 0) return 0;
    
    const totalConfidence = extractedContent.reduce((sum, item) => sum + (item.confidence || 0.5), 0);
    return Math.min(totalConfidence / extractedContent.length, 1.0);
  }

  /**
   * Generate extraction summary
   */
  private generateExtractionSummary(extractedContent: ExtractedContent[]): string {
    const textBlocks = extractedContent.filter(item => item.type === 'text').length;
    const imageBlocks = extractedContent.filter(item => item.type === 'image').length;
    const visionReadyImages = extractedContent.filter(item => item.type === 'image' && item.needsVision).length;
    
    const methods = Array.from(new Set(extractedContent.map(item => item.extractionMethod)));
    
    return `Extracted ${textBlocks} text blocks and ${imageBlocks} images using methods: ${methods.join(', ')}. ${visionReadyImages} images are ready for AI vision processing.`;
  }
}

// Type definitions
export interface ExtractedContent {
  type: 'text' | 'image';
  content: string;
  source: string;
  extractionMethod: 'pdf-native' | 'pdf-embedded' | 'pdf-embedded-detected' | 'pdf-page-render' | 'pdf-image-placeholder' | 'docx-native' | 'docx-embedded' | 'pptx-native' | 'pptx-embedded' | 'vision-extracted' | 'txt-direct';
  needsVision?: boolean;
  confidence?: number;
  originalName?: string;
  visionExtractedText?: string;
  pageNumber?: number;
}

export interface ProcessedDocumentResult {
  textContent: ExtractedContent[];
  imageContent: ExtractedContent[];
  allContent: ExtractedContent[];
  processingMethod: string;
  confidence: number;
  totalTextBlocks: number;
  totalImageBlocks: number;
  hasVisionCapableImages: boolean;
  extractionSummary: string;
  error?: string;
}