import { db } from "./db";
import { caseStudies, extractedImages } from "@shared/schema";
import { eq } from "drizzle-orm";

interface TogetherAIResponse {
  output?: {
    choices?: Array<{
      image_base64?: string;
    }>;
  };
}

export class ThumbnailGenerator {
  private togetherApiKey: string;
  private thumbnailCache: Map<number, { thumbnail: string; timestamp: number }> = new Map();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  constructor() {
    this.togetherApiKey = process.env.TOGETHER_API_KEY || '';
    if (!this.togetherApiKey) {
      console.warn('TOGETHER_API_KEY not found in environment variables');
    }
  }

  async generateCaseStudyThumbnail(caseStudyId: number): Promise<string | null> {
    try {
      console.log(`🖼️ Generating thumbnail for case study ${caseStudyId}`);

      // Check cache first
      const cached = this.thumbnailCache.get(caseStudyId);
      if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
        console.log(`⚡ Using cached thumbnail for case study ${caseStudyId}`);
        return cached.thumbnail;
      }

      // First, try to get an existing image from the case study with intelligent filtering
      const existingImages = await db
        .select()
        .from(extractedImages)
        .where(eq(extractedImages.caseStudyId, caseStudyId))
        .orderBy(extractedImages.pageNumber); // Order by page number for better selection

      if (existingImages.length > 0) {
        // Use intelligent image selection instead of just the first one
        const bestImage = this.selectBestThumbnailImage(existingImages);
        if (bestImage && bestImage.imageData && bestImage.imageData.trim()) {
          console.log(`✅ Using intelligent image selection for case study ${caseStudyId}`);
          // Ensure proper base64 format
          let thumbnailData = bestImage.imageData;
          if (!bestImage.imageData.startsWith('data:image/')) {
            thumbnailData = `data:image/png;base64,${bestImage.imageData}`;
          }
          
          // Cache the result
          this.thumbnailCache.set(caseStudyId, {
            thumbnail: thumbnailData,
            timestamp: Date.now()
          });
          
          // Store thumbnail in database immediately
          try {
            await db
              .update(caseStudies)
              .set({ thumbnail: thumbnailData })
              .where(eq(caseStudies.id, caseStudyId));
            console.log(`✅ Thumbnail stored in database for case study ${caseStudyId}`);
          } catch (dbError) {
            console.error(`❌ Failed to store thumbnail in database for case study ${caseStudyId}:`, dbError);
          }
          
          return thumbnailData;
        }
      }

      // If no suitable images exist, get case study details for document icon generation
      const [caseStudy] = await db
        .select()
        .from(caseStudies)
        .where(eq(caseStudies.id, caseStudyId));

      if (!caseStudy) {
        console.error(`❌ Case study ${caseStudyId} not found`);
        return null;
      }

      // Generate colorful document icon thumbnail
      console.log(`📄 Generating document icon thumbnail for case study: ${caseStudy.title}`);
      const documentThumbnail = this.generateDocumentThumbnail(caseStudy.title);
      
      // Cache the result
      this.thumbnailCache.set(caseStudyId, {
        thumbnail: documentThumbnail,
        timestamp: Date.now()
      });
      
      console.log(`✅ Generated document icon thumbnail for case study ${caseStudyId}`);
      return documentThumbnail;

    } catch (error) {
      console.error(`❌ Error generating thumbnail for case study ${caseStudyId}:`, error);
      return null;
    }
  }

  private async generateAIThumbnail(title: string, company?: string): Promise<string | null> {
    if (!this.togetherApiKey) {
      console.warn('Cannot generate AI thumbnail: TOGETHER_API_KEY not available');
      return null;
    }

    try {
      const prompt = this.createThumbnailPrompt(title, company);
      console.log(`🎯 AI Thumbnail Prompt: ${prompt.substring(0, 100)}...`);

      const response = await fetch('https://api.together.xyz/v1/images/generations', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.togetherApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'black-forest-labs/FLUX.1-schnell',
          prompt,
          width: 512, // Must be multiple of 16 and within valid range
          height: 384, // Must be multiple of 16 and within valid range
          steps: 4,
          n: 1,
          response_format: 'b64_json'
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Together AI API error:', response.status, errorText);
        return null;
      }

      const result = await response.json() as TogetherAIResponse;
      
      if (result.output?.choices?.[0]?.image_base64) {
        const base64Image = result.output.choices[0].image_base64;
        return `data:image/png;base64,${base64Image}`;
      }

      console.error('No image data in Together AI response');
      return null;

    } catch (error) {
      console.error('Error calling Together AI API:', error);
      return null;
    }
  }

  /**
   * Generate a colorful document icon thumbnail for case studies without images
   */
  private generateDocumentThumbnail(title: string): string {
    // Create a hash-based color selection for consistent colors per title
    const hash = this.hashString(title);
    const gradients = [
      ['#667eea', '#764ba2'], // Blue to purple
      ['#f093fb', '#f5576c'], // Pink to coral
      ['#4facfe', '#00f2fe'], // Blue to cyan
      ['#43e97b', '#38f9d7'], // Green to teal
      ['#fa709a', '#fee140'], // Pink to yellow
      ['#a8edea', '#fed6e3'], // Mint to pink
      ['#ffecd2', '#fcb69f'], // Cream to peach
      ['#667eea', '#764ba2'], // Purple gradient
      ['#ffebbf', '#f093fb'], // Yellow to pink
      ['#c1dfc4', '#deecdd']  // Light green gradient
    ];
    
    const [color1, color2] = gradients[hash % gradients.length];
    
    // Generate SVG with document icon
    const svg = `<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${color1};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${color2};stop-opacity:1" />
        </linearGradient>
        <linearGradient id="doc-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:rgba(255,255,255,0.9);stop-opacity:1" />
          <stop offset="100%" style="stop-color:rgba(255,255,255,0.7);stop-opacity:1" />
        </linearGradient>
      </defs>
      
      <!-- Background gradient -->
      <rect width="100%" height="100%" fill="url(#bg-gradient)" rx="16"/>
      
      <!-- Document icon -->
      <g transform="translate(160, 80)">
        <!-- Document base -->
        <rect x="0" y="20" width="60" height="80" fill="url(#doc-gradient)" rx="4" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
        
        <!-- Document corner fold -->
        <polygon points="45,20 60,35 45,35" fill="rgba(255,255,255,0.5)"/>
        <line x1="45" y1="20" x2="45" y2="35" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>
        <line x1="45" y1="35" x2="60" y2="35" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>
        
        <!-- Document lines -->
        <line x1="8" y1="45" x2="45" y2="45" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-linecap="round"/>
        <line x1="8" y1="55" x2="40" y2="55" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-linecap="round"/>
        <line x1="8" y1="65" x2="45" y2="65" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-linecap="round"/>
        <line x1="8" y1="75" x2="35" y2="75" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-linecap="round"/>
        <line x1="8" y1="85" x2="42" y2="85" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-linecap="round"/>
      </g>
      
      <!-- Decorative elements -->
      <circle cx="80" cy="60" r="3" fill="rgba(255,255,255,0.3)"/>
      <circle cx="320" cy="80" r="4" fill="rgba(255,255,255,0.2)"/>
      <circle cx="350" cy="200" r="5" fill="rgba(255,255,255,0.25)"/>
      <circle cx="50" cy="220" r="3" fill="rgba(255,255,255,0.3)"/>
      
      <!-- Title indicator -->
      <rect x="50" y="250" width="300" height="3" fill="rgba(255,255,255,0.4)" rx="1.5"/>
    </svg>`;
    
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
  }

  /**
   * Simple hash function for consistent color selection
   */
  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  private createThumbnailPrompt(title: string, company?: string): string {
    const cleanTitle = title.replace(/[^a-zA-Z0-9\s]/g, ' ').trim();
    const companyText = company ? ` for ${company}` : '';
    
    return `Create a professional, modern thumbnail image for a business case study titled "${cleanTitle}"${companyText}. 
    The image should be clean, minimalist, and corporate-appropriate with a modern design aesthetic. 
    Use professional colors like blue, gray, or teal. Include abstract business elements like charts, graphs, or geometric shapes. 
    No text overlay needed. The style should be suitable for a business presentation or report cover.
    High quality, professional appearance, suitable for corporate use.`;
  }

  /**
   * Intelligently select the best image for thumbnail from available images
   */
  private selectBestThumbnailImage(images: any[]): any | null {
    if (images.length === 0) return null;
    if (images.length === 1) return images[0];

    // Filter out images that are likely logos, headers, or decorative elements
    const filteredImages = images.filter(img => {
      const metadata = img.metadata || {};
      const source = metadata.source || '';
      const tags = metadata.tags || [];
      
      // Skip images that are likely logos or headers
      if (source.includes('header') || source.includes('logo') || source.includes('footer')) {
        return false;
      }
      
      // Skip images with tags indicating decorative content
      const decorativeTags = ['logo', 'header', 'footer', 'decoration', 'icon', 'watermark'];
      if (tags.some((tag: string) => decorativeTags.includes(tag.toLowerCase()))) {
        return false;
      }
      
      // Skip images from very early pages (likely headers)
      if (img.pageNumber && img.pageNumber <= 2) {
        return false;
      }
      
      return true;
    });

    // If we have filtered images, use the first one
    if (filteredImages.length > 0) {
      return filteredImages[0];
    }

    // If no filtered images, try to find images from middle pages (more likely to be content)
    const middlePageImages = images.filter(img => {
      if (!img.pageNumber) return false;
      const totalPages = Math.max(...images.map((i: any) => i.pageNumber || 1));
      const middlePage = Math.ceil(totalPages / 2);
      return Math.abs(img.pageNumber - middlePage) <= 2; // Within 2 pages of middle
    });

    if (middlePageImages.length > 0) {
      return middlePageImages[0];
    }

    // Fallback to first image that's not from page 1
    const nonFirstPageImages = images.filter(img => img.pageNumber && img.pageNumber > 1);
    if (nonFirstPageImages.length > 0) {
      return nonFirstPageImages[0];
    }

    // Last resort: use the first image
    return images[0];
  }

  /**
   * Clear the thumbnail cache for a specific case study or all cache
   */
  clearCache(caseStudyId?: number): void {
    if (caseStudyId) {
      this.thumbnailCache.delete(caseStudyId);
      console.log(`🗑️ Cleared thumbnail cache for case study ${caseStudyId}`);
    } else {
      this.thumbnailCache.clear();
      console.log(`🗑️ Cleared all thumbnail cache`);
    }
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; entries: number } {
    return {
      size: this.thumbnailCache.size,
      entries: this.thumbnailCache.size
    };
  }

  async updateAllCaseStudyThumbnails(): Promise<void> {
    try {
      console.log('🔄 Starting bulk thumbnail generation for all case studies...');

      const allCaseStudies = await db.select().from(caseStudies);
      console.log(`📊 Found ${allCaseStudies.length} case studies to process`);

      let processed = 0;
      let skipped = 0;
      let errors = 0;

      for (const caseStudy of allCaseStudies) {
        try {
          // Check if we already have a cached thumbnail
          const cached = this.thumbnailCache.get(caseStudy.id);
          if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
            console.log(`⏭️ Skipping case study ${caseStudy.id} - using cached thumbnail`);
            skipped++;
            continue;
          }

          console.log(`⏳ Processing case study ${caseStudy.id}: ${caseStudy.title}`);
          
          const thumbnail = await this.generateCaseStudyThumbnail(caseStudy.id);
          
          if (thumbnail) {
            await db
              .update(caseStudies)
              .set({ thumbnail })
              .where(eq(caseStudies.id, caseStudy.id));
            
            console.log(`✅ Updated thumbnail for case study ${caseStudy.id}`);
            processed++;
          } else {
            console.log(`⚠️ Skipped case study ${caseStudy.id} - no thumbnail generated`);
            errors++;
          }

          // Add small delay to respect API rate limits (only if using AI generation)
          if (this.togetherApiKey) {
            await new Promise(resolve => setTimeout(resolve, 500));
          }
        } catch (error) {
          console.error(`❌ Error processing case study ${caseStudy.id}:`, error);
          errors++;
        }
      }

      console.log(`🎉 Completed bulk thumbnail generation: ${processed} processed, ${skipped} skipped, ${errors} errors`);

    } catch (error) {
      console.error('❌ Error during bulk thumbnail generation:', error);
      throw error;
    }
  }
}

export const thumbnailGenerator = new ThumbnailGenerator();