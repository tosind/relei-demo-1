import { fromPath } from 'pdf2pic';
import * as fs from 'fs/promises';
import * as path from 'path';

interface ExtractedImage {
  pageNumber: number;
  imageData: string;
  width: number;
  height: number;
}

export async function extractPDFPagesAsPNG(pdfPath: string): Promise<ExtractedImage[]> {
  const images: ExtractedImage[] = [];
  
  try {
    console.log(`🎯 Starting pdf2pic extraction for: ${pdfPath}`);
    
    // Create temporary directory for output
    const tempDir = path.join(process.cwd(), 'temp-pdf-extract');
    await fs.mkdir(tempDir, { recursive: true });
    
    const options = {
      density: 150,         // DPI - higher = better quality
      saveFilename: 'page',
      savePath: tempDir,
      format: 'png',
      width: 1600,
      height: 2200
    };
    
    const converter = fromPath(pdfPath, options);
    
    // Use a higher page count for comprehensive extraction
    const maxPages = 50;
    
    console.log(`📄 Processing ${maxPages} pages...`);
    
    // Extract each page
    for (let i = 1; i <= maxPages; i++) {
      try {
        console.log(`📸 Extracting page ${i}/${maxPages}...`);
        
        const result = await converter(i, { responseType: 'base64' });
        
        if (result && result.base64) {
          images.push({
            pageNumber: i,
            imageData: result.base64,
            width: result.width || 1600,
            height: result.height || 2200
          });
          console.log(`✅ Page ${i} extracted successfully`);
        } else {
          console.log(`⚠️ No base64 data for page ${i}, result:`, result);
        }
      } catch (pageErr) {
        console.error(`❌ Failed to extract page ${i}:`, pageErr);
      }
    }
    
    // Clean up temp directory
    await fs.rm(tempDir, { recursive: true, force: true });
    
    console.log(`✅ Extracted ${images.length} pages from PDF`);
    return images;
    
  } catch (error) {
    console.error('❌ PDF extraction failed:', error);
    return images;
  }
}