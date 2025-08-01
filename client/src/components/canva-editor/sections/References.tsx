import { BookOpen, ExternalLink } from "lucide-react";
import type { CaseStudyData, ColorScheme } from "../types";

interface ReferencesProps {
  data: CaseStudyData;
  colorScheme: ColorScheme;
  template: string;
}

export function References({ data, colorScheme, template }: ReferencesProps) {
  return (
    <div className="p-6">
      <h2 
        className="text-2xl font-bold mb-6"
        style={{ color: colorScheme.primary }}
      >
        References & Sources
      </h2>
      
      <div className="space-y-3">
        {data.references.map((reference, index) => (
          <div
            key={index}
            className="p-4 rounded-lg border transition-all duration-200 hover:shadow-md cursor-pointer"
            style={{ 
              backgroundColor: 'white',
              borderColor: colorScheme.accent + '40'
            }}
          >
            <div className="flex items-center space-x-4">
              <div 
                className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: colorScheme.accent + '20' }}
              >
                <BookOpen 
                  className="w-4 h-4" 
                  style={{ color: colorScheme.primary }}
                />
              </div>
              
              <div className="flex-1">
                <p 
                  className="text-sm font-medium"
                  style={{ color: colorScheme.text }}
                >
                  {reference}
                </p>
              </div>
              
              <ExternalLink 
                className="w-4 h-4 flex-shrink-0" 
                style={{ color: colorScheme.textSecondary }}
              />
            </div>
          </div>
        ))}
      </div>

      <div 
        className="mt-6 p-4 rounded-lg"
        style={{ backgroundColor: colorScheme.background }}
      >
        <p 
          className="text-xs"
          style={{ color: colorScheme.textSecondary }}
        >
          All data and insights in this case study are based on the referenced sources above. 
          Additional proprietary research and internal analysis have been conducted to support 
          the recommendations and conclusions presented.
        </p>
      </div>
    </div>
  );
}