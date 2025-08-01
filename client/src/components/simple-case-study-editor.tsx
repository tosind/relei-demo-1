import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Save, Eye, Download } from "lucide-react";
import type { CaseStudy } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { BlockEditor } from "./block-editor";

interface ExtractedImage {
  id: number;
  dataUrl: string;
  description?: string;
  tags?: string[];
  category?: string;
}

interface SimpleCaseStudyEditorProps {
  selectedCaseStudyId?: string;
}

interface ContentBlock {
  id: string;
  type: 'text' | 'image' | 'heading' | 'list' | 'columns';
  content: string;
  styles?: {
    fontSize?: string;
    fontWeight?: string;
    fontStyle?: string;
    textDecoration?: string;
    textAlign?: 'left' | 'center' | 'right';
    color?: string;
    backgroundColor?: string;
    fontFamily?: string;
    marginTop?: string;
    marginBottom?: string;
    listType?: 'bullet' | 'numbered';
    columnCount?: number;
  };
}

export default function SimpleCaseStudyEditor({ selectedCaseStudyId }: SimpleCaseStudyEditorProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "error">("saved");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempTitle, setTempTitle] = useState("");
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);

  // Fetch case study data
  const { data: caseStudy, isLoading } = useQuery({
    queryKey: ['/api/case-studies', selectedCaseStudyId],
    enabled: !!selectedCaseStudyId,
  });

  // Fetch extracted images with polling to detect new integrated images
  const { data: extractedImages = [] } = useQuery<ExtractedImage[]>({
    queryKey: ['/api/case-studies', selectedCaseStudyId, 'extracted-images'],
    enabled: !!selectedCaseStudyId,
    refetchInterval: 5000, // Poll every 5 seconds for new images
    refetchIntervalInBackground: true,
  });

  // Poll for case study updates to detect image integration
  const { refetch: refetchCaseStudy } = useQuery({
    queryKey: ['/api/case-studies', selectedCaseStudyId],
    enabled: !!selectedCaseStudyId,
    refetchInterval: 10000, // Poll every 10 seconds
    refetchIntervalInBackground: true,
  });

  // Initialize blocks from case study content
  useEffect(() => {
    if (caseStudy?.content) {
      const content = caseStudy.content;
      
      // Handle new block structure
      if (content.blocks && Array.isArray(content.blocks)) {
        console.log('📄 Loading blocks from case study:', content.blocks.length);
        setBlocks(content.blocks);
      }
      // Handle legacy section structure (convert to blocks)
      else if (content.sections && Array.isArray(content.sections)) {
        console.log('🔄 Converting sections to blocks');
        const convertedBlocks: ContentBlock[] = [];
        
        content.sections.forEach((section: any, sectionIndex: number) => {
          // Add section heading
          convertedBlocks.push({
            id: `heading-${section.id}`,
            type: 'heading',
            content: section.title,
            styles: { fontSize: '24px', fontWeight: 'bold', marginBottom: '16px' }
          });
          
          // Add section content blocks
          if (section.content && Array.isArray(section.content)) {
            section.content.forEach((block: any) => {
              convertedBlocks.push(block);
            });
          }
        });
        
        setBlocks(convertedBlocks);
      }
      // Handle empty content
      else {
        console.log('📝 No existing content, starting with default block');
        setBlocks([{
          id: `text-${Date.now()}`,
          type: 'text',
          content: 'Start writing your case study here...',
          styles: { fontSize: '16px', textAlign: 'left' }
        }]);
      }
    }
  }, [caseStudy]);

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async (data: { title?: string; content?: any }) => {
      return apiRequest(`/api/case-studies/${selectedCaseStudyId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    },
    onSuccess: () => {
      setSaveStatus("saved");
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies', selectedCaseStudyId] });
    },
    onError: (error) => {
      console.error('Save failed:', error);
      setSaveStatus("error");
      toast({
        title: "Save failed",
        description: "Please try again",
        variant: "destructive"
      });
    }
  });

  // Handle blocks change
  const handleBlocksChange = (newBlocks: ContentBlock[]) => {
    setBlocks(newBlocks);
    setSaveStatus("saving");
  };

  // Handle save
  const handleSave = (blocksToSave: ContentBlock[]) => {
    console.log('💾 Saving blocks:', blocksToSave.length);
    saveMutation.mutate({
      content: { blocks: blocksToSave }
    });
  };

  // Handle title save
  const handleTitleSave = async () => {
    if (tempTitle.trim() && tempTitle !== caseStudy?.title) {
      saveMutation.mutate({ title: tempTitle.trim() });
    }
    setIsEditingTitle(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading case study...</p>
        </div>
      </div>
    );
  }

  if (!caseStudy) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center text-gray-600">
          <p>Case study not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex-1 mr-4">
              {isEditingTitle ? (
                <div className="flex items-center gap-2">
                  <Input
                    value={tempTitle}
                    onChange={(e) => setTempTitle(e.target.value)}
                    onBlur={handleTitleSave}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleTitleSave();
                      if (e.key === 'Escape') setIsEditingTitle(false);
                    }}
                    className="text-2xl font-bold border-none p-0 focus:ring-0"
                    autoFocus
                  />
                </div>
              ) : (
                <h1 
                  className="text-2xl font-bold text-gray-900 cursor-pointer hover:text-blue-600 transition-colors"
                  onClick={() => {
                    setTempTitle(caseStudy.title);
                    setIsEditingTitle(true);
                  }}
                >
                  {caseStudy.title}
                </h1>
              )}
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                <span>By {caseStudy.author}</span>
                <span>•</span>
                <span>{caseStudy.company}</span>
                <span>•</span>
                <span>{new Date(caseStudy.date).toLocaleDateString()}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 text-sm">
                {saveStatus === "saving" && (
                  <div className="flex items-center gap-2 text-blue-600">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    <span>Saving...</span>
                  </div>
                )}
                {saveStatus === "saved" && (
                  <span className="text-green-600">Saved</span>
                )}
                {saveStatus === "error" && (
                  <span className="text-red-600">Save failed</span>
                )}
              </div>
              
              <Button variant="outline" size="sm">
                <Eye className="w-4 h-4 mr-2" />
                Preview
              </Button>
              
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              
              <Button 
                size="sm"
                onClick={() => handleSave(blocks)}
                disabled={saveMutation.isPending}
              >
                <Save className="w-4 h-4 mr-2" />
                Save
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Block Editor */}
      <div className="max-w-4xl mx-auto">
        <BlockEditor
          initialBlocks={blocks}
          onChange={handleBlocksChange}
          onSave={handleSave}
          extractedImages={extractedImages.map(img => ({
            id: img.id,
            dataUrl: img.dataUrl,
            fileName: img.description || 'Extracted Image',
            description: img.description
          }))}
        />
      </div>
    </div>
  );
}