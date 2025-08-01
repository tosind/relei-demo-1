import { DollarSign, TrendingUp, Calculator, PieChart } from "lucide-react";
import type { CaseStudyData, ColorScheme } from "../types";

interface CostStructureProps {
  data: CaseStudyData;
  colorScheme: ColorScheme;
  template: string;
}

export function CostStructure({ data, colorScheme, template }: CostStructureProps) {
  const costItems = [
    { 
      icon: Calculator, 
      label: "Implementation", 
      value: data.costStructure.implementation, 
      color: colorScheme.primary 
    },
    { 
      icon: TrendingUp, 
      label: "Training", 
      value: data.costStructure.training, 
      color: colorScheme.secondary 
    },
    { 
      icon: PieChart, 
      label: "Annual Maintenance", 
      value: data.costStructure.maintenance, 
      color: colorScheme.accent 
    },
    { 
      icon: DollarSign, 
      label: "ROI", 
      value: data.costStructure.roi, 
      color: "#10b981" 
    }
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
        Cost Structure Analysis
      </h2>
      
      <div className={getLayoutClasses()}>
        {costItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={index}
              className={`
                p-5 rounded-lg border transition-all duration-200 hover:shadow-md
                ${template === "timeline-layout" ? 'flex items-center space-x-4' : 'text-center'}
              `}
              style={{ 
                backgroundColor: 'white',
                borderColor: item.color + '40'
              }}
            >
              <div 
                className={`
                  w-12 h-12 rounded-full flex items-center justify-center mb-4
                  ${template === "timeline-layout" ? 'mb-0' : 'mx-auto'}
                `}
                style={{ backgroundColor: item.color }}
              >
                <Icon className="w-6 h-6 text-white" />
              </div>
              
              <div className={template === "timeline-layout" ? 'flex-1' : ''}>
                <p 
                  className="text-sm font-medium mb-2"
                  style={{ color: colorScheme.textSecondary }}
                >
                  {item.label}
                </p>
                <p 
                  className="text-2xl font-bold"
                  style={{ color: colorScheme.text }}
                >
                  {item.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div 
        className="mt-6 p-4 rounded-lg"
        style={{ backgroundColor: "#10b98120" }}
      >
        <h3 
          className="text-lg font-semibold mb-2"
          style={{ color: colorScheme.text }}
        >
          Financial Impact Summary
        </h3>
        <p 
          className="text-sm"
          style={{ color: colorScheme.textSecondary }}
        >
          Total investment of {data.costStructure.implementation} with expected ROI of {data.costStructure.roi} 
          demonstrates strong financial viability. Annual maintenance costs are sustainable at {data.costStructure.maintenance}.
        </p>
      </div>
    </div>
  );
}