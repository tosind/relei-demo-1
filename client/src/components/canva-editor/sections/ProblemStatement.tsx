import { AlertCircle, Clock, Users, TrendingDown } from "lucide-react";
import type { CaseStudyData, ColorScheme } from "../types";

interface ProblemStatementProps {
  data: CaseStudyData;
  colorScheme: ColorScheme;
  template: string;
}

export function ProblemStatement({ data, colorScheme, template }: ProblemStatementProps) {
  const problemMetrics = [
    { icon: Clock, label: "Response Time", impact: "40% slower", severity: "high" },
    { icon: Users, label: "Customer Satisfaction", impact: "25% decline", severity: "high" },
    { icon: TrendingDown, label: "Efficiency", impact: "30% reduced", severity: "medium" }
  ];

  return (
    <div className="p-6">
      <h2 
        className="text-2xl font-bold mb-6"
        style={{ color: colorScheme.primary }}
      >
        Problem Statement
      </h2>
      
      <div 
        className="p-6 rounded-lg border-l-4 mb-6"
        style={{ 
          backgroundColor: "#fef2f2",
          borderLeftColor: "#ef4444"
        }}
      >
        <div className="flex items-start space-x-4">
          <AlertCircle className="w-8 h-8 text-red-500 flex-shrink-0 mt-1" />
          <div>
            <h3 
              className="text-xl font-semibold mb-3"
              style={{ color: colorScheme.text }}
            >
              Core Problem
            </h3>
            <p 
              className="text-lg leading-relaxed"
              style={{ color: colorScheme.text }}
            >
              {data.problem}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {problemMetrics.map((metric, index) => {
          const Icon = metric.icon;
          const severityColor = metric.severity === "high" ? "#ef4444" : "#f59e0b";
          
          return (
            <div
              key={index}
              className="p-4 rounded-lg border text-center"
              style={{ 
                backgroundColor: 'white',
                borderColor: severityColor + '40'
              }}
            >
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3"
                style={{ backgroundColor: severityColor }}
              >
                <Icon className="w-5 h-5 text-white" />
              </div>
              <p 
                className="text-sm font-medium mb-1"
                style={{ color: colorScheme.textSecondary }}
              >
                {metric.label}
              </p>
              <p 
                className="text-lg font-bold"
                style={{ color: severityColor }}
              >
                {metric.impact}
              </p>
              <div 
                className="inline-block px-2 py-1 rounded-full text-xs font-medium mt-2"
                style={{ 
                  backgroundColor: severityColor + '20',
                  color: severityColor
                }}
              >
                {metric.severity} impact
              </div>
            </div>
          );
        })}
      </div>

      <div 
        className="p-4 rounded-lg"
        style={{ backgroundColor: colorScheme.background }}
      >
        <h4 
          className="font-semibold mb-2"
          style={{ color: colorScheme.primary }}
        >
          Root Cause Analysis
        </h4>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <div 
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: "#ef4444" }}
            />
            <span 
              className="text-sm"
              style={{ color: colorScheme.text }}
            >
              Legacy system architecture limiting scalability
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <div 
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: "#ef4444" }}
            />
            <span 
              className="text-sm"
              style={{ color: colorScheme.text }}
            >
              Manual processes creating bottlenecks
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <div 
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: "#ef4444" }}
            />
            <span 
              className="text-sm"
              style={{ color: colorScheme.text }}
            >
              Insufficient staff training on current systems
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}