import { TrendingUp, TrendingDown, Target, Shield } from "lucide-react";
import type { CaseStudyData, ColorScheme } from "../types";

interface SWOTProps {
  data: CaseStudyData;
  colorScheme: ColorScheme;
  template: string;
}

export function SWOT({ data, colorScheme, template }: SWOTProps) {
  const swotData = [
    {
      title: "Strengths",
      icon: TrendingUp,
      items: data.swot.strengths,
      color: "#10b981", // Green
      bgColor: "#10b98120"
    },
    {
      title: "Weaknesses", 
      icon: TrendingDown,
      items: data.swot.weaknesses,
      color: "#ef4444", // Red
      bgColor: "#ef444420"
    },
    {
      title: "Opportunities",
      icon: Target,
      items: data.swot.opportunities,
      color: "#3b82f6", // Blue
      bgColor: "#3b82f620"
    },
    {
      title: "Threats",
      icon: Shield,
      items: data.swot.threats,
      color: "#f59e0b", // Orange
      bgColor: "#f59e0b20"
    }
  ];

  const getLayoutClasses = () => {
    switch (template) {
      case "card-layout":
        return "grid grid-cols-2 gap-4";
      case "split-layout":
        return "grid grid-cols-1 md:grid-cols-2 gap-6";
      case "timeline-layout":
        return "space-y-6";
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
        SWOT Analysis
      </h2>
      
      <div className={getLayoutClasses()}>
        {swotData.map((section, index) => {
          const Icon = section.icon;
          return (
            <div
              key={index}
              className={`
                p-4 rounded-lg border transition-all duration-200 hover:shadow-md
                ${template === "timeline-layout" ? 'border-l-4' : ''}
              `}
              style={{ 
                backgroundColor: section.bgColor,
                borderColor: section.color,
                borderLeftColor: template === "timeline-layout" ? section.color : undefined
              }}
            >
              <div className="flex items-center space-x-3 mb-4">
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: section.color }}
                >
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <h3 
                  className="text-lg font-semibold"
                  style={{ color: colorScheme.text }}
                >
                  {section.title}
                </h3>
              </div>
              
              <div className="space-y-2">
                {section.items.map((item, itemIndex) => (
                  <div
                    key={itemIndex}
                    className="flex items-start space-x-2 p-2 rounded"
                    style={{ backgroundColor: 'white' }}
                  >
                    <div 
                      className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0"
                      style={{ backgroundColor: section.color }}
                    />
                    <span 
                      className="text-sm"
                      style={{ color: colorScheme.text }}
                    >
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}