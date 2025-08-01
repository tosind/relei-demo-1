import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, FileText, MoreVertical, User, Settings, Upload } from "lucide-react";
import type { CaseStudy, InsertCaseStudy } from "@shared/schema";

interface SidebarProps {
  selectedCaseStudyId?: number;
}

export default function Sidebar({ selectedCaseStudyId }: SidebarProps) {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: caseStudies = [], isLoading } = useQuery<CaseStudy[]>({
    queryKey: ["/api/case-studies"]
  });

  const createMutation = useMutation({
    mutationFn: async (newCaseStudy: InsertCaseStudy) => {
      const response = await apiRequest("POST", "/api/case-studies", newCaseStudy);
      return response.json();
    },
    onSuccess: (newCaseStudy) => {
      queryClient.invalidateQueries({ queryKey: ["/api/case-studies"] });
      setLocation(`/case-study/${newCaseStudy.id}`);
    }
  });

  const handleCreateNew = () => {
    const newCaseStudy: InsertCaseStudy = {
      title: "Untitled Case Study",
      author: "John Doe",
      company: "Your Company",
      date: new Date().toISOString().split('T')[0],
      content: {
        sections: [
          {
            id: "1",
            type: "executive-summary",
            title: "Executive Summary",
            content: ""
          }
        ]
      },
      isArchived: "false"
    };
    
    createMutation.mutate(newCaseStudy);
  };

  const filteredCaseStudies = caseStudies.filter(study => 
    study.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    study.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const recentCaseStudies = filteredCaseStudies.filter(study => study.isArchived === "false");
  const archivedCaseStudies = filteredCaseStudies.filter(study => study.isArchived === "true");
  
  // Limit to show only 3 recent case studies
  const [showAllRecent, setShowAllRecent] = useState(false);
  const displayedRecentStudies = showAllRecent ? recentCaseStudies : recentCaseStudies.slice(0, 3);

  const formatLastModified = (date: string | Date) => {
    const now = new Date();
    const modified = new Date(date);
    const diffInHours = Math.floor((now.getTime() - modified.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Modified just now";
    if (diffInHours < 24) return `Modified ${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return "Modified 1 day ago";
    if (diffInDays < 7) return `Modified ${diffInDays} days ago`;
    return `Modified ${Math.floor(diffInDays / 7)} weeks ago`;
  };

  return (
    <div className="w-80 bg-white border-r border-slate-200 h-auto">


      {/* Action Buttons */}
      <div className="p-6 pt-6 border-b border-slate-200 space-y-3">
        <Button 
          onClick={handleCreateNew}
          disabled={createMutation.isPending}
          className="w-full bg-primary hover:bg-[#6b47c4] text-white font-medium flex items-center justify-center space-x-2"
        >
          <Plus size={16} />
          <span>New Case Study</span>
        </Button>
        <Button 
          onClick={() => setLocation("/upload")}
          variant="outline"
          className="w-full border-purple-200 text-purple-700 hover:bg-purple-50 font-medium flex items-center justify-center space-x-2"
        >
          <Upload size={16} />
          <span>Upload Files</span>
        </Button>
      </div>

      {/* Search */}
      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={14} />
          <Input
            type="text"
            placeholder="Search case studies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 text-sm"
          />
        </div>
      </div>

      {/* File List */}
      <div className="px-4 pb-4 max-h-96 overflow-y-auto">
        {/* Recent */}
        <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-3">
          Recent
        </div>
        
        {displayedRecentStudies.map((study) => (
          <div key={study.id} className="mb-2">
            <div 
              className={`flex items-center p-3 rounded-lg hover:bg-slate-50 cursor-pointer ${
                selectedCaseStudyId === study.id ? 'border-l-2 border-primary bg-slate-50' : ''
              }`}
              onClick={() => setLocation(`/case-study/${study.id}`)}
            >
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-slate-800 truncate">
                  {study.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {formatLastModified(study.lastModified)}
                </p>
              </div>
              <div className="ml-2 flex items-center space-x-1">
                <MoreVertical className="text-slate-400 cursor-pointer hover:text-slate-600" size={12} />
              </div>
            </div>
          </div>
        ))}

        {/* Show More button for recent studies */}
        {recentCaseStudies.length > 3 && (
          <div className="mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAllRecent(!showAllRecent)}
              className="w-full text-sm text-slate-600 hover:text-slate-800 hover:bg-slate-50"
            >
              {showAllRecent ? 'Show Less' : `Show More (${recentCaseStudies.length - 3} more)`}
            </Button>
          </div>
        )}

        {/* Archived - Only show if toggled and not empty */}
        {archivedCaseStudies.length > 0 && showAllRecent && (
          <>
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mt-6 mb-3">
              Archived ({archivedCaseStudies.length})
            </div>
            {archivedCaseStudies.slice(0, 2).map((study) => (
              <div key={study.id} className="mb-2">
                <div 
                  className="flex items-center p-3 rounded-lg hover:bg-slate-50 cursor-pointer opacity-75"
                  onClick={() => setLocation(`/case-study/${study.id}`)}
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-slate-600 truncate">
                      {study.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {formatLastModified(study.lastModified)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </>
        )}

        {isLoading && (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-3 rounded-lg">
                <div className="h-4 bg-slate-200 rounded animate-pulse mb-2"></div>
                <div className="h-3 bg-slate-200 rounded animate-pulse w-3/4"></div>
              </div>
            ))}
          </div>
        )}
      </div>


    </div>
  );
}
