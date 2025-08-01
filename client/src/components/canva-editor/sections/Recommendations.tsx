import { Star, ArrowRight, Clock, Target } from "lucide-react";
import type { CaseStudyData, ColorScheme } from "../types";

interface RecommendationsProps {
  data: CaseStudyData;
  colorScheme: ColorScheme;
  template: string;
}

export function Recommendations({ data, colorScheme, template }: RecommendationsProps) {
  return (
    <div className="p-6">
      <h2 
        className="text-2xl font-bold mb-6"
        style={{ color: colorScheme.primary }}
      >
        Strategic Recommendations
      </h2>
      
      <div 
        className="p-6 rounded-lg border-l-4 mb-6"
        style={{ 
          backgroundColor: "#10b98110",
          borderLeftColor: "#10b981"
        }}
      >
        <div className="flex items-start space-x-4">
          <Target 
            className="w-8 h-8 flex-shrink-0 mt-1 text-green-600"
          />
          <div>
            <h3 
              className="text-xl font-semibold mb-3"
              style={{ color: colorScheme.text }}
            >
              Expected Results
            </h3>
            <p 
              className="text-lg leading-relaxed"
              style={{ color: colorScheme.text }}
            >
              {data.results}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4 mb-6">
        {data.recommendations.map((recommendation, index) => (
          <div
            key={index}
            className="p-4 rounded-lg border transition-all duration-200 hover:shadow-md"
            style={{ 
              backgroundColor: 'white',
              borderColor: colorScheme.accent + '40'
            }}
          >
            <div className="flex items-start space-x-4">
              <div 
                className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: colorScheme.secondary }}
              >
                <Star className="w-4 h-4 text-white" />
              </div>
              
              <div className="flex-1">
                <p 
                  className="text-sm leading-relaxed"
                  style={{ color: colorScheme.text }}
                >
                  {recommendation}
                </p>
              </div>
              
              <ArrowRight 
                className="w-4 h-4 flex-shrink-0 mt-1" 
                style={{ color: colorScheme.textSecondary }}
              />
            </div>
          </div>
        ))}
      </div>

      <div 
        className="p-6 rounded-lg"
        style={{ backgroundColor: colorScheme.accent + '10' }}
      >
        <div className="flex items-center space-x-3 mb-4">
          <Clock 
            className="w-6 h-6" 
            style={{ color: colorScheme.primary }}
          />
          <h3 
            className="text-lg font-semibold"
            style={{ color: colorScheme.text }}
          >
            Key Learnings
          </h3>
        </div>
        <p 
          className="text-sm leading-relaxed"
          style={{ color: colorScheme.text }}
        >
          {data.keyLearnings}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4 text-center">
        <div 
          className="p-4 rounded-lg"
          style={{ backgroundColor: 'white' }}
        >
          <div 
            className="text-2xl font-bold"
            style={{ color: "#10b981" }}
          >
            45%
          </div>
          <div 
            className="text-sm"
            style={{ color: colorScheme.textSecondary }}
          >
            Efficiency Improvement
          </div>
        </div>
        
        <div 
          className="p-4 rounded-lg"
          style={{ backgroundColor: 'white' }}
        >
          <div 
            className="text-2xl font-bold"
            style={{ color: colorScheme.primary }}
          >
            65%
          </div>
          <div 
            className="text-sm"
            style={{ color: colorScheme.textSecondary }}
          >
            Cost Reduction
          </div>
        </div>
        
        <div 
          className="p-4 rounded-lg"
          style={{ backgroundColor: 'white' }}
        >
          <div 
            className="text-2xl font-bold"
            style={{ color: colorScheme.secondary }}
          >
            90%
          </div>
          <div 
            className="text-sm"
            style={{ color: colorScheme.textSecondary }}
          >
            User Satisfaction
          </div>
        </div>
      </div>
    </div>
  );
}