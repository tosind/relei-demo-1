import { Building, Calendar, Users, TrendingUp, MapPin } from "lucide-react";
import type { CaseStudyData, ColorScheme } from "../types";

interface CompanyOverviewProps {
  data: CaseStudyData;
  colorScheme: ColorScheme;
  template: string;
}

export function CompanyOverview({ data, colorScheme, template }: CompanyOverviewProps) {
  const stats = [
    { icon: Calendar, label: "Founded", value: data.companyOverview.founded },
    { icon: Users, label: "Employees", value: data.companyOverview.employees },
    { icon: TrendingUp, label: "Revenue", value: data.companyOverview.revenue },
    { icon: Building, label: "Industry", value: data.companyOverview.industry },
    { icon: MapPin, label: "Headquarters", value: data.companyOverview.headquarters },
  ];

  const getLayoutClasses = () => {
    switch (template) {
      case "card-layout":
        return "grid grid-cols-2 md:grid-cols-3 gap-4";
      case "split-layout":
        return "flex flex-wrap gap-6";
      case "timeline-layout":
        return "space-y-4";
      case "full-width-layout":
        return "grid grid-cols-5 gap-6";
      default:
        return "grid grid-cols-2 md:grid-cols-3 gap-4";
    }
  };

  return (
    <div className="p-6">
      <h2 
        className="text-2xl font-bold mb-6"
        style={{ color: colorScheme.primary }}
      >
        Company Overview
      </h2>
      
      <div className={getLayoutClasses()}>
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className={`
                p-4 rounded-lg border text-center transition-all duration-200 hover:shadow-md
                ${template === "timeline-layout" ? 'flex items-center space-x-4 text-left' : ''}
              `}
              style={{ 
                borderColor: colorScheme.accent + '40',
                backgroundColor: template === "full-width-layout" ? colorScheme.accent + '10' : 'white'
              }}
            >
              <div 
                className={`
                  w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3
                  ${template === "timeline-layout" ? 'mx-0 mb-0' : ''}
                `}
                style={{ backgroundColor: colorScheme.primary }}
              >
                <Icon className="w-6 h-6 text-white" />
              </div>
              
              <div className={template === "timeline-layout" ? 'flex-1' : ''}>
                <p 
                  className="text-sm font-medium mb-1"
                  style={{ color: colorScheme.textSecondary }}
                >
                  {stat.label}
                </p>
                <p 
                  className="text-lg font-bold"
                  style={{ color: colorScheme.text }}
                >
                  {stat.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}