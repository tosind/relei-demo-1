import { ExtractedImage } from './proper-image-extractor';

export interface FilterCriteria {
  minWidth: number;
  minHeight: number;
  maxAspectRatio: number;
  minBusinessRelevance: 'high' | 'medium' | 'low';
  excludeCategories: string[];
  excludeTags: string[];
  requireTags: string[];
  minTextContent: boolean;
  maxLogoProbability: number;
}

export interface FilterResult {
  accepted: ExtractedImage[];
  rejected: ExtractedImage[];
  filterStats: {
    total: number;
    accepted: number;
    rejected: number;
    reasons: Record<string, number>;
  };
}

export class SmartImageFilter {
  private defaultCriteria: FilterCriteria = {
    minWidth: 200,
    minHeight: 150,
    maxAspectRatio: 5.0, // Very wide or tall images are usually decorative
    minBusinessRelevance: 'medium',
    excludeCategories: ['logo', 'decorative'],
    excludeTags: [
      'logo', 'brand', 'watermark', 'icon', 'bullet', 'decoration',
      'header', 'footer', 'banner', 'advertisement', 'sponsor',
      'copyright', 'trademark', 'signature', 'stamp'
    ],
    requireTags: [], // Optional: require certain tags
    minTextContent: true, // Should have some text content
    maxLogoProbability: 0.3 // Maximum probability of being a logo
  };

  constructor(customCriteria?: Partial<FilterCriteria>) {
    if (customCriteria) {
      this.defaultCriteria = { ...this.defaultCriteria, ...customCriteria };
    }
  }

  /**
   * Filter images based on case study relevance
   */
  filterImagesForCaseStudy(images: ExtractedImage[]): FilterResult {
    console.log(`🔍 Filtering ${images.length} images for case study relevance...`);
    
    const accepted: ExtractedImage[] = [];
    const rejected: ExtractedImage[] = [];
    const reasons: Record<string, number> = {};

    for (const image of images) {
      const filterResult = this.evaluateImage(image);
      
      if (filterResult.accepted) {
        accepted.push(image);
      } else {
        rejected.push(image);
        reasons[filterResult.reason] = (reasons[filterResult.reason] || 0) + 1;
      }
    }

    const result: FilterResult = {
      accepted,
      rejected,
      filterStats: {
        total: images.length,
        accepted: accepted.length,
        rejected: rejected.length,
        reasons
      }
    };

    console.log(`✅ Filtering complete: ${accepted.length}/${images.length} images accepted`);
    console.log(`📊 Rejection reasons:`, reasons);

    return result;
  }

  /**
   * Evaluate a single image against filter criteria
   */
  private evaluateImage(image: ExtractedImage): { accepted: boolean; reason: string } {
    const criteria = this.defaultCriteria;

    // 1. Size-based filtering
    if (image.width && image.width < criteria.minWidth) {
      return { accepted: false, reason: 'too_small_width' };
    }
    if (image.height && image.height < criteria.minHeight) {
      return { accepted: false, reason: 'too_small_height' };
    }

    // 2. Aspect ratio filtering
    if (image.width && image.height) {
      const aspectRatio = Math.max(image.width / image.height, image.height / image.width);
      if (aspectRatio > criteria.maxAspectRatio) {
        return { accepted: false, reason: 'extreme_aspect_ratio' };
      }
    }

    // 3. Category-based filtering
    if (image.category && criteria.excludeCategories.includes(image.category)) {
      return { accepted: false, reason: `excluded_category_${image.category}` };
    }

    // 4. Tag-based filtering
    if (image.tags) {
      // Check for excluded tags
      for (const tag of image.tags) {
        if (criteria.excludeTags.some(excludeTag => 
          tag.toLowerCase().includes(excludeTag.toLowerCase())
        )) {
          return { accepted: false, reason: `excluded_tag_${tag}` };
        }
      }

      // Check for required tags (if any)
      if (criteria.requireTags.length > 0) {
        const hasRequiredTag = criteria.requireTags.some(requiredTag =>
          image.tags!.some(tag => tag.toLowerCase().includes(requiredTag.toLowerCase()))
        );
        if (!hasRequiredTag) {
          return { accepted: false, reason: 'missing_required_tag' };
        }
      }
    }

    // 5. Business relevance filtering
    if (image.businessRelevance) {
      const relevanceOrder = { 'low': 1, 'medium': 2, 'high': 3 };
      const imageRelevance = relevanceOrder[image.businessRelevance] || 0;
      const minRelevance = relevanceOrder[criteria.minBusinessRelevance] || 0;
      
      if (imageRelevance < minRelevance) {
        return { accepted: false, reason: 'low_business_relevance' };
      }
    }

    // 6. Text content requirement
    if (criteria.minTextContent && image.analysis) {
      const hasTextContent = this.hasSignificantTextContent(image.analysis);
      if (!hasTextContent) {
        return { accepted: false, reason: 'no_text_content' };
      }
    }

    // 7. Logo probability check
    if (image.analysis) {
      const logoProbability = this.calculateLogoProbability(image);
      if (logoProbability > criteria.maxLogoProbability) {
        return { accepted: false, reason: 'likely_logo' };
      }
    }

    // 8. Content quality check
    const contentQuality = this.assessContentQuality(image);
    if (contentQuality < 0.5) {
      return { accepted: false, reason: 'low_content_quality' };
    }

    return { accepted: true, reason: 'accepted' };
  }

  /**
   * Check if analysis contains significant text content
   */
  private hasSignificantTextContent(analysis: string): boolean {
    const textIndicators = [
      'text', 'content', 'data', 'chart', 'graph', 'diagram', 'table',
      'figure', 'metric', 'percentage', 'number', 'statistic',
      'title', 'heading', 'label', 'caption', 'description'
    ];

    const lowerAnalysis = analysis.toLowerCase();
    return textIndicators.some(indicator => lowerAnalysis.includes(indicator));
  }

  /**
   * Calculate probability that image is a logo
   */
  private calculateLogoProbability(image: ExtractedImage): number {
    let probability = 0;
    const analysis = image.analysis?.toLowerCase() || '';

    // Size-based logo indicators
    if (image.width && image.height) {
      const aspectRatio = image.width / image.height;
      if (aspectRatio > 0.8 && aspectRatio < 1.2) {
        probability += 0.2; // Square-ish images might be logos
      }
      if (image.width < 300 && image.height < 300) {
        probability += 0.3; // Small images are often logos
      }
    }

    // Text-based logo indicators
    const logoKeywords = [
      'logo', 'brand', 'company', 'corporate', 'trademark',
      'symbol', 'emblem', 'insignia', 'crest', 'badge'
    ];

    logoKeywords.forEach(keyword => {
      if (analysis.includes(keyword)) {
        probability += 0.4;
      }
    });

    // Category-based probability
    if (image.category === 'logo') {
      probability += 0.5;
    }

    // Tag-based probability
    if (image.tags) {
      const logoTags = ['logo', 'brand', 'watermark'];
      logoTags.forEach(tag => {
        if (image.tags!.some(t => t.toLowerCase().includes(tag))) {
          probability += 0.3;
        }
      });
    }

    return Math.min(probability, 1.0);
  }

  /**
   * Assess overall content quality for case study relevance
   */
  private assessContentQuality(image: ExtractedImage): number {
    let quality = 0.5; // Base quality
    const analysis = image.analysis?.toLowerCase() || '';

    // High-quality content indicators
    const qualityIndicators = [
      'chart', 'graph', 'diagram', 'table', 'data', 'metric',
      'analysis', 'result', 'comparison', 'trend', 'performance',
      'figure', 'illustration', 'screenshot', 'content'
    ];

    qualityIndicators.forEach(indicator => {
      if (analysis.includes(indicator)) {
        quality += 0.1;
      }
    });

    // Size-based quality (larger images often have more detail)
    if (image.width && image.height) {
      const area = image.width * image.height;
      if (area > 100000) { // 100K pixels
        quality += 0.2;
      } else if (area > 50000) { // 50K pixels
        quality += 0.1;
      }
    }

    // Business relevance boost
    if (image.businessRelevance === 'high') {
      quality += 0.2;
    } else if (image.businessRelevance === 'medium') {
      quality += 0.1;
    }

    // Category-based quality
    const categoryQuality = {
      'chart': 0.3,
      'diagram': 0.3,
      'screenshot': 0.2,
      'content': 0.2,
      'decorative': -0.3,
      'logo': -0.5
    };

    if (image.category && categoryQuality[image.category] !== undefined) {
      quality += categoryQuality[image.category];
    }

    return Math.max(0, Math.min(1, quality));
  }

  /**
   * Get detailed filtering statistics
   */
  getFilteringStats(result: FilterResult): string {
    const stats = result.filterStats;
    const acceptanceRate = ((stats.accepted / stats.total) * 100).toFixed(1);
    
    let report = `📊 Image Filtering Report\n`;
    report += `Total Images: ${stats.total}\n`;
    report += `Accepted: ${stats.accepted} (${acceptanceRate}%)\n`;
    report += `Rejected: ${stats.rejected}\n\n`;
    
    if (Object.keys(stats.reasons).length > 0) {
      report += `Rejection Reasons:\n`;
      Object.entries(stats.reasons)
        .sort(([,a], [,b]) => b - a)
        .forEach(([reason, count]) => {
          report += `  • ${reason}: ${count} images\n`;
        });
    }

    return report;
  }

  /**
   * Create a case study optimized filter
   */
  static createCaseStudyFilter(): SmartImageFilter {
    return new SmartImageFilter({
      minWidth: 300,
      minHeight: 200,
      maxAspectRatio: 4.0,
      minBusinessRelevance: 'medium',
      excludeCategories: ['logo', 'decorative'],
      excludeTags: [
        'logo', 'brand', 'watermark', 'icon', 'bullet', 'decoration',
        'header', 'footer', 'banner', 'advertisement', 'sponsor',
        'copyright', 'trademark', 'signature', 'stamp', 'qr-code'
      ],
      requireTags: [], // No specific requirements
      minTextContent: true,
      maxLogoProbability: 0.2 // Lower threshold for case studies
    });
  }

  /**
   * Create a presentation optimized filter
   */
  static createPresentationFilter(): SmartImageFilter {
    return new SmartImageFilter({
      minWidth: 400,
      minHeight: 300,
      maxAspectRatio: 3.0,
      minBusinessRelevance: 'high',
      excludeCategories: ['logo', 'decorative'],
      excludeTags: [
        'logo', 'brand', 'watermark', 'icon', 'bullet', 'decoration',
        'header', 'footer', 'banner', 'advertisement', 'sponsor'
      ],
      requireTags: ['chart', 'diagram', 'data', 'content'],
      minTextContent: true,
      maxLogoProbability: 0.1 // Very strict for presentations
    });
  }
} 