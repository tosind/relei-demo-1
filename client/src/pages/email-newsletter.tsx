"use client";

import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Copy, Download, Mail, Sparkles, Eye, Send } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { CaseStudy } from "../../../shared/schema";
import { useToast } from "@/hooks/use-toast";
import { getSectionsByIds, extractTextFromContent } from "@/lib/content-utils";

export default function EmailNewsletter() {
  const [, params] = useRoute("/case-study/:id/newsletter");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const caseStudyId = params?.id;

  const { data: caseStudy, isLoading } = useQuery<CaseStudy>({
    queryKey: ['/api/case-studies', caseStudyId],
    enabled: !!caseStudyId
  });

  const [newsletterContent, setNewsletterContent] = useState({
    subject: '',
    preheader: '',
    headline: '',
    summary: '',
    cta: '',
    link: ''
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [sections, setSections] = useState<any>({});

  // Extract text from blocks (new structured format)
  const extractTextFromBlocks = (section: any, maxLength: number = 150) => {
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

  // Generate AI-powered newsletter content
  const generateNewsletterMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest(`/api/case-studies/${caseStudyId}/generate-newsletter`, {
        method: 'POST'
      });
      return response.json();
    },
    onSuccess: (data) => {
      setNewsletterContent(data);
      toast({
        title: "Newsletter generated!",
        description: "Your email newsletter content is ready"
      });
    },
    onError: () => {
      toast({
        title: "Generation failed",
        description: "Unable to generate newsletter. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleGenerate = () => {
    setIsGenerating(true);
    generateNewsletterMutation.mutate();
    setIsGenerating(false);
  };

  const copyToClipboard = async () => {
    const emailTemplate = `Subject: ${newsletterContent.subject}

Preheader: ${newsletterContent.preheader}

${newsletterContent.headline}

${newsletterContent.summary}

${newsletterContent.cta}
${newsletterContent.link}`;

    try {
      await navigator.clipboard.writeText(emailTemplate);
      toast({
        title: "Copied to clipboard!",
        description: "Newsletter content is ready to paste"
      });
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Please manually select and copy the text",
        variant: "destructive"
      });
    }
  };

  // Generate sample newsletter content based on case study
  useEffect(() => {
    if (caseStudy && !newsletterContent.subject) {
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

      const challengeText = extractTextFromBlocks(challengeSection, 150);
      const approachText = extractTextFromBlocks(approachSection, 150);
      const solutionText = extractTextFromBlocks(solutionSection, 150);
      const resultsText = extractTextFromBlocks(resultsSection, 150);

      setNewsletterContent({
        subject: `Case Study: ${caseStudy.title} - Key Insights & Results`,
        preheader: `Discover how we solved ${challengeText.slice(0, 50)}...`,
        headline: `Case Study: ${caseStudy.title}`,
        summary: `In this month's case study, we explore how we tackled a significant challenge for ${caseStudy.company || 'our client'} and delivered exceptional results.

🎯 The Challenge: ${challengeText}

💡 Our Approach: ${approachText}

🔧 The Solution: ${solutionText}

📈 The Results: ${resultsText}

This project demonstrates our commitment to delivering innovative solutions that drive real business impact.`,
        cta: 'Read the full case study',
        link: `https://yourcompany.com/case-studies/${caseStudy.id}`
      });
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
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-8 py-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              onClick={() => setLocation(`/case-study/${caseStudyId}/edit`)}
              className="text-white hover:bg-purple-500"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Editor
            </Button>
            <div>
              <h1 className="text-xl font-bold text-white">Email Newsletter Creator</h1>
              <p className="text-purple-100">Design engaging email campaigns</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="outline"
              onClick={handleGenerate}
              disabled={isGenerating || generateNewsletterMutation.isPending}
              className="bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {isGenerating || generateNewsletterMutation.isPending ? 'Generating...' : 'AI Generate'}
            </Button>
            <Button 
              onClick={copyToClipboard}
              disabled={!newsletterContent.subject}
              className="bg-white text-purple-600 hover:bg-gray-100"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy Content
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Newsletter Editor */}
          <div className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-[#7e55d6] rounded-lg flex items-center justify-center">
                  <Mail className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Newsletter Content</h2>
                  <p className="text-sm text-gray-600">Edit your email newsletter</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Subject Line</label>
                  <Input
                    value={newsletterContent.subject}
                    onChange={(e) => setNewsletterContent(prev => ({...prev, subject: e.target.value}))}
                    placeholder="Compelling subject line..."
                    className="w-full"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {newsletterContent.subject.length}/50 characters (optimal: 30-50)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Preheader Text</label>
                  <Input
                    value={newsletterContent.preheader}
                    onChange={(e) => setNewsletterContent(prev => ({...prev, preheader: e.target.value}))}
                    placeholder="Preview text that appears after subject..."
                    className="w-full"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {newsletterContent.preheader.length}/90 characters (optimal: 40-90)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Headline</label>
                  <Input
                    value={newsletterContent.headline}
                    onChange={(e) => setNewsletterContent(prev => ({...prev, headline: e.target.value}))}
                    placeholder="Newsletter headline..."
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Summary</label>
                  <Textarea
                    value={newsletterContent.summary}
                    onChange={(e) => setNewsletterContent(prev => ({...prev, summary: e.target.value}))}
                    placeholder="Brief case study summary for newsletter..."
                    className="w-full h-32 resize-none"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {newsletterContent.summary.length} characters
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Call to Action</label>
                  <Input
                    value={newsletterContent.cta}
                    onChange={(e) => setNewsletterContent(prev => ({...prev, cta: e.target.value}))}
                    placeholder="Encourage readers to read the full case study..."
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Link</label>
                  <Input
                    value={newsletterContent.link}
                    onChange={(e) => setNewsletterContent(prev => ({...prev, link: e.target.value}))}
                    placeholder="Full case study URL..."
                    className="w-full"
                  />
                </div>
              </div>
            </Card>

            {/* Newsletter Best Practices */}
            <Card className="p-6">
              <h3 className="text-md font-semibold text-gray-900 mb-3">Newsletter Best Practices</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-start gap-2">
                  <Badge variant="secondary" className="mt-0.5 text-xs">TIP</Badge>
                  <p>Keep subject lines under 50 characters for mobile</p>
                </div>
                <div className="flex items-start gap-2">
                  <Badge variant="secondary" className="mt-0.5 text-xs">TIP</Badge>
                  <p>Use preheader text to extend your subject line</p>
                </div>
                <div className="flex items-start gap-2">
                  <Badge variant="secondary" className="mt-0.5 text-xs">TIP</Badge>
                  <p>Include clear value proposition in summary</p>
                </div>
                <div className="flex items-start gap-2">
                  <Badge variant="secondary" className="mt-0.5 text-xs">TIP</Badge>
                  <p>Use action-oriented CTA language</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Email Preview */}
          <div className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-md font-semibold text-gray-900">Email Preview</h3>
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-500">Desktop view</span>
                </div>
              </div>
              
              {/* Mock Email Interface */}
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                {/* Email Header */}
                <div className="bg-gray-100 px-4 py-2 border-b border-gray-200">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-600">from: newsletter@company.com</span>
                  </div>
                </div>

                {/* Subject Line */}
                <div className="p-4 border-b border-gray-200">
                  <p className="font-semibold text-gray-900">
                    {newsletterContent.subject || 'Subject line will appear here...'}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {newsletterContent.preheader || 'Preheader text preview...'}
                  </p>
                </div>

                {/* Email Content */}
                <div className="p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">
                    {newsletterContent.headline || 'Newsletter headline...'}
                  </h2>
                  
                  <div className="mb-6">
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                      {newsletterContent.summary || 'Newsletter summary content will appear here...'}
                    </p>
                  </div>

                  <div className="mb-4">
                    <p className="text-gray-700 mb-3">
                      {newsletterContent.cta || 'Call to action text...'}
                    </p>
                    
                    <Button className="bg-[#7e55d6] hover:bg-[#6b47c4] text-white">
                      Read Full Case Study
                    </Button>
                  </div>

                  {newsletterContent.link && (
                    <div className="text-xs text-gray-500 border-t border-gray-100 pt-4 mt-6">
                      <p>Link: <span className="text-blue-600">{newsletterContent.link}</span></p>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Case Study Content Preview */}
            <Card className="p-6">
              <h3 className="text-md font-semibold text-gray-900 mb-4">Case Study Content</h3>
              <div className="space-y-4">
                {sections.challenge && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">🎯 Challenge</h4>
                    <p className="text-sm text-gray-600">
                      {extractTextFromBlocks(sections.challenge, 120)}
                    </p>
                  </div>
                )}
                {sections.results && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">📈 Results & Impact</h4>
                    <p className="text-sm text-gray-600">
                      {extractTextFromBlocks(sections.results, 120)}
                    </p>
                  </div>
                )}
                {sections.approach && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">💡 Approach</h4>
                    <p className="text-sm text-gray-600">
                      {extractTextFromBlocks(sections.approach, 120)}
                    </p>
                  </div>
                )}
              </div>
            </Card>

            {/* Stats & Performance */}
            <Card className="p-6">
              <h3 className="text-md font-semibold text-gray-900 mb-4">Email Performance Metrics</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">85%</div>
                  <div className="text-sm text-gray-600">Avg Open Rate</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">12%</div>
                  <div className="text-sm text-gray-600">Avg Click Rate</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">3.2k</div>
                  <div className="text-sm text-gray-600">Subscribers</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">Mon</div>
                  <div className="text-sm text-gray-600">Best Send Day</div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}