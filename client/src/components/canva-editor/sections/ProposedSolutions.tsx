import { Lightbulb, CheckCircle, ArrowRight } from "lucide-react";
import type { CaseStudyData, ColorScheme } from "../types";

interface ProposedSolutionsProps {
  data: CaseStudyData;
  colorScheme: ColorScheme;
  template: string;
}

export function ProposedSolutions({ data, colorScheme, template }: ProposedSolutionsProps) {
  const solutions = [
    {
      title: "Cloud Migration",
      description: "Migrate to cloud-native infrastructure for improved scalability and reliability",
      impact: "60% performance improvement",
      timeline: "3 months"
    },
    {
      title: "Process Automation", 
      description: "Implement AI-powered automation for routine tasks and workflows",
      impact: "40% efficiency gain",
      timeline: "2 months"
    },
    {
      title: "Staff Training Program",
      description: "Comprehensive training program for new systems and processes",
      impact: "90% user adoption",
      timeline: "1 month"
    }
  ];

  return (
    <div className="p-6">
      <h2 
        className="text-2xl font-bold mb-6"
        style={{ color: colorScheme.primary }}
      >
        Proposed Solutions
      </h2>
      
      <div 
        className="p-6 rounded-lg border-l-4 mb-6"
        style={{ 
          backgroundColor: colorScheme.accent + '10',
          borderLeftColor: colorScheme.primary
        }}
      >
        <div className="flex items-start space-x-4">
          <Lightbulb 
            className="w-8 h-8 flex-shrink-0 mt-1" 
            style={{ color: colorScheme.primary }}
          />
          <div>
            <h3 
              className="text-xl font-semibold mb-3"
              style={{ color: colorScheme.text }}
            >
              Strategic Approach
            </h3>
            <p 
              className="text-lg leading-relaxed"
              style={{ color: colorScheme.text }}
            >
              {data.approach}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {solutions.map((solution, index) => (
          <div
            key={index}
            className="p-5 rounded-lg border transition-all duration-200 hover:shadow-md"
            style={{ 
              backgroundColor: 'white',
              borderColor: colorScheme.accent + '40'
            }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: colorScheme.primary }}
                >
                  <span className="text-white font-bold text-sm">{index + 1}</span>
                </div>
                <h3 
                  className="text-lg font-semibold"
                  style={{ color: colorScheme.text }}
                >
                  {solution.title}
                </h3>
              </div>
              
              <div className="text-right">
                <div 
                  className="px-3 py-1 rounded-full text-xs font-medium mb-1"
                  style={{ 
                    backgroundColor: colorScheme.accent + '20',
                    color: colorScheme.primary
                  }}
                >
                  {solution.timeline}
                </div>
                <div 
                  className="px-3 py-1 rounded-full text-xs font-medium"
                  style={{ 
                    backgroundColor: "#10b98120",
                    color: "#10b981"
                  }}
                >
                  {solution.impact}
                </div>
              </div>
            </div>
            
            <p 
              className="text-sm leading-relaxed mb-4"
              style={{ color: colorScheme.textSecondary }}
            >
              {solution.description}
            </p>

            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span 
                className="text-sm font-medium"
                style={{ color: colorScheme.text }}
              >
                Ready for implementation
              </span>
              <ArrowRight className="w-3 h-3 text-gray-400 ml-2" />
            </div>
          </div>
        ))}
      </div>

      <div 
        className="mt-6 p-4 rounded-lg"
        style={{ backgroundColor: colorScheme.background }}
      >
        <h4 
          className="font-semibold mb-2"
          style={{ color: colorScheme.primary }}
        >
          Implementation Solution
        </h4>
        <p 
          className="text-sm leading-relaxed"
          style={{ color: colorScheme.text }}
        >
          {data.solution}
        </p>
      </div>
    </div>
  );
}