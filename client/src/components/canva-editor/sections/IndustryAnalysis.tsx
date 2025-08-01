import { BarChart3, TrendingUp, Globe } from "lucide-react";
import type { CaseStudyData, ColorScheme } from "../types";

interface IndustryAnalysisProps {
  data: CaseStudyData;
  colorScheme: ColorScheme;
  template: string;
}

export function IndustryAnalysis({ data, colorScheme, template }: IndustryAnalysisProps) {
  const industryData = [
    { label: "Market Size", value: "$125B", growth: "+12%" },
    { label: "Annual Growth Rate", value: "8.5%", growth: "+2.1%" },
    { label: "Key Players", value: "500+", growth: "+15%" },
    { label: "Customer Segments", value: "5", growth: "Stable" }
  ];

  const getLayoutClasses = () => {
    switch (template) {
      case "card-layout":
        return "grid grid-cols-2 gap-4";
      case "split-layout":
        return "grid grid-cols-1 md:grid-cols-2 gap-6";
      case "timeline-layout":
        return "space-y-4";
      case "full-width-layout":
        return "grid grid-cols-4 gap-4";
      default:
        return "grid grid-cols-2 gap-4";
    }
  };

  return (
    <div className="p-6">
      <h2 
        className="text-2xl font-bold mb-6"
        style={{ color: colorScheme.primary }}
      >
        Industry Analysis
      </h2>
      
      <div className="mb-6 p-4 rounded-lg" style={{ backgroundColor: colorScheme.background }}>
        <div className="flex items-center space-x-3 mb-3">
          <Globe 
            className="w-6 h-6" 
            style={{ color: colorScheme.primary }}
          />
          <h3 
            className="text-lg font-semibold"
            style={{ color: colorScheme.text }}
          >
            {data.companyOverview.industry} Sector Overview
          </h3>
        </div>
        <p 
          className="text-sm leading-relaxed"
          style={{ color: colorScheme.textSecondary }}
        >
          The {data.companyOverview.industry.toLowerCase()} industry is experiencing significant digital transformation, 
          with increasing demand for cloud-native solutions and AI-powered automation. Market consolidation and 
          regulatory changes are driving companies to modernize their infrastructure and improve operational efficiency.
        </p>
      </div>

      <div className={getLayoutClasses()}>
        {industryData.map((item, index) => (
          <div
            key={index}
            className={`
              p-4 rounded-lg border transition-all duration-200 hover:shadow-md
              ${template === "timeline-layout" ? 'flex items-center space-x-4' : 'text-center'}
            `}
            style={{ 
              backgroundColor: 'white',
              borderColor: colorScheme.accent + '40'
            }}
          >
            <div 
              className={`
                w-12 h-12 rounded-full flex items-center justify-center mb-3
                ${template === "timeline-layout" ? 'mb-0' : 'mx-auto'}
              `}
              style={{ backgroundColor: colorScheme.secondary }}
            >
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            
            <div className={template === "timeline-layout" ? 'flex-1' : ''}>
              <p 
                className="text-sm font-medium mb-1"
                style={{ color: colorScheme.textSecondary }}
              >
                {item.label}
              </p>
              <p 
                className="text-2xl font-bold mb-1"
                style={{ color: colorScheme.text }}
              >
                {item.value}
              </p>
              <div className="flex items-center justify-center space-x-1">
                <TrendingUp className="w-3 h-3 text-green-500" />
                <span className="text-xs text-green-600 font-medium">
                  {item.growth}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}