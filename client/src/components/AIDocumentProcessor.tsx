'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, FileText, Brain, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface ProcessingResult {
  text: string;
  metadata: {
    fileName: string;
    fileType: string;
    extractionMethod: string;
    characterCount: number;
  };
}

interface CaseStudyResult {
  documentInfo: ProcessingResult['metadata'];
  caseStudy: {
    company_name: string;
    subtitle: string;
    challenges: string;
    process_approach: string;
    solutions: string;
    impact_metrics: string;
    client_testimonials?: string;
  };
}

interface ContentAnalysis {
  summary: string;
  keyTopics: string[];
  sentiment: string;
  readabilityScore: number;
  suggestedImprovements: string[];
}

export function AIDocumentProcessor() {
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processingResult, setProcessingResult] = useState<ProcessingResult | null>(null);
  const [caseStudyResult, setCaseStudyResult] = useState<CaseStudyResult | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ContentAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'extract' | 'generate' | 'analyze'>('extract');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setProcessingResult(null);
      setCaseStudyResult(null);
      setAnalysisResult(null);
      setError(null);
    }
  };

  const processDocument = async () => {
    if (!file) return;

    setProcessing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/process-document', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Processing failed: ${response.statusText}`);
      }

      const result = await response.json();
      setProcessingResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Processing failed');
    } finally {
      setProcessing(false);
    }
  };

  const generateCaseStudy = async () => {
    if (!file) return;

    setProcessing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/generate-case-study', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Case study generation failed: ${response.statusText}`);
      }

      const result = await response.json();
      setCaseStudyResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Case study generation failed');
    } finally {
      setProcessing(false);
    }
  };

  const analyzeContent = async () => {
    if (!processingResult?.text) {
      setError('Please extract document text first');
      return;
    }

    setProcessing(true);
    setError(null);

    try {
      const response = await apiRequest('/api/analyze-content', {
        method: 'POST',
        body: JSON.stringify({ text: processingResult.text }),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      setAnalysisResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Content analysis failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Document Processor</h1>
        <p className="text-gray-600">Extract text, generate case studies, and analyze content with AI</p>
      </div>

      {/* File Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Upload className="w-5 h-5 mr-2" />
            Upload Document
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <input
              type="file"
              accept=".pdf,.docx,.doc,.pptx,.ppt,.txt,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <FileText className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <p className="text-lg font-medium text-gray-900 mb-2">
                {file ? file.name : 'Choose a file to process'}
              </p>
              <p className="text-sm text-gray-500">
                Supports PDF, DOCX, DOC, PPTX, PPT, TXT, JPG, PNG files
              </p>
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Tab Navigation */}
      {file && (
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          {[
            { id: 'extract', label: 'Extract Text', icon: FileText },
            { id: 'generate', label: 'Generate Case Study', icon: Brain },
            { id: 'analyze', label: 'Analyze Content', icon: CheckCircle },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as typeof activeTab)}
              className={`flex-1 flex items-center justify-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === id
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="w-4 h-4 mr-2" />
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Action Buttons */}
      {file && (
        <div className="flex justify-center">
          {activeTab === 'extract' && (
            <Button
              onClick={processDocument}
              disabled={processing}
              className="px-6 py-2"
            >
              {processing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4 mr-2" />
                  Extract Text
                </>
              )}
            </Button>
          )}
          
          {activeTab === 'generate' && (
            <Button
              onClick={generateCaseStudy}
              disabled={processing}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700"
            >
              {processing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4 mr-2" />
                  Generate Case Study
                </>
              )}
            </Button>
          )}
          
          {activeTab === 'analyze' && (
            <Button
              onClick={analyzeContent}
              disabled={processing || !processingResult}
              className="px-6 py-2 bg-green-600 hover:bg-green-700"
            >
              {processing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Analyze Content
                </>
              )}
            </Button>
          )}
        </div>
      )}

      {/* Error Display */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-center text-red-800">
              <XCircle className="w-5 h-5 mr-2" />
              {error}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {processingResult && activeTab === 'extract' && (
        <Card>
          <CardHeader>
            <CardTitle>Extracted Text</CardTitle>
            <div className="text-sm text-gray-500">
              Method: {processingResult.metadata.extractionMethod} | 
              Characters: {processingResult.metadata.characterCount.toLocaleString()}
            </div>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
              <pre className="whitespace-pre-wrap text-sm font-mono">
                {processingResult.text.substring(0, 2000)}
                {processingResult.text.length > 2000 && '...\n\n[Content truncated for display]'}
              </pre>
            </div>
          </CardContent>
        </Card>
      )}

      {caseStudyResult && activeTab === 'generate' && (
        <Card>
          <CardHeader>
            <CardTitle>Generated Case Study</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold text-lg">{caseStudyResult.caseStudy.company_name}</h3>
              <p className="text-gray-600">{caseStudyResult.caseStudy.subtitle}</p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Challenges</h4>
                <p className="text-sm text-gray-700">{caseStudyResult.caseStudy.challenges}</p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Approach</h4>
                <p className="text-sm text-gray-700">{caseStudyResult.caseStudy.process_approach}</p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Solutions</h4>
                <p className="text-sm text-gray-700">{caseStudyResult.caseStudy.solutions}</p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Impact</h4>
                <p className="text-sm text-gray-700">{caseStudyResult.caseStudy.impact_metrics}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {analysisResult && activeTab === 'analyze' && (
        <Card>
          <CardHeader>
            <CardTitle>Content Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Summary</h4>
              <p className="text-sm text-gray-700">{analysisResult.summary}</p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Key Topics</h4>
                <div className="flex flex-wrap gap-2">
                  {analysisResult.keyTopics.map((topic, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-blue-100 text-blue-800 rounded-md text-xs"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Metrics</h4>
                <div className="space-y-1 text-sm">
                  <div>Sentiment: <span className="capitalize">{analysisResult.sentiment}</span></div>
                  <div>Readability: {analysisResult.readabilityScore}/10</div>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Suggested Improvements</h4>
              <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
                {analysisResult.suggestedImprovements.map((suggestion, index) => (
                  <li key={index}>{suggestion}</li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}