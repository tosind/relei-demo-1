import { GoogleGenerativeAI } from '@google/generative-ai';

interface ContentAnalysis {
  keyThemes: string[];
  mainFindings: string[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  applications: string[];
  researchQuestions: string[];
}

export class ContentEnhancer {
  private genAI: GoogleGenerativeAI;
  private model: any;

  constructor() {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not configured');
    }
    
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
  }

  /**
   * Enhance content based on target audience and type
   */
  async enhanceContent(text: string, enhancementType: string = 'comprehensive'): Promise<string> {
    const prompts = {
      comprehensive: `
        Enhance this case study content by:
        1. Improving clarity and readability while maintaining technical accuracy
        2. Adding relevant context and background information where appropriate
        3. Strengthening the narrative flow and logical progression
        4. Highlighting key insights and takeaways more effectively
        5. Ensuring professional tone and business language
        6. Adding specific details where they would strengthen the argument
        
        Maintain the original structure and factual content. Do not add fictional data or claims.
        Focus on making the existing content more engaging and informative.
      `,
      academic: `
        Enhance this case study for academic and research purposes by:
        1. Strengthening analytical depth and critical thinking
        2. Improving methodology discussion and approach rationale
        3. Adding theoretical context where appropriate
        4. Enhancing the discussion of implications and limitations
        5. Suggesting areas for further research and analysis
        6. Using more precise academic language and terminology
        
        Maintain academic rigor and avoid overstating conclusions.
      `,
      business: `
        Enhance this case study for business audiences by:
        1. Emphasizing business implications and strategic outcomes
        2. Highlighting ROI, performance metrics, and measurable results
        3. Adding market context and competitive considerations
        4. Strengthening strategic recommendations and actionable insights
        5. Using business terminology and frameworks
        6. Focusing on practical applications and lessons learned
        
        Make the content actionable and relevant for business decision-makers.
      `,
      executive: `
        Enhance this case study for executive-level audiences by:
        1. Leading with key business outcomes and strategic impact
        2. Summarizing complex details into executive-friendly insights
        3. Highlighting strategic decisions and their rationale
        4. Emphasizing competitive advantages and market positioning
        5. Focusing on scalability and organizational implications
        6. Using high-level business language and strategic frameworks
        
        Keep content concise while maintaining strategic depth.
      `
    };

    const selectedPrompt = prompts[enhancementType as keyof typeof prompts] || prompts.comprehensive;
    const fullPrompt = `${selectedPrompt}\n\nOriginal Content:\n${text}\n\nEnhanced Content:`;

    try {
      const result = await this.model.generateContent(fullPrompt);
      return result.response.text() || text;
    } catch (error) {
      console.error('Error enhancing content:', error);
      return text; // Return original if enhancement fails
    }
  }

  /**
   * Create comprehensive analysis of case study content
   */
  async createContentAnalysis(text: string, imageCount: number = 0): Promise<ContentAnalysis> {
    const prompt = `
      Analyze this case study content and provide a comprehensive analysis.
      
      Content: ${text.substring(0, 3000)}${text.length > 3000 ? '...' : ''}
      Number of visual elements: ${imageCount}
      
      Provide analysis in the following areas:
      1. Key themes and main topics covered
      2. Primary findings and conclusions
      3. Strengths of the case study (what it does well)
      4. Areas for improvement or weaknesses
      5. Strategic recommendations based on the content
      6. Potential applications or use cases for this case study
      7. Questions for further research or investigation
      
      Format your response as JSON:
      {
        "keyThemes": ["theme1", "theme2", "theme3"],
        "mainFindings": ["finding1", "finding2", "finding3"],
        "strengths": ["strength1", "strength2", "strength3"],
        "weaknesses": ["weakness1", "weakness2"],
        "recommendations": ["rec1", "rec2", "rec3"],
        "applications": ["application1", "application2"],
        "researchQuestions": ["question1", "question2"]
      }
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const responseText = result.response.text();
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          keyThemes: parsed.keyThemes || [],
          mainFindings: parsed.mainFindings || [],
          strengths: parsed.strengths || [],
          weaknesses: parsed.weaknesses || [],
          recommendations: parsed.recommendations || [],
          applications: parsed.applications || [],
          researchQuestions: parsed.researchQuestions || []
        };
      }
      
      return this.getEmptyAnalysis();
    } catch (error) {
      console.error('Error creating content analysis:', error);
      return this.getEmptyAnalysis();
    }
  }

  /**
   * Generate section-specific improvements
   */
  async generateSectionImprovements(content: string, sectionType: string): Promise<string[]> {
    const prompt = `
      Analyze this ${sectionType} section of a case study and provide 3-5 specific, actionable suggestions for improvement:
      
      Section content: ${content}
      
      Focus on:
      - Content clarity and completeness for a ${sectionType} section
      - Missing key information that should be included
      - Better ways to present the information
      - Specific metrics, examples, or details that would strengthen this section
      - Structure and flow improvements
      
      Provide suggestions as a JSON array of strings:
      ["suggestion1", "suggestion2", "suggestion3"]
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const responseText = result.response.text();
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return [`Consider adding more specific details and examples for the ${sectionType} section`];
    } catch (error) {
      console.error('Error generating section improvements:', error);
      return [`Unable to generate improvement suggestions for ${sectionType} section`];
    }
  }

  /**
   * Create executive summary from full content
   */
  async createExecutiveSummary(content: string, maxLength: number = 500): Promise<string> {
    const prompt = `
      Create a compelling executive summary (${maxLength} characters or less) for this case study that captures:
      1. The core problem or opportunity addressed
      2. The key approach or solution implemented  
      3. The most significant results and impact achieved
      4. The primary lessons learned or implications
      
      Make it engaging for senior executives and decision-makers.
      
      Full content: ${content.substring(0, 2000)}${content.length > 2000 ? '...' : ''}
      
      Executive Summary:
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const summary = result.response.text() || 'Executive summary could not be generated';
      
      // Convert markdown formatting to HTML
      let formattedSummary = summary
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>');
      
      // Trim to requested length if needed
      if (formattedSummary.length > maxLength) {
        formattedSummary = formattedSummary.substring(0, maxLength - 3) + '...';
      }
      
      return formattedSummary;
    } catch (error) {
      console.error('Error creating executive summary:', error);
      
      // Handle rate limiting gracefully
      if ((error as any).status === 429) {
        console.log('Rate limit hit for executive summary, using basic formatting');
        const fallback = content.substring(0, 300) + '...';
        return '<p><strong>Executive Summary:</strong> ' + fallback
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*(.*?)\*/g, '<em>$1</em>') + '</p>';
      }
      
      return '<p>Executive summary could not be generated due to processing error.</p>';
    }
  }

  /**
   * Generate content for missing sections
   */
  async generateMissingContent(existingContent: string, sectionType: string): Promise<string> {
    const sectionPrompts = {
      'Problem/Objective': 'Based on the available content, describe the core problem or objective that was addressed',
      'Constraints/Requirements': 'Identify the key constraints, limitations, or requirements that shaped the approach',
      'Approach/Strategy': 'Outline the overall approach and strategy that was taken',
      'Solution': 'Describe the specific solution or methodology that was implemented',
      'Implementation/Execution': 'Detail how the solution was executed and any challenges that were faced',
      'Results/Impact': 'Summarize the measurable outcomes, results, and impact that were achieved',
      'Key Learnings/Next Steps': 'Extract the key insights learned and recommended next steps'
    };

    const sectionPrompt = sectionPrompts[sectionType as keyof typeof sectionPrompts] || 
                         `Generate content for the ${sectionType} section`;

    const prompt = `
      ${sectionPrompt} based on this case study content:
      
      ${existingContent.substring(0, 2000)}${existingContent.length > 2000 ? '...' : ''}
      
      Provide a comprehensive but concise response (2-3 paragraphs) that would be appropriate for the ${sectionType} section of a professional case study.
      If the existing content doesn't contain enough information for this section, acknowledge what information would be needed.
    `;

    try {
      const result = await this.model.generateContent(prompt);
      return result.response.text() || `Content for ${sectionType} section could not be generated from the available information.`;
    } catch (error) {
      console.error(`Error generating content for ${sectionType}:`, error);
      return `Unable to generate ${sectionType} content due to processing error.`;
    }
  }

  /**
   * Get empty analysis structure
   */
  private getEmptyAnalysis(): ContentAnalysis {
    return {
      keyThemes: [],
      mainFindings: [],
      strengths: [],
      weaknesses: [],
      recommendations: [],
      applications: [],
      researchQuestions: []
    };
  }
}