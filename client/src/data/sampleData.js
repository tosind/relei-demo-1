// @ts-nocheck
export const sampleCaseStudy = {
  clientName: "TechCorp Solutions",
  problem: "Declining customer retention rates and increasing support ticket volume due to outdated software infrastructure",
  objective: "Modernize the customer support platform to improve satisfaction scores by 40% and reduce response times by 60%",
  approach: "Comprehensive digital transformation using cloud-native solutions, AI-powered chatbots, and streamlined workflows",
  solution: "Implemented a unified customer experience platform with integrated CRM, automated ticketing, and real-time analytics dashboard",
  results: "Achieved 45% increase in customer satisfaction, 65% reduction in response times, and 30% decrease in support costs",
  keyLearnings: "Early stakeholder engagement and phased rollout were crucial for adoption. Staff training programs significantly improved tool utilization.",
  
  // Extended data for Blue Modern Template
  companyOverview: {
    founded: "2018",
    employees: "250+",
    revenue: "$50M ARR",
    industry: "Enterprise Software",
    headquarters: "San Francisco, CA"
  },
  
  challenges: [
    "Legacy system limitations causing 40% slower response times",
    "Manual processes leading to human error and inconsistencies", 
    "Lack of real-time visibility into customer issues",
    "High training costs for new support staff"
  ],
  
  swot: {
    strengths: ["Strong technical team", "Established customer base", "Robust financial position"],
    weaknesses: ["Outdated infrastructure", "Manual processes", "Limited analytics"],
    opportunities: ["AI/ML integration", "Cloud migration", "Process automation"],
    threats: ["Competitor solutions", "Customer churn", "Regulatory changes"]
  },
  
  competitors: [
    { name: "Zendesk", marketShare: "35%", strength: "Brand recognition", weakness: "Complex pricing" },
    { name: "Salesforce Service Cloud", marketShare: "28%", strength: "Integration capabilities", weakness: "High cost" },
    { name: "Intercom", marketShare: "15%", strength: "User experience", weakness: "Limited enterprise features" }
  ],
  
  costStructure: {
    implementation: "$450,000",
    training: "$75,000", 
    maintenance: "$120,000/year",
    roi: "250% over 2 years"
  },
  
  recommendations: [
    "Continue investing in AI-powered automation capabilities",
    "Expand integration with existing business systems",
    "Implement advanced analytics for predictive support",
    "Develop mobile-first customer portal"
  ],
  
  references: [
    "Customer Success Platform Benchmark Report 2024",
    "McKinsey Digital Transformation Study",
    "Gartner Magic Quadrant for Customer Service Solutions"
  ]
};

export const colorSchemes = {
  blueModern: {
    primary: "#1e40af",
    secondary: "#3b82f6", 
    accent: "#60a5fa",
    background: "#f8fafc",
    text: "#1e293b",
    textSecondary: "#64748b"
  },
  greenProfessional: {
    primary: "#059669",
    secondary: "#10b981",
    accent: "#34d399", 
    background: "#f9fafb",
    text: "#111827",
    textSecondary: "#6b7280"
  },
  corporateGray: {
    primary: "#374151",
    secondary: "#6b7280",
    accent: "#f59e0b",
    background: "#ffffff", 
    text: "#111827",
    textSecondary: "#6b7280"
  }
};

export const layoutTemplates = [
  {
    id: "card-layout",
    name: "Card Layout",
    description: "Clean card-based sections with visual separation"
  },
  {
    id: "split-layout", 
    name: "Split Layout",
    description: "Image left, content right for visual storytelling"
  },
  {
    id: "timeline-layout",
    name: "Timeline Layout", 
    description: "Sequential timeline blocks for process visualization"
  },
  {
    id: "full-width-layout",
    name: "Full Width Layout",
    description: "Full-width headers with detailed content sections"
  }
];