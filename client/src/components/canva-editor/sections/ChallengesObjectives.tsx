import { AlertTriangle, Target } from "lucide-react";
import type { CaseStudyData, ColorScheme } from "../types";

interface ChallengesObjectivesProps {
  data: CaseStudyData;
  colorScheme: ColorScheme;
  template: string;
}

export function ChallengesObjectives({ data, colorScheme, template }: ChallengesObjectivesProps) {
  const getLayoutClasses = () => {
    switch (template) {
      case "card-layout":
        return "grid grid-cols-1 md:grid-cols-2 gap-6";
      case "split-layout":
        return "space-y-8";
      case "timeline-layout":
        return "space-y-6";
      case "full-width-layout":
        return "grid grid-cols-2 gap-8";
      default:
        return "grid grid-cols-1 md:grid-cols-2 gap-6";
    }
  };

  return (
    <div className="p-6">
      <h2 
        className="text-2xl font-bold mb-6"
        style={{ color: colorScheme.primary }}
      >
        Challenges & Objectives
      </h2>
      
      <div className={getLayoutClasses()}>
        {/* Problem Section */}
        <div 
          className="p-6 rounded-lg border-l-4"
          style={{ 
            backgroundColor: colorScheme.background,
            borderLeftColor: '#ef4444' // Red color for challenges
          }}
        >
          <div className="flex items-center space-x-3 mb-4">
            <AlertTriangle className="w-6 h-6 text-red-500" />
            <h3 
              className="text-xl font-semibold"
              style={{ color: colorScheme.text }}
            >
              Key Challenges
            </h3>
          </div>
          
          <div className="space-y-3">
            {data.challenges.map((challenge, index) => (
              <div
                key={index}
                className="flex items-start space-x-3 p-3 rounded-lg"
                style={{ backgroundColor: 'white' }}
              >
                <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-red-600 text-sm font-bold">{index + 1}</span>
                </div>
                <p 
                  className="text-sm"
                  style={{ color: colorScheme.text }}
                >
                  {challenge}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Objective Section */}
        <div 
          className="p-6 rounded-lg border-l-4"
          style={{ 
            backgroundColor: colorScheme.background,
            borderLeftColor: colorScheme.primary
          }}
        >
          <div className="flex items-center space-x-3 mb-4">
            <Target 
              className="w-6 h-6" 
              style={{ color: colorScheme.primary }}
            />
            <h3 
              className="text-xl font-semibold"
              style={{ color: colorScheme.text }}
            >
              Primary Objective
            </h3>
          </div>
          
          <div 
            className="p-4 rounded-lg"
            style={{ backgroundColor: 'white' }}
          >
            <p 
              className="text-lg leading-relaxed"
              style={{ color: colorScheme.text }}
            >
              {data.objective}
            </p>
          </div>

          <div className="mt-4">
            <h4 
              className="font-semibold mb-2"
              style={{ color: colorScheme.primary }}
            >
              Expected Outcomes
            </h4>
            <div className="grid grid-cols-1 gap-2">
              <div 
                className="p-3 rounded-lg flex items-center space-x-2"
                style={{ backgroundColor: colorScheme.accent + '20' }}
              >
                <div 
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: colorScheme.accent }}
                />
                <span 
                  className="text-sm"
                  style={{ color: colorScheme.text }}
                >
                  Improved operational efficiency
                </span>
              </div>
              <div 
                className="p-3 rounded-lg flex items-center space-x-2"
                style={{ backgroundColor: colorScheme.accent + '20' }}
              >
                <div 
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: colorScheme.accent }}
                />
                <span 
                  className="text-sm"
                  style={{ color: colorScheme.text }}
                >
                  Enhanced customer satisfaction
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}