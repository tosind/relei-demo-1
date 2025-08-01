import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface EnhancedCaseStudyButtonProps {
  fileIds: number[];
  onSuccess?: (caseStudyId: number) => void;
  className?: string;
}

export function EnhancedCaseStudyButton({ 
  fileIds, 
  onSuccess, 
  className = "" 
}: EnhancedCaseStudyButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const enhancedGenerationMutation = useMutation({
    mutationFn: async (data: {
      fileIds: number[];
      title?: string;
      author?: string;
      company?: string;
    }) => {
      return apiRequest('/api/case-studies/enhanced-from-upload', {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          'Content-Type': 'application/json',
        },
      });
    },
    onSuccess: (data) => {
      setIsGenerating(false);
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies'] });
      
      toast({
        title: "Enhanced Case Study Created!",
        description: `AI-powered case study "${data.title}" generated successfully with ${data.enhancementMetadata?.confidence ? Math.round(data.enhancementMetadata.confidence * 100) : 'unknown'}% confidence.`,
      });
      
      if (onSuccess && data.id) {
        onSuccess(data.id);
      }
    },
    onError: (error: any) => {
      setIsGenerating(false);
      console.error('Enhanced generation failed:', error);
      
      toast({
        title: "Enhanced Generation Failed",
        description: error.message || "Failed to create enhanced case study. Please try the standard creation method.",
        variant: "destructive",
      });
    },
  });

  const handleEnhancedGeneration = () => {
    if (fileIds.length === 0) {
      toast({
        title: "No Files Selected",
        description: "Please select at least one file to generate an enhanced case study.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    
    enhancedGenerationMutation.mutate({
      fileIds,
      title: undefined, // Let AI generate title
      author: "AI Enhanced",
      company: "Generated from Documents"
    });
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <Button
        onClick={handleEnhancedGeneration}
        disabled={isGenerating || fileIds.length === 0}
        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
        size="lg"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Generating Enhanced Case Study...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 mr-2" />
            Create Enhanced Case Study with AI
          </>
        )}
      </Button>
      
      <div className="flex flex-wrap gap-1 justify-center">
        <Badge variant="secondary" className="text-xs">
          🧠 AI-Powered Structure
        </Badge>
        <Badge variant="secondary" className="text-xs">
          📝 Enhanced Content
        </Badge>
        <Badge variant="secondary" className="text-xs">
          📊 Smart Analysis
        </Badge>
      </div>
      
      {isGenerating && (
        <div className="text-center text-sm text-gray-600">
          <p>AI is analyzing your documents and creating a comprehensive case study...</p>
          <p className="text-xs mt-1">This may take 30-60 seconds for best results</p>
        </div>
      )}
    </div>
  );
}