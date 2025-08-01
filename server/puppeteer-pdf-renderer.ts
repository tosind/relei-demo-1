import puppeteer from 'puppeteer';
import fs from 'fs/promises';
import path from 'path';

/**
 * Puppeteer-based PDF renderer for reliable page-to-image conversion
 */
export class PuppeteerPDFRenderer {
  private debugMode: boolean = true;

  /**
   * Render PDF pages to images using Puppeteer
   */
  async renderPDFToImages(pdfPath: string): Promise<string[]> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    try {
      const page = await browser.newPage();
      const images: string[] = [];

      // Read PDF file
      const pdfBuffer = await fs.readFile(pdfPath);
      const pdfBase64 = pdfBuffer.toString('base64');
      const pdfDataUri = `data:application/pdf;base64,${pdfBase64}`;

      // Create HTML with embedded PDF.js viewer
      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
          <style>
            body { margin: 0; padding: 0; }
            #pdf-container { width: 100%; }
            .pdf-page { margin-bottom: 10px; }
            canvas { display: block; width: 100%; }
          </style>
        </head>
        <body>
          <div id="pdf-container"></div>
          <script>
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            
            async function renderPDF() {
              const pdfData = atob('${pdfBase64}');
              const pdfArray = new Uint8Array(pdfData.length);
              for (let i = 0; i < pdfData.length; i++) {
                pdfArray[i] = pdfData.charCodeAt(i);
              }
              
              const pdf = await pdfjsLib.getDocument({ data: pdfArray }).promise;
              const container = document.getElementById('pdf-container');
              
              for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
                const page = await pdf.getPage(pageNum);
                const viewport = page.getViewport({ scale: 1.5 });
                
                const canvas = document.createElement('canvas');
                canvas.className = 'pdf-page';
                canvas.setAttribute('data-page', pageNum);
                const context = canvas.getContext('2d');
                
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                
                await page.render({
                  canvasContext: context,
                  viewport: viewport
                }).promise;
                
                container.appendChild(canvas);
              }
              
              window.renderComplete = true;
            }
            
            renderPDF().catch(err => {
              console.error('Error rendering PDF:', err);
              window.renderError = err.message;
            });
          </script>
        </body>
        </html>
      `;

      // Set content and wait for rendering
      await page.setContent(html);
      
      // Wait for PDF to render
      await page.waitForFunction(() => window.renderComplete || window.renderError, {
        timeout: 30000
      });

      // Check for errors
      const renderError = await page.evaluate(() => window.renderError);
      if (renderError) {
        throw new Error(`PDF rendering failed: ${renderError}`);
      }

      // Get all rendered canvases
      const canvases = await page.$$('canvas.pdf-page');
      console.log(`🖼️ Found ${canvases.length} rendered PDF pages`);

      // Convert each canvas to base64 image
      for (let i = 0; i < canvases.length; i++) {
        const canvas = canvases[i];
        const pageNum = await canvas.evaluate(el => el.getAttribute('data-page'));
        
        const imageData = await canvas.evaluate((canvas) => {
          return canvas.toDataURL('image/png').split(',')[1];
        });

        if (imageData) {
          images.push(imageData);
          console.log(`✅ Captured page ${pageNum} as image (${Math.round(imageData.length / 1024)} KB)`);
        }
      }

      return images;

    } catch (error) {
      console.error('Puppeteer PDF rendering error:', error);
      throw error;
    } finally {
      await browser.close();
    }
  }

  /**
   * Render specific PDF page range
   */
  async renderPDFPages(pdfPath: string, startPage: number = 1, endPage?: number): Promise<string[]> {
    const allImages = await this.renderPDFToImages(pdfPath);
    
    if (endPage) {
      return allImages.slice(startPage - 1, endPage);
    } else {
      return allImages.slice(startPage - 1);
    }
  }
}