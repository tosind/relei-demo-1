import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface OpenAICaseStudyData {
  title: string;
  problemObjective: string;
  constraintsRequirements: string;
  approachStrategy: string;
  solution: string;
  implementationExecution: string;
  resultsImpact: string;
  keyLearningsNextSteps: string;
  executiveSummary: string;
}

export class OpenAIFallbackGenerator {
  async generateCaseStudyFromContent(content: string, fileName: string): Promise<OpenAICaseStudyData> {
    try {
      console.log('🔄 Using OpenAI fallback for case study generation...');
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: `You are an expert business consultant. Generate a comprehensive case study analysis from the provided content. Structure it according to the 7-section format: Problem/Objective, Constraints/Requirements, Approach/Strategy, Solution, Implementation/Execution, Results/Impact, and Key Learnings/Next Steps. Also create an executive summary.

Return a JSON object with these exact keys:
- title: A compelling case study title
- problemObjective: The problem or objective being addressed
- constraintsRequirements: Any constraints or requirements mentioned
- approachStrategy: The approach or strategy taken
- solution: The solution implemented
- implementationExecution: How it was implemented or executed
- resultsImpact: The results and impact achieved
- keyLearningsNextSteps: Key learnings and suggested next steps
- executiveSummary: A brief executive summary

Each section should be substantial (100-300 words) and based on the actual content provided. If specific information is not available, provide thoughtful analysis and recommendations based on the context.`
          },
          {
            role: "user",
            content: `Please analyze this content and create a comprehensive case study:

FILENAME: ${fileName}

CONTENT:
${content.substring(0, 8000)} ${content.length > 8000 ? '...[content truncated]' : ''}`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 4000,
        temperature: 0.3
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      // Validate and provide fallbacks
      return {
        title: result.title || `Case Study Analysis: ${fileName}`,
        problemObjective: result.problemObjective || 'Based on the uploaded document, this case study examines the challenges and objectives outlined in the provided materials.',
        constraintsRequirements: result.constraintsRequirements || 'The project operates within specific constraints and requirements as detailed in the source documentation.',
        approachStrategy: result.approachStrategy || 'The strategic approach follows methodologies and best practices outlined in the uploaded materials.',
        solution: result.solution || 'The solution implements recommendations and strategies derived from the source content.',
        implementationExecution: result.implementationExecution || 'Implementation follows the execution plan and timeline referenced in the uploaded documentation.',
        resultsImpact: result.resultsImpact || 'Results and impact metrics are based on the outcomes described in the source materials.',
        keyLearningsNextSteps: result.keyLearningsNextSteps || 'Key learnings and next steps are derived from insights and recommendations in the uploaded content.',
        executiveSummary: result.executiveSummary || `This case study analyzes the content from ${fileName}, providing insights into the challenges, solutions, and outcomes presented in the documentation.`
      };
    } catch (error) {
      console.error('OpenAI fallback generation failed:', error);
      throw error;
    }
  }

  async extractTextWithOpenAI(content: string): Promise<string> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "Extract and clean up the main text content from this document. Remove formatting artifacts, fix broken words, and return clean, readable text."
          },
          {
            role: "user",
            content: `Please clean up this extracted text:\n\n${content.substring(0, 4000)}`
          }
        ],
        max_tokens: 2000,
        temperature: 0.1
      });

      return response.choices[0].message.content || content;
    } catch (error) {
      console.error('OpenAI text extraction failed:', error);
      return content;
    }
  }
}