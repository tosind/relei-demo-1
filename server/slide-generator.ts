import OpenAI from "openai";
import { type Theme } from "@shared/enhanced-theme-system";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface SlideContent {
  title: string;
  content: string[];
  notes?: string;
  layout: 'title-slide' | 'content' | 'two-column' | 'image-focus' | 'chart' | 'conclusion';
  imagePrompt?: string;
  chartData?: any;
}

export interface PresentationStructure {
  title: string;
  subtitle: string;
  slides: SlideContent[];
  theme: Theme;
  metadata: {
    slideCount: number;
    estimatedDuration: string;
    targetAudience: string;
    presentationStyle: string;
  };
}

export class SlideGenerator {
  private async analyzeContent(content: any): Promise<{
    keyPoints: string[];
    structure: string;
    audience: string;
    tone: string;
  }> {
    // Handle structured content format
    let contentText = '';
    if (content?.sections && Array.isArray(content.sections)) {
      contentText = content.sections.map((s: any) => `${s.title}: ${s.content}`).join('\n\n');
    } else {
      contentText = JSON.stringify(content);
    }
    
    const prompt = `Analyze this case study content and extract:

Content: ${contentText.slice(0, 2000)}

Return JSON with:
{
  "keyPoints": ["point1", "point2", ...],
  "structure": "problem-solution|chronological|process|comparison",
  "audience": "executive|technical|general|stakeholder",
  "tone": "formal|professional|conversational|academic"
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content || '{}');
  }

  private async generateSlideContent(
    section: any,
    slideType: string,
    context: {
      theme: Theme;
      audience: string;
      tone: string;
      totalSlides: number;
      currentSlide: number;
    }
  ): Promise<SlideContent> {
    const prompt = `Create a PowerPoint slide for this case study section:

Section: ${JSON.stringify(section)}
Slide Type: ${slideType}
Audience: ${context.audience}
Tone: ${context.tone}
Theme: ${context.theme.name}
Slide ${context.currentSlide} of ${context.totalSlides}

Generate content that:
- Uses professional presentation language
- Includes 3-5 key bullet points maximum
- Suggests speaker notes
- Includes image description if visual content would help
- Adapts to the ${context.theme.name} theme style

Return JSON:
{
  "title": "Slide title",
  "content": ["bullet point 1", "bullet point 2", ...],
  "notes": "Speaker notes for this slide",
  "layout": "content|two-column|image-focus|chart",
  "imagePrompt": "Description for slide image if needed",
  "chartData": null or chart configuration
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content || '{}');
  }

  async generatePresentation(
    title: string,
    content: any,
    theme: Theme,
    template: string = 'executive-summary',
    images: any[] = []
  ): Promise<PresentationStructure> {
    try {
      // Analyze the content first
      const analysis = await this.analyzeContent(content);
      
      // Define slide structure based on template
      const slideStructures = {
        'executive-summary': [
          { type: 'title-slide', section: null },
          { type: 'overview', section: 'problem' },
          { type: 'approach', section: 'approach' },
          { type: 'solution', section: 'solution' },
          { type: 'results', section: 'results' },
          { type: 'impact', section: 'impact' },
          { type: 'lessons', section: 'learnings' },
          { type: 'next-steps', section: 'learnings' }
        ],
        'detailed-analysis': [
          { type: 'title-slide', section: null },
          { type: 'agenda', section: null },
          { type: 'problem-detail', section: 'problem' },
          { type: 'constraints', section: 'constraints' },
          { type: 'approach-strategy', section: 'approach' },
          { type: 'solution-overview', section: 'solution' },
          { type: 'implementation', section: 'implementation' },
          { type: 'results-metrics', section: 'results' },
          { type: 'impact-analysis', section: 'impact' },
          { type: 'lessons-learned', section: 'learnings' },
          { type: 'recommendations', section: 'learnings' },
          { type: 'appendix', section: null }
        ],
        'visual-story': [
          { type: 'title-slide', section: null },
          { type: 'story-intro', section: 'problem' },
          { type: 'challenge-visual', section: 'problem' },
          { type: 'journey-map', section: 'approach' },
          { type: 'solution-visual', section: 'solution' },
          { type: 'transformation', section: 'implementation' },
          { type: 'results-visual', section: 'results' },
          { type: 'impact-story', section: 'impact' },
          { type: 'future-vision', section: 'learnings' }
        ],
        'minimal-focus': [
          { type: 'title-slide', section: null },
          { type: 'challenge', section: 'problem' },
          { type: 'solution', section: 'solution' },
          { type: 'results', section: 'results' },
          { type: 'impact', section: 'impact' },
          { type: 'conclusion', section: 'learnings' }
        ]
      };

      const structure = slideStructures[template as keyof typeof slideStructures] || slideStructures['executive-summary'];
      
      // Generate slides
      const slides: SlideContent[] = [];
      
      for (let i = 0; i < structure.length; i++) {
        const slideSpec = structure[i];
        const sectionData = slideSpec.section ? content.sections?.find((s: any) => s.type === slideSpec.section || s.id === slideSpec.section) : null;
        
        if (slideSpec.type === 'title-slide') {
          slides.push({
            title: title,
            content: [`Presented by: Case Study Team`, `Date: ${new Date().toLocaleDateString()}`],
            layout: 'title-slide',
            notes: 'Welcome and introduction to the case study presentation.'
          });
        } else {
          const slideContent = await this.generateSlideContent(
            sectionData,
            slideSpec.type,
            {
              theme,
              audience: analysis.audience,
              tone: analysis.tone,
              totalSlides: structure.length,
              currentSlide: i + 1
            }
          );
          
          // Add relevant images to slides if available
          if (images.length > 0 && slideContent.layout === 'content') {
            const relevantImage = images[i % images.length];
            if (relevantImage?.dataUrl) {
              slideContent.content.push(`[IMAGE: ${relevantImage.description || 'Case study visual'}]`);
            }
          }
          
          slides.push(slideContent);
        }
      }

      return {
        title,
        subtitle: `Case Study Presentation - ${theme.name} Theme`,
        slides,
        theme,
        metadata: {
          slideCount: slides.length,
          estimatedDuration: `${Math.ceil(slides.length * 1.5)} minutes`,
          targetAudience: analysis.audience,
          presentationStyle: template
        }
      };
    } catch (error) {
      console.error('Error generating presentation:', error);
      throw new Error('Failed to generate presentation');
    }
  }

  async generateSlideImage(prompt: string, theme: Theme): Promise<string> {
    try {
      const enhancedPrompt = `Create a professional presentation slide image: ${prompt}. 
      Style: ${theme.name} theme with ${theme.colors.primary} primary color.
      Make it suitable for business presentations, clean and professional.`;

      const response = await openai.images.generate({
        model: "dall-e-3",
        prompt: enhancedPrompt,
        n: 1,
        size: "1024x1024",
        quality: "standard",
      });

      return response.data[0].url || '';
    } catch (error) {
      console.error('Error generating slide image:', error);
      return '';
    }
  }
}