import { FileText, Target, TrendingUp, Users, DollarSign, Lightbulb } from "lucide-react";
import type { CaseStudyData, ColorScheme } from "../types";

interface TableOfContentsProps {
  data: CaseStudyData;
  colorScheme: ColorScheme;
  template: string;
}

const sections = [
  { icon: FileText, title: "Company Overview", description: "Background and context" },
  { icon: Target, title: "Challenges & Objectives", description: "Key problems and goals" },
  { icon: TrendingUp, title: "SWOT Analysis", description: "Strategic positioning" },
  { icon: Users, title: "Competitor Analysis", description: "Market landscape" },
  { icon: DollarSign, title: "Cost Structure", description: "Financial analysis" },
  { icon: Lightbulb, title: "Proposed Solutions", description: "Strategic recommendations" },
];

export function TableOfContents({ data, colorScheme, template }: TableOfContentsProps) {
  const getLayoutClasses = () => {
    switch (template) {
      case "card-layout":
        return "p-6 grid grid-cols-2 gap-4";
      case "split-layout":
        return "p-6 grid grid-cols-1 gap-3";
      case "timeline-layout":
        return "p-6 space-y-4";
      case "full-width-layout":
        return "p-8 grid grid-cols-3 gap-6";
      default:
        return "p-6 grid grid-cols-2 gap-4";
    }
  };

  return (
    <div className="p-6">
      <h2 
        className="text-2xl font-bold mb-6"
        style={{ color: colorScheme.primary }}
      >
        Table of Contents
      </h2>
      
      <div className={getLayoutClasses()}>
        {sections.map((section, index) => {
          const Icon = section.icon;
          return (
            <div
              key={index}
              className={`
                p-4 rounded-lg border transition-all duration-200 hover:shadow-md cursor-pointer
                ${template === "timeline-layout" ? 'flex items-center space-x-4' : ''}
              `}
              style={{ 
                borderColor: colorScheme.accent + '40',
                backgroundColor: colorScheme.background 
              }}
            >
              {template === "timeline-layout" && (
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white"
                  style={{ backgroundColor: colorScheme.primary }}
                >
                  <span className="text-sm font-bold">{index + 1}</span>
                </div>
              )}
              
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <Icon 
                    className="w-5 h-5" 
                    style={{ color: colorScheme.secondary }}
                  />
                  <h3 
                    className="font-semibold"
                    style={{ color: colorScheme.text }}
                  >
                    {section.title}
                  </h3>
                </div>
                <p 
                  className="text-sm"
                  style={{ color: colorScheme.textSecondary }}
                >
                  {section.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}