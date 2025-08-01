import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useParams, Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Calendar, BarChart3, FileText, Settings, User, HelpCircle, Cloud, FolderOpen, Home as HomeIcon } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import TimelineView from "@/components/timeline-view";
import LeftSidebar from "@/components/left-sidebar";
import type { CaseStudy } from "@shared/schema";

export default function TimelinePage() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const caseStudyId = params?.id ? parseInt(params.id) : 0;

  const { data: caseStudy, isLoading: caseStudyLoading } = useQuery({
    queryKey: [`/api/case-studies/${caseStudyId}`],
    enabled: !!caseStudyId
  });

  const { data: timelineStages = [], isLoading: timelineLoading } = useQuery({
    queryKey: [`/api/case-studies/${caseStudyId}/timeline`],
    enabled: !!caseStudyId
  });

  const updateTimelineMutation = useMutation({
    mutationFn: (timelineStages: any[]) =>
      apiRequest(`/api/case-studies/${caseStudyId}/timeline`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timelineStages })
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/case-studies/${caseStudyId}/timeline`] });
      queryClient.invalidateQueries({ queryKey: [`/api/case-studies/${caseStudyId}`] });
    }
  });

  const isLoading = caseStudyLoading || timelineLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <LeftSidebar />
        <div className="flex-1 animate-pulse p-8">
          <div className="h-8 bg-gray-200 rounded mb-6"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!caseStudy) {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <LeftSidebar />
        <div className="flex-1 flex items-center justify-center">
          <Card className="w-96">
            <CardContent className="p-6 text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="font-medium text-gray-900 mb-2">Case Study Not Found</h3>
              <p className="text-sm text-gray-600 mb-4">
                The case study you're looking for doesn't exist or may have been deleted.
              </p>
              <Button onClick={() => setLocation("/")} variant="outline">
                Return to Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <LeftSidebar />
      <div className="flex-1">
        {/* Header */}
        <div className="bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation(`/case-study/${caseStudyId}`)}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Case Study
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-purple-600 rounded flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold text-gray-900">Timeline View</h1>
                  <p className="text-sm text-gray-500">{(caseStudy as CaseStudy)?.title}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-6">
          <div className="max-w-6xl mx-auto">
            <TimelineView
              caseStudyId={caseStudyId}
              title={(caseStudy as CaseStudy)?.title || "Case Study Timeline"}
              stages={timelineStages}
              onStageUpdate={(stageId: string, updates: any) => {
                const updatedStages = timelineStages.map((stage: any) => 
                  stage.id === stageId ? { ...stage, ...updates } : stage
                );
                updateTimelineMutation.mutate(updatedStages);
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}