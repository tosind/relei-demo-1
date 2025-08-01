import { Users, TrendingUp, TrendingDown } from "lucide-react";
import type { CaseStudyData, ColorScheme } from "../types";

interface CompetitorAnalysisProps {
  data: CaseStudyData;
  colorScheme: ColorScheme;
  template: string;
}

export function CompetitorAnalysis({ data, colorScheme, template }: CompetitorAnalysisProps) {
  const getLayoutClasses = () => {
    switch (template) {
      case "card-layout":
        return "grid grid-cols-1 gap-4";
      case "split-layout":
        return "space-y-6";
      case "timeline-layout":
        return "space-y-4";
      case "full-width-layout":
        return "grid grid-cols-3 gap-6";
      default:
        return "grid grid-cols-1 gap-4";
    }
  };

  return (
    <div className="p-6">
      <h2 
        className="text-2xl font-bold mb-6"
        style={{ color: colorScheme.primary }}
      >
        Competitor Analysis
      </h2>
      
      <div className={getLayoutClasses()}>
        {data.competitors.map((competitor, index) => (
          <div
            key={index}
            className={`
              p-5 rounded-lg border transition-all duration-200 hover:shadow-md
              ${template === "timeline-layout" ? 'border-l-4' : ''}
            `}
            style={{ 
              backgroundColor: 'white',
              borderColor: colorScheme.accent + '40',
              borderLeftColor: template === "timeline-layout" ? colorScheme.primary : undefined
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: colorScheme.primary }}
                >
                  <Users className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 
                    className="text-lg font-semibold"
                    style={{ color: colorScheme.text }}
                  >
                    {competitor.name}
                  </h3>
                  <p 
                    className="text-sm"
                    style={{ color: colorScheme.textSecondary }}
                  >
                    Market Share: {competitor.marketShare}
                  </p>
                </div>
              </div>
              
              <div 
                className="px-3 py-1 rounded-full text-sm font-medium"
                style={{ 
                  backgroundColor: colorScheme.accent + '20',
                  color: colorScheme.primary
                }}
              >
                #{index + 1}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div 
                className="p-3 rounded-lg"
                style={{ backgroundColor: colorScheme.background }}
              >
                <div className="flex items-center space-x-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  <span 
                    className="text-sm font-medium"
                    style={{ color: colorScheme.text }}
                  >
                    Strength
                  </span>
                </div>
                <p 
                  className="text-sm"
                  style={{ color: colorScheme.textSecondary }}
                >
                  {competitor.strength}
                </p>
              </div>

              <div 
                className="p-3 rounded-lg"
                style={{ backgroundColor: colorScheme.background }}
              >
                <div className="flex items-center space-x-2 mb-2">
                  <TrendingDown className="w-4 h-4 text-red-500" />
                  <span 
                    className="text-sm font-medium"
                    style={{ color: colorScheme.text }}
                  >
                    Weakness
                  </span>
                </div>
                <p 
                  className="text-sm"
                  style={{ color: colorScheme.textSecondary }}
                >
                  {competitor.weakness}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}