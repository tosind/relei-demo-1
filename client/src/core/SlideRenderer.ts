import { 
  EnhancedSlide, 
  RenderOptions, 
  ThemePreview, 
  PDFExportOptions, 
  ImageExportOptions,
  ExportResult
} from './types';

export class SlideRenderer {
  private defaultOptions: RenderOptions = {
    includeCSS: true,
    includeScripts: true,
    responsive: true,
    accessibility: true,
    minify: false,
    format: 'html'
  };

  /**
   * Render full presentation HTML
   */
  renderFullPresentation(
    slides: EnhancedSlide[], 
    css: string, 
    options: RenderOptions = {}
  ): string {
    const renderOptions = { ...this.defaultOptions, ...options };
    
    const slidesHTML = slides.map((slide, index) => 
      this.renderSlide(slide, index, renderOptions)
    ).join('\n');

    const scripts = renderOptions.includeScripts ? this.getRequiredScripts() : '';
    const minifiedCSS = renderOptions.minify ? this.minifyCSS(css) : css;

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI Generated Presentation</title>
  <meta name="description" content="AI-powered presentation generated with advanced layout and visual enhancements">
  
  <!-- Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Roboto:wght@300;400;500;700&display=swap" rel="stylesheet">
  
  <!-- Icons -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  
  <!-- Chart.js -->
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  
  <!-- Mermaid.js for diagrams -->
  <script src="https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js"></script>
  
  <style>
    ${minifiedCSS}
    ${this.getBaseStyles()}
    ${renderOptions.responsive ? this.getResponsiveStyles() : ''}
    ${renderOptions.accessibility ? this.getAccessibilityStyles() : ''}
  </style>
</head>
<body>
  <div class="presentation-container">
    <header class="presentation-header">
      <div class="presentation-info">
        <h1 class="presentation-title">AI Generated Presentation</h1>
        <p class="presentation-subtitle">Created with advanced AI technology</p>
      </div>
      <div class="presentation-controls">
        <button class="btn btn-primary" onclick="previousSlide()">
          <i class="fas fa-chevron-left"></i> Previous
        </button>
        <span class="slide-counter">
          <span id="current-slide">1</span> / <span id="total-slides">${slides.length}</span>
        </span>
        <button class="btn btn-primary" onclick="nextSlide()">
          Next <i class="fas fa-chevron-right"></i>
        </button>
      </div>
    </header>

    <main class="presentation-content">
      ${slidesHTML}
    </main>

    <footer class="presentation-footer">
      <div class="presentation-meta">
        <span class="generated-at">Generated on ${new Date().toLocaleDateString()}</span>
        <span class="slide-count">${slides.length} slides</span>
      </div>
      <div class="presentation-actions">
        <button class="btn btn-secondary" onclick="exportToPDF()">
          <i class="fas fa-file-pdf"></i> Export PDF
        </button>
        <button class="btn btn-secondary" onclick="fullscreenMode()">
          <i class="fas fa-expand"></i> Fullscreen
        </button>
      </div>
    </footer>
  </div>

  ${scripts}
  ${this.getPresentationScripts(slides)}
</body>
</html>
    `;
  }

  /**
   * Render individual slide
   */
  renderSlide(
    slide: EnhancedSlide, 
    index: number, 
    options: RenderOptions
  ): string {
    const slideClass = `slide slide-${index + 1}`;
    const slideId = `slide-${index + 1}`;
    
    return `
      <section class="${slideClass}" id="${slideId}" data-slide-index="${index}">
        <div class="slide-content">
          ${slide.html}
        </div>
        
        ${options.accessibility ? this.getSlideAccessibility(slide, index) : ''}
        
        <div class="slide-navigation">
          <button class="slide-nav-btn prev" onclick="goToSlide(${index})" 
                  ${index === 0 ? 'disabled' : ''}>
            <i class="fas fa-chevron-left"></i>
          </button>
          <button class="slide-nav-btn next" onclick="goToSlide(${index + 2})" 
                  ${index === slide.index ? 'disabled' : ''}>
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </section>
    `;
  }

  /**
   * Generate theme preview
   */
  generateThemePreview(theme: any, css: string): ThemePreview {
    const previewHTML = `
      <div class="theme-preview" style="
        background: ${theme.colors.background};
        color: ${theme.colors.text};
        padding: 20px;
        border-radius: 8px;
        font-family: ${theme.typography.body};
      ">
        <h1 style="
          font-family: ${theme.typography.heading};
          color: ${theme.colors.primary};
          margin-bottom: 16px;
        ">Theme Preview</h1>
        
        <p style="color: ${theme.colors.textSecondary}; margin-bottom: 16px;">
          This is a preview of how your presentation will look with this theme.
        </p>
        
        <div style="
          background: ${theme.colors.surface};
          border: 1px solid ${theme.colors.border};
          border-radius: 4px;
          padding: 12px;
          margin-bottom: 16px;
        ">
          <h3 style="color: ${theme.colors.primary}; margin-bottom: 8px;">Sample Content</h3>
          <p style="color: ${theme.colors.text}; margin-bottom: 8px;">
            This shows how text and headings will appear.
          </p>
          <button style="
            background: ${theme.colors.primary};
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
          ">Sample Button</button>
        </div>
        
        <div style="
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        ">
          <span style="
            background: ${theme.colors.primary};
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
          ">Primary</span>
          <span style="
            background: ${theme.colors.secondary};
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
          ">Secondary</span>
          <span style="
            background: ${theme.colors.accent};
            color: white;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
          ">Accent</span>
        </div>
      </div>
    `;

    return {
      html: previewHTML,
      css: css,
      colors: {
        primary: theme.colors.primary,
        secondary: theme.colors.secondary,
        accent: theme.colors.accent,
        background: theme.colors.background,
        text: theme.colors.text
      },
      typography: {
        heading: theme.typography.heading,
        body: theme.typography.body
      }
    };
  }

  /**
   * Export to PDF
   */
  async exportToPDF(
    slides: EnhancedSlide[], 
    css: string, 
    options: PDFExportOptions = {}
  ): Promise<ExportResult> {
    const pdfOptions = {
      format: 'A4',
      orientation: 'landscape',
      margins: { top: 20, right: 20, bottom: 20, left: 20 },
      quality: 'high',
      includeBackgrounds: true,
      printBackgrounds: true,
      ...options
    };

    // In a real implementation, you would use a PDF library like jsPDF or Puppeteer
    // For now, we'll return a mock result
    const pdfHTML = this.renderFullPresentation(slides, css, {
      ...this.defaultOptions,
      format: 'pdf',
      includeScripts: false
    });

    return {
      format: 'pdf',
      data: pdfHTML, // In real implementation, this would be a PDF blob
      filename: `presentation-${Date.now()}.pdf`,
      size: pdfHTML.length,
      metadata: {
        generatedAt: new Date().toISOString(),
        version: '1.0.0',
        format: 'pdf',
        options: pdfOptions
      }
    };
  }

  /**
   * Export slides as images
   */
  async exportToImages(
    slides: EnhancedSlide[], 
    css: string, 
    options: ImageExportOptions = {}
  ): Promise<ExportResult[]> {
    const imageOptions = {
      format: 'png',
      quality: 0.9,
      width: 1920,
      height: 1080,
      scale: 1,
      background: '#ffffff',
      ...options
    };

    const results: ExportResult[] = [];

    for (let i = 0; i < slides.length; i++) {
      const slide = slides[i];
      const slideHTML = this.renderSlide(slide, i, {
        ...this.defaultOptions,
        format: 'images',
        includeScripts: false
      });

      // In a real implementation, you would use html2canvas or similar
      // For now, we'll return mock results
      results.push({
        format: imageOptions.format,
        data: slideHTML, // In real implementation, this would be an image blob
        filename: `slide-${i + 1}.${imageOptions.format}`,
        size: slideHTML.length,
        metadata: {
          generatedAt: new Date().toISOString(),
          version: '1.0.0',
          format: imageOptions.format,
          slideIndex: i + 1,
          options: imageOptions
        }
      });
    }

    return results;
  }

  /**
   * Get required scripts
   */
  private getRequiredScripts(): string {
    return `
      <!-- Additional scripts can be added here -->
      <script>
        // Initialize Mermaid.js
        mermaid.initialize({
          startOnLoad: true,
          theme: 'default',
          flowchart: {
            useMaxWidth: true,
            htmlLabels: true,
            curve: 'basis'
          }
        });
      </script>
    `;
  }

  /**
   * Get presentation scripts
   */
  private getPresentationScripts(slides: EnhancedSlide[]): string {
    return `
      <script>
        let currentSlideIndex = 0;
        const totalSlides = ${slides.length};

        // Initialize presentation
        document.addEventListener('DOMContentLoaded', function() {
          showSlide(1);
          updateSlideCounter();
        });

        // Navigation functions
        function showSlide(index) {
          const slides = document.querySelectorAll('.slide');
          slides.forEach((slide, i) => {
            slide.style.display = i === index - 1 ? 'block' : 'none';
          });
          currentSlideIndex = index - 1;
          updateSlideCounter();
        }

        function nextSlide() {
          if (currentSlideIndex < totalSlides - 1) {
            showSlide(currentSlideIndex + 2);
          }
        }

        function previousSlide() {
          if (currentSlideIndex > 0) {
            showSlide(currentSlideIndex);
          }
        }

        function goToSlide(index) {
          if (index >= 1 && index <= totalSlides) {
            showSlide(index);
          }
        }

        function updateSlideCounter() {
          const currentElement = document.getElementById('current-slide');
          const totalElement = document.getElementById('total-slides');
          if (currentElement) currentElement.textContent = currentSlideIndex + 1;
          if (totalElement) totalElement.textContent = totalSlides;
        }

        // Keyboard navigation
        document.addEventListener('keydown', function(e) {
          switch(e.key) {
            case 'ArrowRight':
            case ' ':
              e.preventDefault();
              nextSlide();
              break;
            case 'ArrowLeft':
              e.preventDefault();
              previousSlide();
              break;
            case 'Home':
              e.preventDefault();
              showSlide(1);
              break;
            case 'End':
              e.preventDefault();
              showSlide(totalSlides);
              break;
            case 'f':
            case 'F':
              e.preventDefault();
              fullscreenMode();
              break;
          }
        });

        // Export functions
        function exportToPDF() {
          // In a real implementation, this would trigger PDF export
          alert('PDF export functionality would be implemented here');
        }

        function fullscreenMode() {
          const container = document.querySelector('.presentation-container');
          if (container) {
            if (document.fullscreenElement) {
              document.exitFullscreen();
            } else {
              container.requestFullscreen();
            }
          }
        }

        // Auto-advance slides (optional)
        let autoAdvanceInterval;
        function toggleAutoAdvance() {
          if (autoAdvanceInterval) {
            clearInterval(autoAdvanceInterval);
            autoAdvanceInterval = null;
          } else {
            autoAdvanceInterval = setInterval(() => {
              if (currentSlideIndex < totalSlides - 1) {
                nextSlide();
              } else {
                clearInterval(autoAdvanceInterval);
                autoAdvanceInterval = null;
              }
            }, 5000); // 5 seconds per slide
          }
        }
      </script>
    `;
  }

  /**
   * Get base styles
   */
  private getBaseStyles(): string {
    return `
      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        padding: 0;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        line-height: 1.6;
        color: #333;
        background: #f5f5f5;
      }

      .presentation-container {
        max-width: 1200px;
        margin: 0 auto;
        background: white;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        border-radius: 8px;
        overflow: hidden;
      }

      .presentation-header {
        background: #f8f9fa;
        padding: 20px;
        border-bottom: 1px solid #e9ecef;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .presentation-title {
        margin: 0;
        font-size: 1.5rem;
        font-weight: 600;
        color: #333;
      }

      .presentation-subtitle {
        margin: 5px 0 0 0;
        font-size: 0.9rem;
        color: #666;
      }

      .presentation-controls {
        display: flex;
        align-items: center;
        gap: 15px;
      }

      .btn {
        padding: 8px 16px;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-size: 0.9rem;
        font-weight: 500;
        transition: all 0.2s ease;
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      .btn-primary {
        background: #007bff;
        color: white;
      }

      .btn-primary:hover {
        background: #0056b3;
      }

      .btn-secondary {
        background: #6c757d;
        color: white;
      }

      .btn-secondary:hover {
        background: #545b62;
      }

      .slide-counter {
        font-size: 0.9rem;
        color: #666;
        font-weight: 500;
      }

      .presentation-content {
        min-height: 600px;
        position: relative;
      }

      .slide {
        display: none;
        padding: 40px;
        min-height: 600px;
        position: relative;
      }

      .slide:first-child {
        display: block;
      }

      .slide-content {
        max-width: 100%;
        margin: 0 auto;
      }

      .slide-navigation {
        position: absolute;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        gap: 10px;
      }

      .slide-nav-btn {
        background: rgba(0, 0, 0, 0.1);
        border: none;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .slide-nav-btn:hover {
        background: rgba(0, 0, 0, 0.2);
      }

      .slide-nav-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .presentation-footer {
        background: #f8f9fa;
        padding: 20px;
        border-top: 1px solid #e9ecef;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .presentation-meta {
        display: flex;
        gap: 20px;
        font-size: 0.9rem;
        color: #666;
      }

      .presentation-actions {
        display: flex;
        gap: 10px;
      }

      /* Visual elements */
      .visual-element {
        margin: 20px 0;
      }

      .image-container img {
        max-width: 100%;
        height: auto;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      }

      .chart-container {
        margin: 20px 0;
        padding: 20px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      }

      .icon-container {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;
        margin: 20px 0;
      }

      .icon-item {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        background: #f8f9fa;
        border-radius: 6px;
      }

      .icon-text {
        font-size: 0.9rem;
      }
    `;
  }

  /**
   * Get responsive styles
   */
  private getResponsiveStyles(): string {
    return `
      @media (max-width: 768px) {
        .presentation-header {
          flex-direction: column;
          gap: 15px;
          text-align: center;
        }

        .presentation-controls {
          flex-wrap: wrap;
          justify-content: center;
        }

        .slide {
          padding: 20px;
        }

        .presentation-footer {
          flex-direction: column;
          gap: 15px;
          text-align: center;
        }

        .presentation-meta {
          flex-direction: column;
          gap: 10px;
        }

        .presentation-actions {
          justify-content: center;
        }

        .btn {
          padding: 6px 12px;
          font-size: 0.8rem;
        }
      }

      @media (max-width: 480px) {
        .presentation-container {
          border-radius: 0;
          box-shadow: none;
        }

        .slide {
          padding: 15px;
        }

        .slide-navigation {
          bottom: 10px;
        }

        .slide-nav-btn {
          width: 35px;
          height: 35px;
        }
      }
    `;
  }

  /**
   * Get accessibility styles
   */
  private getAccessibilityStyles(): string {
    return `
      /* Focus indicators */
      .btn:focus,
      .slide-nav-btn:focus {
        outline: 2px solid #007bff;
        outline-offset: 2px;
      }

      /* High contrast mode support */
      @media (prefers-contrast: high) {
        .btn {
          border: 2px solid currentColor;
        }
      }

      /* Reduced motion support */
      @media (prefers-reduced-motion: reduce) {
        * {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      }

      /* Screen reader only text */
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
    `;
  }

  /**
   * Get slide accessibility features
   */
  private getSlideAccessibility(slide: EnhancedSlide, index: number): string {
    return `
      <div class="sr-only">
        <h2>Slide ${index + 1}</h2>
        ${slide.content.title ? `<h3>${slide.content.title}</h3>` : ''}
        ${slide.content.body ? `<p>${slide.content.body}</p>` : ''}
      </div>
    `;
  }

  /**
   * Minify CSS
   */
  private minifyCSS(css: string): string {
    return css
      .replace(/\/\*[\s\S]*?\*\//g, '') // Remove comments
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .replace(/\s*{\s*/g, '{') // Remove spaces around braces
      .replace(/\s*}\s*/g, '}') // Remove spaces around braces
      .replace(/\s*:\s*/g, ':') // Remove spaces around colons
      .replace(/\s*;\s*/g, ';') // Remove spaces around semicolons
      .replace(/\s*,\s*/g, ',') // Remove spaces around commas
      .trim();
  }
} 