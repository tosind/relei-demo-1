import type { CaseStudyData, ColorScheme } from "../types";

interface CompanyHeaderProps {
  data: CaseStudyData;
  colorScheme: ColorScheme;
  template: string;
}

export function CompanyHeader({ data, colorScheme, template }: CompanyHeaderProps) {
  const getLayoutClasses = () => {
    switch (template) {
      case "card-layout":
        return "p-8 text-center";
      case "split-layout":
        return "flex items-center justify-between p-8";
      case "timeline-layout":
        return "p-8 text-center relative";
      case "full-width-layout":
        return "p-12 text-center bg-gradient-to-r";
      default:
        return "p-8 text-center";
    }
  };

  return (
    <div 
      className={`${getLayoutClasses()}`}
      style={{
        background: template === "full-width-layout" 
          ? `linear-gradient(135deg, ${colorScheme.primary}, ${colorScheme.secondary})`
          : colorScheme.background,
        color: template === "full-width-layout" ? 'white' : colorScheme.text
      }}
    >
      {template === "timeline-layout" && (
        <div 
          className="absolute left-0 top-1/2 w-4 h-4 rounded-full transform -translate-y-1/2"
          style={{ backgroundColor: colorScheme.primary }}
        />
      )}
      
      <div className="max-w-4xl mx-auto">
        <h1 
          className="text-4xl font-bold mb-4"
          style={{ color: template === "full-width-layout" ? 'white' : colorScheme.primary }}
        >
          {data.clientName}
        </h1>
        <p 
          className="text-xl opacity-90"
          style={{ color: template === "full-width-layout" ? 'white' : colorScheme.textSecondary }}
        >
          Case Study Analysis & Strategic Recommendations
        </p>
        
        {template === "split-layout" && (
          <div className="mt-6 flex space-x-4 justify-center">
            <div 
              className="px-4 py-2 rounded-full text-sm font-medium"
              style={{ backgroundColor: colorScheme.accent, color: 'white' }}
            >
              {data.companyOverview.industry}
            </div>
            <div 
              className="px-4 py-2 rounded-full text-sm font-medium"
              style={{ backgroundColor: colorScheme.secondary, color: 'white' }}
            >
              {data.companyOverview.employees} Employees
            </div>
          </div>
        )}
      </div>
    </div>
  );
}