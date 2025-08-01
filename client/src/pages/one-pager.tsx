"use client";

import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Download, Image as ImageIcon } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { CaseStudy } from "../../../shared/schema";
import { getSectionsByIds, extractTextFromContent } from "@/lib/content-utils";

export default function OnePager() {
  const [, params] = useRoute("/case-study/:id/one-pager");
  const [, setLocation] = useLocation();
  const caseStudyId = params?.id;

  const { data: caseStudy, isLoading } = useQuery<CaseStudy>({
    queryKey: ['/api/case-studies', caseStudyId],
    enabled: !!caseStudyId
  });

  const { data: extractedImages } = useQuery({
    queryKey: ['/api/case-studies', caseStudyId, 'extracted-images'],
    queryFn: () => apiRequest(`/api/case-studies/${caseStudyId}/extracted-images`),
    enabled: !!caseStudyId
  });

  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      // Create PDF export of the one-pager
      const response = await apiRequest(`/api/case-studies/${caseStudyId}/export`, {
        method: 'POST',
        body: JSON.stringify({ format: 'one-pager-pdf' })
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${caseStudy?.title || 'case-study'}-one-pager.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading case study...</p>
        </div>
      </div>
    );
  }

  if (!caseStudy) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Case study not found</p>
          <Button 
            variant="outline" 
            onClick={() => setLocation('/case-studies')}
            className="mt-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Case Studies
          </Button>
        </div>
      </div>
    );
  }

  // Extract content from structured sections
  const sections = getSectionsByIds(caseStudy, ['challenge', 'approach', 'solution', 'results']);
  const challengeSection = sections.find(s => s.id === 'challenge');
  const approachSection = sections.find(s => s.id === 'approach');
  const solutionSection = sections.find(s => s.id === 'solution');
  const resultsSection = sections.find(s => s.id === 'results');

  // Get the first extracted image for the left side
  const featuredImage = extractedImages?.[0];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-8 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              onClick={() => setLocation(`/case-study/${caseStudyId}/edit`)}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Editor
            </Button>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">One-Pager View</h1>
              <p className="text-sm text-gray-600">Executive summary format</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              onClick={handleExport}
              disabled={isExporting}
                              className="bg-[#7e55d6] hover:bg-[#6b47c4] text-white"
            >
              <Download className="w-4 h-4 mr-2" />
              {isExporting ? 'Exporting...' : 'Export PDF'}
            </Button>
          </div>
        </div>
      </div>

      {/* One-Pager Slide Content - 16:9 Aspect Ratio */}
      <div className="flex items-center justify-center min-h-screen bg-gray-50 p-6">
        <div className="w-full max-w-7xl bg-white shadow-2xl" style={{ aspectRatio: '16/9' }}>
          <div className="h-full flex flex-col">
            {/* Header with Title - Fixed Height */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-8 flex-shrink-0">
              <h1 className="text-4xl font-bold mb-2 leading-tight">
                {caseStudy.title}
              </h1>
              <div className="h-1 w-24 bg-blue-300 rounded"></div>
            </div>

            {/* Main Content Area - Fills remaining space */}
            <div className="flex-1 flex">
              {/* Left: Featured Image (40% of content area) */}
              <div className="w-2/5 bg-gray-50 p-8 flex items-center justify-center">
                {featuredImage ? (
                  <div className="w-full h-full max-h-96 bg-white rounded-lg shadow-lg overflow-hidden border">
                    <img 
                      src={featuredImage.image_data || featuredImage.imageData} 
                      alt="Case study visual"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-full h-full max-h-96 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
                    <div className="text-center text-gray-500">
                      <ImageIcon className="w-16 h-16 mx-auto mb-3" />
                      <p className="text-lg font-medium">Visual Content</p>
                      <p className="text-sm">Image placeholder</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Three Sections in Columns (60% of content area) */}
              <div className="w-3/5 p-8 flex flex-col justify-between">
                {/* Challenge */}
                <div className="mb-6">
                  <div className="flex items-center mb-3">
                    <div className="w-3 h-3 bg-red-500 rounded-full mr-3"></div>
                    <h3 className="text-2xl font-bold text-gray-900">Challenge</h3>
                  </div>
                  <div className="text-gray-700 leading-relaxed text-base pl-6">
                    {challengeSection?.rawContent ? (
                      <div className="prose max-w-none">
                        {extractTextFromContent(challengeSection.rawContent, 200)}
                      </div>
                    ) : (
                      <p className="text-gray-500 italic">Key challenges and problems identified...</p>
                    )}
                  </div>
                </div>

                {/* Approach */}
                <div className="mb-6">
                  <div className="flex items-center mb-3">
                    <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                    <h3 className="text-2xl font-bold text-gray-900">Approach</h3>
                  </div>
                  <div className="text-gray-700 leading-relaxed text-base pl-6">
                    {approachSection?.rawContent ? (
                      <div className="prose max-w-none">
                        {extractTextFromContent(approachSection.rawContent, 200)}
                      </div>
                    ) : (
                      <p className="text-gray-500 italic">Strategic methodology and implementation...</p>
                    )}
                  </div>
                </div>

                {/* Outcome */}
                <div>
                  <div className="flex items-center mb-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                    <h3 className="text-2xl font-bold text-gray-900">Outcome</h3>
                  </div>
                  <div className="text-gray-700 leading-relaxed text-base pl-6">
                    {resultsSection?.rawContent ? (
                      <div className="prose max-w-none">
                        {extractTextFromContent(resultsSection.rawContent, 200)}
                      </div>
                    ) : solutionSection?.rawContent ? (
                      <div className="prose max-w-none">
                        {extractTextFromContent(solutionSection.rawContent, 200)}
                      </div>
                    ) : (
                      <p className="text-gray-500 italic">Results achieved and impact delivered...</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer with branding/metadata */}
            <div className="bg-gray-100 px-8 py-4 flex justify-between items-center text-sm text-gray-600 flex-shrink-0">
              <div>Case Study Overview</div>
              <div>{caseStudy.author || "Business Analysis"}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}