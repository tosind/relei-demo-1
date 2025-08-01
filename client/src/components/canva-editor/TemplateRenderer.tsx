import { GripVertical } from "lucide-react";
import { CompanyHeader } from "./sections/CompanyHeader";
import { TableOfContents } from "./sections/TableOfContents";
import { CompanyOverview } from "./sections/CompanyOverview";
import { ChallengesObjectives } from "./sections/ChallengesObjectives";
import { SWOT } from "./sections/SWOT";
import { CompetitorAnalysis } from "./sections/CompetitorAnalysis";
import { IndustryAnalysis } from "./sections/IndustryAnalysis";
import { CostStructure } from "./sections/CostStructure";
import { ProblemStatement } from "./sections/ProblemStatement";
import { ProposedSolutions } from "./sections/ProposedSolutions";
import { Recommendations } from "./sections/Recommendations";
import { References } from "./sections/References";
import { ContactUs } from "./sections/ContactUs";
import type { TemplateProps } from "./types";

const sectionComponents = {
  "company-header": CompanyHeader,
  "table-of-contents": TableOfContents,
  "company-overview": CompanyOverview,
  "challenges-objectives": ChallengesObjectives,
  "swot": SWOT,
  "competitor-analysis": CompetitorAnalysis,
  "industry-analysis": IndustryAnalysis,
  "cost-structure": CostStructure,
  "problem-statement": ProblemStatement,
  "proposed-solutions": ProposedSolutions,
  "recommendations": Recommendations,
  "references": References,
  "contact-us": ContactUs,
};

export function TemplateRenderer({
  section,
  data,
  colorScheme,
  template,
  dragHandleProps,
  isDragging
}: TemplateProps) {
  const SectionComponent = sectionComponents[section.type as keyof typeof sectionComponents];

  if (!SectionComponent) {
    return (
      <div className="p-4 border border-red-200 bg-red-50 rounded-lg">
        <p className="text-red-600 text-sm">
          Section component "{section.type}" not found
        </p>
      </div>
    );
  }

  const getLayoutClasses = () => {
    switch (template) {
      case "card-layout":
        return "bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden";
      case "split-layout":
        return "bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden";
      case "timeline-layout":
        return "relative";
      case "full-width-layout":
        return "bg-white border-t border-b border-gray-200";
      default:
        return "bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden";
    }
  };

  return (
    <div 
      className={`
        group relative transition-all duration-200
        ${getLayoutClasses()}
        ${isDragging ? 'ring-2 ring-blue-500 ring-opacity-50' : ''}
        hover:shadow-md
      `}
      style={{
        '--primary': colorScheme.primary,
        '--secondary': colorScheme.secondary,
        '--accent': colorScheme.accent,
        '--background': colorScheme.background,
        '--text': colorScheme.text,
        '--text-secondary': colorScheme.textSecondary,
      } as React.CSSProperties}
    >
      {/* Drag Handle */}
      <div
        {...dragHandleProps}
        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing z-10"
      >
        <div className="bg-gray-100 hover:bg-gray-200 rounded p-1">
          <GripVertical className="w-4 h-4 text-gray-500" />
        </div>
      </div>

      {/* Section Content */}
      <SectionComponent
        data={data}
        colorScheme={colorScheme}
        template={template}
      />
    </div>
  );
}

export default TemplateRenderer;