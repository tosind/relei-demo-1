export interface CaseStudyData {
  clientName: string;
  problem: string;
  objective: string;
  approach: string;
  solution: string;
  results: string;
  keyLearnings: string;
  companyOverview: {
    founded: string;
    employees: string;
    revenue: string;
    industry: string;
    headquarters: string;
  };
  challenges: string[];
  swot: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  competitors: Array<{
    name: string;
    marketShare: string;
    strength: string;
    weakness: string;
  }>;
  costStructure: {
    implementation: string;
    training: string;
    maintenance: string;
    roi: string;
  };
  recommendations: string[];
  references: string[];
}

export interface ColorScheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  textSecondary: string;
}

export interface SectionConfig {
  id: string;
  type: string;
  title: string;
  enabled: boolean;
}

export interface TemplateProps {
  section: SectionConfig;
  data: CaseStudyData;
  colorScheme: ColorScheme;
  template: string;
  dragHandleProps?: any;
  isDragging?: boolean;
}