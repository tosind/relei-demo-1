"use client";

import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Copy, Download, Linkedin, Sparkles, Users, TrendingUp, Target } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { CaseStudy } from "../../../shared/schema";
import { useToast } from "@/hooks/use-toast";
import { getSectionsByIds, extractTextFromContent } from "@/lib/content-utils";

export default function LinkedInPost() {
  const [, params] = useRoute("/case-study/:id/linkedin");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const caseStudyId = params?.id;

  const { data: caseStudy, isLoading } = useQuery<CaseStudy>({
    queryKey: ['/api/case-studies', caseStudyId],
    enabled: !!caseStudyId
  });

  const [generatedPost, setGeneratedPost] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [sections, setSections] = useState<any>({});

  // Extract text from blocks (new structured format)
  const extractTextFromBlocks = (section: any, maxLength: number = 100) => {
    if (!section) return '';
    
    let text = '';
    if (section.blocks && Array.isArray(section.blocks)) {
      // New format: extract from blocks
      text = section.blocks
        .filter((block: any) => block.type === 'text' || block.type === 'heading')
        .map((block: any) => block.content)
        .join(' ');
    } else if (section.content) {
      // Legacy format: extract from content
      try {
        const blocks = JSON.parse(section.content);
        if (Array.isArray(blocks)) {
          text = blocks
            .filter((block: any) => block.type === 'text' || block.type === 'heading')
            .map((block: any) => block.content)
            .join(' ');
        } else {
          text = section.content;
        }
      } catch {
        text = section.content;
      }
    }
    
    return text.length > maxLength ? text.slice(0, maxLength) + '...' : text;
  };

  // Generate AI-powered LinkedIn post
  const generatePostMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/case-studies/${caseStudyId}/generate-linkedin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data.post;
    },
    onSuccess: (data) => {
      setGeneratedPost(data);
      setIsGenerating(false);
      toast({
        title: "LinkedIn post generated!",
        description: "Your professional post is ready to share"
      });
    },
    onError: (error) => {
      setIsGenerating(false);
      toast({
        title: "Generation failed",
        description: "Unable to generate LinkedIn post. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleGenerate = () => {
    if (!caseStudy) return;
    setIsGenerating(true);
    generatePostMutation.mutate();
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedPost);
      toast({
        title: "Copied to clipboard!",
        description: "Your LinkedIn post is ready to paste"
      });
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Please manually select and copy the text",
        variant: "destructive"
      });
    }
  };

  // Generate a sample LinkedIn post based on case study content
  useEffect(() => {
    if (caseStudy && !generatedPost) {
      // Extract content from structured sections
      const content = caseStudy.content as any;
      const sections = content?.sections || [];
      
      // Find sections by ID and store in state
      const challengeSection = sections.find((s: any) => s.id === 'challenge');
      const approachSection = sections.find((s: any) => s.id === 'approach');
      const solutionSection = sections.find((s: any) => s.id === 'solution');
      const resultsSection = sections.find((s: any) => s.id === 'results');

      // Store sections in state for use in JSX
      setSections({
        challenge: challengeSection,
        approach: approachSection,
        solution: solutionSection,
        results: resultsSection
      });

      const challengeText = extractTextFromBlocks(challengeSection, 100);
      const approachText = extractTextFromBlocks(approachSection, 120);
      const solutionText = extractTextFromBlocks(solutionSection, 100);
      const resultsText = extractTextFromBlocks(resultsSection, 100);

      const samplePost = `🚀 Just wrapped up an incredible project: ${caseStudy.title}

🎯 THE CHALLENGE
${challengeText}${challengeText.length >= 100 ? '...' : ''}

💡 OUR APPROACH  
${approachText}${approachText.length >= 120 ? '...' : ''}

🔧 THE SOLUTION
${solutionText}${solutionText.length >= 100 ? '...' : ''}

📈 THE RESULTS
${resultsText}${resultsText.length >= 100 ? '...' : ''}

Key takeaways:
✅ Innovation drives real business impact
✅ Collaboration makes the impossible possible  
✅ Every challenge is an opportunity to grow

What's your biggest project win this year? 👇

#CaseStudy #Innovation #ProjectManagement #BusinessGrowth #TeamWork ${caseStudy.company ? `#${caseStudy.company.replace(/\s+/g, '')}` : ''}`;

      setGeneratedPost(samplePost);
    }
  }, [caseStudy]);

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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              onClick={() => setLocation(`/case-study/${caseStudyId}/edit`)}
                              className="text-white hover:bg-[#7e55d6]"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Editor
            </Button>
            <div>
              <h1 className="text-xl font-bold text-white">LinkedIn Post Generator</h1>
              <p className="text-blue-100">Create professional social media content</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="outline"
              onClick={handleGenerate}
              disabled={isGenerating || generatePostMutation.isPending}
              className="bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {isGenerating || generatePostMutation.isPending ? 'Generating...' : 'AI Generate'}
            </Button>
            <Button 
              onClick={copyToClipboard}
              disabled={!generatedPost}
              className="bg-white text-blue-600 hover:bg-gray-100"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy Post
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* LinkedIn Post Editor */}
          <div className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-[#7e55d6] rounded-lg flex items-center justify-center">
                  <Linkedin className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">LinkedIn Post</h2>
                  <p className="text-sm text-gray-600">Edit your professional post</p>
                </div>
              </div>
              
              <Textarea
                value={generatedPost}
                onChange={(e) => setGeneratedPost(e.target.value)}
                placeholder="Your LinkedIn post will appear here..."
                className="min-h-[400px] resize-none border-gray-200 focus:border-purple-500 focus:ring-purple-500"
              />
              
              <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                <span>{generatedPost.length} / 3000 characters</span>
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    Professional tone
                  </span>
                  <span className="flex items-center gap-1">
                    <TrendingUp className="w-4 h-4" />
                    Engagement focused
                  </span>
                </div>
              </div>
            </Card>

            {/* Post Guidelines */}
            <Card className="p-6">
              <h3 className="text-md font-semibold text-gray-900 mb-3">LinkedIn Best Practices</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-start gap-2">
                  <Badge variant="secondary" className="mt-0.5 text-xs">TIP</Badge>
                  <p>Start with a hook to grab attention in the first line</p>
                </div>
                <div className="flex items-start gap-2">
                  <Badge variant="secondary" className="mt-0.5 text-xs">TIP</Badge>
                  <p>Use emojis and bullet points for visual appeal</p>
                </div>
                <div className="flex items-start gap-2">
                  <Badge variant="secondary" className="mt-0.5 text-xs">TIP</Badge>
                  <p>End with a question to encourage engagement</p>
                </div>
                <div className="flex items-start gap-2">
                  <Badge variant="secondary" className="mt-0.5 text-xs">TIP</Badge>
                  <p>Include 3-5 relevant hashtags for discoverability</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Preview */}
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-md font-semibold text-gray-900 mb-4">LinkedIn Preview</h3>
              
              {/* Mock LinkedIn Post */}
              <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                {/* Post Header */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-gray-600">
                      {caseStudy.author?.split(' ').map(n => n[0]).join('') || 'YN'}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{caseStudy.author || 'Your Name'}</p>
                    <p className="text-sm text-gray-600">Professional Title • Now</p>
                  </div>
                </div>

                {/* Post Content */}
                <div className="mb-4">
                  <p className="text-gray-900 whitespace-pre-line leading-relaxed">
                    {generatedPost || 'Your LinkedIn post preview will appear here...'}
                  </p>
                </div>

                {/* Post Stats */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>👍 Like</span>
                    <span>💬 Comment</span>
                    <span>🔄 Share</span>
                  </div>
                  <span className="text-xs text-gray-400">LinkedIn</span>
                </div>
              </div>
            </Card>

            {/* Case Study Highlights */}
            <Card className="p-6">
              <h3 className="text-md font-semibold text-gray-900 mb-4">Case Study Highlights</h3>
              <div className="space-y-3">
                {sections.challenge && (
                  <div className="flex items-center gap-3">
                    <Target className="w-5 h-5 text-red-500" />
                    <div>
                      <p className="font-medium text-gray-900">Challenge</p>
                      <p className="text-sm text-gray-600">
                        {extractTextFromBlocks(sections.challenge, 80)}
                      </p>
                    </div>
                  </div>
                )}
                {sections.results && (
                  <div className="flex items-center gap-3">
                    <TrendingUp className="w-5 h-5 text-green-500" />
                    <div>
                      <p className="font-medium text-gray-900">Results & Impact</p>
                      <p className="text-sm text-gray-600">
                        {extractTextFromBlocks(sections.results, 80)}
                      </p>
                    </div>
                  </div>
                )}
                {sections.approach && (
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-blue-500" />
                    <div>
                      <p className="font-medium text-gray-900">Approach</p>
                      <p className="text-sm text-gray-600">
                        {extractTextFromBlocks(sections.approach, 80)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}