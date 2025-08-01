import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Download, Share2, Edit3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CompanyHeader } from "@/components/canva-editor/sections/CompanyHeader";
import { TableOfContents } from "@/components/canva-editor/sections/TableOfContents";
import { CompanyOverview } from "@/components/canva-editor/sections/CompanyOverview";
import { ChallengesObjectives } from "@/components/canva-editor/sections/ChallengesObjectives";
import { SWOT } from "@/components/canva-editor/sections/SWOT";
import { CompetitorAnalysis } from "@/components/canva-editor/sections/CompetitorAnalysis";
import { CostStructure } from "@/components/canva-editor/sections/CostStructure";
import { ProblemStatement } from "@/components/canva-editor/sections/ProblemStatement";
import { ProposedSolutions } from "@/components/canva-editor/sections/ProposedSolutions";
import { Recommendations } from "@/components/canva-editor/sections/Recommendations";
import { References } from "@/components/canva-editor/sections/References";
import { ContactUs } from "@/components/canva-editor/sections/ContactUs";
// @ts-ignore
import { sampleCaseStudy, colorSchemes } from "@/data/sampleData";

export default function BlueModernTemplate() {
  const [template] = useState("card-layout");
  const colorScheme = colorSchemes.blueModern;
  const data = sampleCaseStudy;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
              <h1 className="text-xl font-semibold text-gray-900">
                {data.clientName} - Case Study
              </h1>
            </div>
            
            <div className="flex items-center space-x-2">
              <Link href="/canva-editor">
                <Button variant="outline" size="sm">
                  <Edit3 className="w-4 h-4 mr-2" />
                  Edit in Canva Editor
                </Button>
              </Link>
              <Button variant="outline" size="sm">
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Case Study Content */}
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="space-y-8">
          <CompanyHeader data={data} colorScheme={colorScheme} template={template} />
          <TableOfContents data={data} colorScheme={colorScheme} template={template} />
          <CompanyOverview data={data} colorScheme={colorScheme} template={template} />
          <ChallengesObjectives data={data} colorScheme={colorScheme} template={template} />
          <SWOT data={data} colorScheme={colorScheme} template={template} />
          <CompetitorAnalysis data={data} colorScheme={colorScheme} template={template} />
          <CostStructure data={data} colorScheme={colorScheme} template={template} />
          <ProblemStatement data={data} colorScheme={colorScheme} template={template} />
          <ProposedSolutions data={data} colorScheme={colorScheme} template={template} />
          <Recommendations data={data} colorScheme={colorScheme} template={template} />
          <References data={data} colorScheme={colorScheme} template={template} />
          <ContactUs data={data} colorScheme={colorScheme} template={template} />
        </div>
      </div>
    </div>
  );
}