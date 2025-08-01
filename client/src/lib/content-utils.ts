import { CaseStudy } from "../../../shared/schema";

export interface ExtractedSection {
  id: string;
  title: string;
  content: string;
  rawContent: string;
}

export interface ChartDataPoint {
  name: string;
  value: number;
}

/**
 * Extract all sections from a case study with proper content parsing
 */
export function extractCaseStudySections(caseStudy: CaseStudy): ExtractedSection[] {
  const content = caseStudy.content as any;
  const sections = content?.sections || [];
  
  return sections.map((section: any) => {
    let extractedContent = '';
    
    // Handle new structured format with blocks
    if (section.blocks && Array.isArray(section.blocks)) {
      extractedContent = section.blocks
        .filter((block: any) => block.type === 'text' || block.type === 'heading')
        .map((block: any) => block.content)
        .join(' ');
    } else if (section.content) {
      // Handle legacy format
      extractedContent = extractTextFromContent(section.content);
    }
    
    return {
      id: section.id,
      title: section.title,
      content: extractedContent,
      rawContent: section.blocks || section.content || ''
    };
  });
}

/**
 * Extract text content from a section's content (handles both JSON blocks, arrays, and plain text)
 */
export function extractTextFromContent(content: any, maxLength?: number): string {
  if (!content) return '';
  
  // If content is already an array of blocks
  if (Array.isArray(content)) {
    const text = content
      .filter(block => block.type === 'text' || block.type === 'heading')
      .map(block => block.content)
      .join(' ');
    
    if (maxLength) {
      return text.slice(0, maxLength) + (text.length > maxLength ? '...' : '');
    }
    return text;
  }
  
  // If content is a string, try to parse as JSON
  if (typeof content === 'string' && content.length > 0) {
    try {
      const blocks = JSON.parse(content);
      if (Array.isArray(blocks)) {
        const text = blocks
          .filter(block => block.type === 'text' || block.type === 'heading')
          .map(block => block.content)
          .join(' ');
        
        if (maxLength) {
          return text.slice(0, maxLength) + (text.length > maxLength ? '...' : '');
        }
        return text;
      }
    } catch (e) {
      // If not JSON, return as text with HTML tags removed
      const cleanText = content.replace(/<[^>]*>/g, '');
      if (maxLength) {
        return cleanText.slice(0, maxLength) + (cleanText.length > maxLength ? '...' : '');
      }
      return cleanText;
    }
    
    if (maxLength) {
      return content.slice(0, maxLength) + (content.length > maxLength ? '...' : '');
    }
    return content;
  }
  
  // If content is an object, try to extract meaningful text
  if (typeof content === 'object') {
    const textContent = JSON.stringify(content);
    if (maxLength) {
      return textContent.slice(0, maxLength) + (textContent.length > maxLength ? '...' : '');
    }
    return textContent;
  }
  
  return String(content);
}

/**
 * Extract HTML content from a section's content (for HTML export)
 */
export function extractHtmlFromContent(content: string): string {
  if (!content) return '';
  
  try {
    const blocks = JSON.parse(content);
    if (Array.isArray(blocks)) {
      return blocks.map(block => {
        if (block.type === 'heading') {
          return `<h3>${block.content}</h3>`;
        } else if (block.type === 'text') {
          return `<p>${block.content}</p>`;
        } else if (block.type === 'image') {
          return `<img src="${block.content}" alt="Case study image" style="max-width: 100%; height: auto; margin: 20px 0;" />`;
        } else if (block.type === 'list') {
          const listType = block.styles?.listType === 'numbered' ? 'ol' : 'ul';
          const items = block.content.split('\n').filter((item: string) => item.trim());
          const listItems = items.map((item: string) => `<li>${item.trim()}</li>`).join('');
          return `<${listType}>${listItems}</${listType}>`;
        }
        return '';
      }).join('');
    }
  } catch (e) {
    // If not JSON, treat as plain text
    return `<p>${content}</p>`;
  }
  
  return `<p>${content}</p>`;
}

/**
 * Get specific sections by ID
 */
export function getSectionById(caseStudy: CaseStudy, sectionId: string): ExtractedSection | null {
  const sections = extractCaseStudySections(caseStudy);
  return sections.find(s => s.id === sectionId) || null;
}

/**
 * Get multiple sections by IDs
 */
export function getSectionsByIds(caseStudy: CaseStudy, sectionIds: string[]): ExtractedSection[] {
  const sections = extractCaseStudySections(caseStudy);
  return sections.filter(s => sectionIds.includes(s.id));
}

/**
 * Get all available section IDs from a case study
 */
export function getAvailableSectionIds(caseStudy: CaseStudy): string[] {
  const content = caseStudy.content as any;
  const sections = content?.sections || [];
  return sections.map((s: any) => s.id);
}

/**
 * Check if a case study has structured content
 */
export function hasStructuredContent(caseStudy: CaseStudy): boolean {
  const content = caseStudy.content as any;
  const sections = content?.sections || [];
  return sections.length > 0;
}

/**
 * Get a summary of the case study content
 */
export function getCaseStudySummary(caseStudy: CaseStudy, maxLength: number = 200): string {
  const sections = extractCaseStudySections(caseStudy);
  const allContent = sections.map(s => s.content).join(' ');
  return allContent.slice(0, maxLength) + (allContent.length > maxLength ? '...' : '');
}

/**
 * Generate chart data from case study content
 */
export function generateChartDataFromContent(caseStudy: CaseStudy, sectionId: string, chartType: 'bar' | 'line' | 'pie' | 'donut' | 'area' | 'scatter' = 'bar'): ChartDataPoint[] {
  const section = getSectionById(caseStudy, sectionId);
  if (!section) {
    return generateSampleChartData(chartType);
  }

  const content = section.content;
  
  // Extract numbers from content
  const numbers = content.match(/\d+/g) || [];
  const percentages = content.match(/(\d+)%/g) || [];
  const metrics = content.match(/(\d+)\s*(?:percent|%|increase|decrease|growth|reduction)/gi) || [];
  
  let chartData: ChartDataPoint[] = [];
  
  if (numbers.length > 0) {
    // Use extracted numbers
    chartData = numbers.slice(0, 6).map((num, index) => ({
      name: `Metric ${index + 1}`,
      value: parseInt(num)
    }));
  } else if (percentages.length > 0) {
    // Use percentages
    chartData = percentages.slice(0, 6).map((percent, index) => ({
      name: `Q${index + 1}`,
      value: parseInt(percent.replace('%', ''))
    }));
  } else if (metrics.length > 0) {
    // Use metrics with labels
    chartData = metrics.slice(0, 6).map((metric, index) => {
      const num = metric.match(/\d+/)?.[0] || '0';
      return {
        name: `Period ${index + 1}`,
        value: parseInt(num)
      };
    });
  } else {
    // Fallback to sample data
    chartData = generateSampleChartData(chartType);
  }
  
  return chartData;
}

/**
 * Generate sample chart data for different chart types
 */
export function generateSampleChartData(chartType: 'bar' | 'line' | 'pie' | 'donut' | 'area' | 'scatter' = 'bar'): ChartDataPoint[] {
  switch (chartType) {
    case 'bar':
    case 'line':
    case 'area':
      return [
        { name: 'Q1', value: 85 },
        { name: 'Q2', value: 92 },
        { name: 'Q3', value: 78 },
        { name: 'Q4', value: 95 }
      ];
    case 'pie':
    case 'donut':
      return [
        { name: 'Product A', value: 35 },
        { name: 'Product B', value: 25 },
        { name: 'Product C', value: 20 },
        { name: 'Product D', value: 20 }
      ];
    case 'scatter':
      return [
        { name: 'Point 1', value: 45 },
        { name: 'Point 2', value: 67 },
        { name: 'Point 3', value: 23 },
        { name: 'Point 4', value: 89 }
      ];
    default:
      return [
        { name: 'Metric 1', value: 100 },
        { name: 'Metric 2', value: 80 },
        { name: 'Metric 3', value: 60 },
        { name: 'Metric 4', value: 40 }
      ];
  }
}

/**
 * Generate timeline data from case study content
 */
export function generateTimelineData(caseStudy: CaseStudy): string[] {
  const sections = extractCaseStudySections(caseStudy);
  const timelineEvents: string[] = [];
  
  sections.forEach(section => {
    const content = section.content;
    // Extract potential timeline events (sentences with dates or time indicators)
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 10);
    
    sentences.forEach(sentence => {
      if (sentence.match(/\d{4}|\b(?:january|february|march|april|may|june|july|august|september|october|november|december)\b/i)) {
        timelineEvents.push(sentence.trim());
      }
    });
  });
  
  // Return up to 6 timeline events, or generate sample ones
  if (timelineEvents.length > 0) {
    return timelineEvents.slice(0, 6);
  }
  
  return [
    'Project initiation and planning phase',
    'Requirements gathering and analysis',
    'Solution design and architecture',
    'Development and implementation',
    'Testing and quality assurance',
    'Deployment and go-live'
  ];
}

/**
 * Generate comparison data from case study content
 */
export function generateComparisonData(caseStudy: CaseStudy): string[] {
  const sections = extractCaseStudySections(caseStudy);
  const comparisons: string[] = [];
  
  sections.forEach(section => {
    const content = section.content;
    // Look for before/after patterns
    const beforeAfterPatterns = content.match(/(?:before|prior|initially|originally).*?(?:after|later|now|currently)/gi);
    
    if (beforeAfterPatterns) {
      beforeAfterPatterns.forEach(pattern => {
        const parts = pattern.split(/(?:after|later|now|currently)/i);
        if (parts.length >= 2) {
          const before = parts[0].replace(/(?:before|prior|initially|originally)/i, '').trim();
          const after = parts[1].trim();
          if (before && after) {
            comparisons.push(`${before} → ${after}`);
          }
        }
      });
    }
  });
  
  // Return up to 4 comparisons, or generate sample ones
  if (comparisons.length > 0) {
    return comparisons.slice(0, 4);
  }
  
  return [
    'Manual Process → Automated Workflow',
    'Paper-based → Digital System',
    '24-hour Response → 2-hour Response',
    '80% Accuracy → 98% Accuracy'
  ];
} 