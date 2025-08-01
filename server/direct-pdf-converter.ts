import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs/promises';
import * as path from 'path';

const execAsync = promisify(exec);

export async function convertPDFToImages(pdfPath: string): Promise<string[]> {
  const images: string[] = [];
  const tempDir = path.join(process.cwd(), 'temp-pdf-images');
  
  try {
    // Create temp directory
    await fs.mkdir(tempDir, { recursive: true });
    
    console.log('🎯 Converting PDF to images using ImageMagick...');
    
    // Use ImageMagick directly to convert PDF pages with better error handling
    const outputPattern = path.join(tempDir, 'page-%03d.png');
    const command = `convert -density 150 "${pdfPath}[0-9]" -quality 90 "${outputPattern}"`;
    
    try {
      console.log(`🎯 Running ImageMagick command: ${command}`);
      const result = await execAsync(command, { timeout: 30000 }); // 30 second timeout
      console.log('✅ ImageMagick conversion completed successfully');
      if (result.stderr) {
        console.warn('ImageMagick warnings:', result.stderr);
      }
    } catch (error: any) {
      console.error('ImageMagick conversion failed:', error.message);
      
      // Try alternative approach with reduced pages
      try {
        console.log('🔄 Trying alternative ImageMagick approach...');
        const altCommand = `convert -density 100 "${pdfPath}[0-4]" -quality 80 "${outputPattern}"`;
        await execAsync(altCommand, { timeout: 20000 });
        console.log('✅ Alternative ImageMagick conversion succeeded');
      } catch (altError: any) {
        console.error('Alternative ImageMagick also failed:', altError.message);
        throw new Error(`ImageMagick conversion failed: ${error.message}`);
      }
    }
    
    // Read the generated images
    const files = await fs.readdir(tempDir);
    const imageFiles = files.filter(f => f.endsWith('.png')).sort();
    
    console.log(`📊 Found ${imageFiles.length} converted images`);
    
    for (const file of imageFiles) {
      const imagePath = path.join(tempDir, file);
      const imageBuffer = await fs.readFile(imagePath);
      const base64 = imageBuffer.toString('base64');
      images.push(base64);
    }
    
    // Clean up
    await fs.rm(tempDir, { recursive: true, force: true });
    
    return images;
  } catch (error: any) {
    console.error('Direct PDF conversion failed:', error.message);
    // Clean up on error
    try {
      await fs.rm(tempDir, { recursive: true, force: true });
    } catch {}
    return images;
  }
}