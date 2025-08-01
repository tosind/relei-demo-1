import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { 
  Upload as UploadIcon, 
  FileText, 
  Image as ImageIcon, 
  File,
  X,
  CheckCircle,
  AlertCircle,
  Search,
  Home as HomeIcon,
  User,
  Settings,
  HelpCircle,
  Brain,
  Loader2,
  Sparkles,
  BarChart3,
  Lightbulb,
  Zap,
  Target,
  Info,
  Cloud,
  Command,
  Clock,
  Trash2,
  Plus
} from "lucide-react";
import { SiGoogledrive, SiBox } from "react-icons/si";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { EnhancedCaseStudyButton } from "@/components/enhanced-case-study-button";
import Layout, { PageHeader, MainContent } from "@/components/layout";

// Component to display extracted images from a file
const ExtractedImagesViewer = ({ fileId }: { fileId: number }) => {
  const { data: images = [], isLoading } = useQuery({
    queryKey: ['extracted-images', fileId],
    queryFn: () => fetch(`/api/uploads/${fileId}/extracted-images`).then(res => res.json())
  });

  if (isLoading) {
    return <div className="text-xs text-gray-500">Loading images...</div>;
  }

  if (images.length === 0) {
    return <div className="text-xs text-gray-500">No images extracted</div>;
  }

  return (
    <div className="space-y-2">
      <h4 className="text-xs font-medium text-gray-700">Extracted Images ({images.length})</h4>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-48 overflow-y-auto">
        {images.slice(0, 12).map((image: any) => (
          <div key={image.id} className="relative">
            <img
              src={image.imageData?.startsWith('data:') 
                ? image.imageData 
                : `data:image/${image.format || 'png'};base64,${image.imageData}`}
              alt={image.analysis || `Image ${image.id}`}
              className="w-full h-16 object-cover rounded border border-gray-200"
              onError={(e) => {
                console.error('Failed to load image:', image.id);
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-50 transition-all rounded flex items-center justify-center">
              <span className="text-white text-xs opacity-0 hover:opacity-100 text-center p-1">
                Page {image.pageNumber || image.id}
              </span>
            </div>
          </div>
        ))}
      </div>
      {images.length > 12 && (
        <div className="text-xs text-gray-500">
          + {images.length - 12} more images available in case study
        </div>
      )}
    </div>
  );
};

interface UploadedFile {
  id: string;
  file: File;
  progress: number;
  status: "uploading" | "completed" | "error";
  type: string;
}

interface ProcessingResult {
  text: string;
  extractedText?: string;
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

// Utility function to format file sizes
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default function Upload() {
  const [, setLocation] = useLocation();
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<number[]>([]);
  const [uploadProgress, setUploadProgress] = useState<{
    isProcessing: boolean;
    stage: string;
    progress: number;
    message: string;
  }>({
    isProcessing: false,
    stage: '',
    progress: 0,
    message: ''
  });

  
  // AI Processing states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processingResult, setProcessingResult] = useState<ProcessingResult | null>(null);
  const [caseStudyResult, setCaseStudyResult] = useState<CaseStudyResult | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ContentAnalysis | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'recent' | 'old'>('recent');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch uploaded files from database with date filtering
  const { data: serverFiles = [] } = useQuery<any[]>({
    queryKey: ["/api/uploads"],
    staleTime: 0
  });

  // Filter files based on active tab
  const filteredFiles = serverFiles.filter((file) => {
    const uploadDate = new Date(file.uploadedAt);
    const daysSinceUpload = (Date.now() - uploadDate.getTime()) / (1000 * 60 * 60 * 24);
    
    if (activeTab === 'recent') {
      return daysSinceUpload <= 7; // Files from last 7 days
    } else {
      return daysSinceUpload > 7; // Files older than 7 days
    }
  });

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  }, []);

  const uploadMutation = useMutation({
    mutationFn: async (files: File[]) => {
      console.log('🚀 Starting upload mutation for files:', files.map(f => f.name));
      // Start progress tracking
      setUploadProgress({
        isProcessing: true,
        stage: 'uploading',
        progress: 10,
        message: 'Uploading files...'
      });

      const formData = new FormData();
      files.forEach(file => {
        formData.append('files', file);
      });
      
      // Add tracking ID for debugging
      const trackingId = `upload-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      console.log('🔵 Starting upload with tracking ID:', trackingId);

      // Simulate progress updates during upload
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev.stage === 'uploading' && prev.progress < 30) {
            return { ...prev, progress: prev.progress + 5 };
          } else if (prev.stage === 'uploading') {
            return { 
              ...prev, 
              stage: 'extracting',
              progress: 40,
              message: 'Extracting content from documents...'
            };
          } else if (prev.stage === 'extracting' && prev.progress < 60) {
            return { ...prev, progress: prev.progress + 3 };
          } else if (prev.stage === 'extracting') {
            return {
              ...prev,
              stage: 'analyzing',
              progress: 70,
              message: 'Analyzing images with AI...'
            };
          } else if (prev.stage === 'analyzing' && prev.progress < 85) {
            return { ...prev, progress: prev.progress + 2 };
          } else if (prev.stage === 'analyzing') {
            return {
              ...prev,
              stage: 'generating',
              progress: 90,
              message: 'Generating case study structure...'
            };
          }
          return prev;
        });
      }, 500);

      try {
        const response = await fetch('/api/uploads', {
          method: 'POST',
          body: formData,
        });
        
        console.log('📡 Upload response status:', response.status);
        console.log('📡 Upload response headers:', response.headers);

        clearInterval(progressInterval);

        if (!response.ok) {
          throw new Error(`Upload failed: ${response.statusText}`);
        }

        setUploadProgress(prev => ({
          ...prev,
          progress: 100,
          message: 'Processing complete!'
        }));

        const jsonData = await response.json();
        console.log('📡 Raw JSON response:', jsonData);
        console.log('📡 Response case study ID:', jsonData?.caseStudy?.id);
        console.log('📡 Response case study object:', jsonData?.caseStudy);
        console.log('📡 Full response keys:', Object.keys(jsonData || {}));
        
        // Check for any stored state that might interfere
        console.log('🔵 LocalStorage keys:', Object.keys(localStorage));
        console.log('🔵 SessionStorage keys:', Object.keys(sessionStorage));
        console.log('🔵 Window location before redirect:', window.location.href);
        
        return jsonData;
      } catch (error) {
        clearInterval(progressInterval);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log('📤 Upload success data:', JSON.stringify(data, null, 2));
      
      // Check if case study was auto-generated
      if (data?.caseStudy?.id) {
        const newCaseStudyId = data.caseStudy.id;
        console.log('✅ NEW CASE STUDY DETECTED - ID:', newCaseStudyId);
        
        // Force page reload to break out of any cached state
        const redirectUrl = `/case-study/${newCaseStudyId}/edit`;
        console.log('🔴 UPLOAD SUCCESS REDIRECT - NEW CASE STUDY ID:', newCaseStudyId);
        console.log('🔴 REDIRECT URL:', redirectUrl);
        console.log('🔴 CURRENT TIME:', new Date().toISOString());
        
        // Add a visible indicator and alert to debug
        document.body.style.border = '5px solid green';
        console.warn(`🚨 REDIRECTING TO CASE STUDY ${newCaseStudyId} - URL: ${redirectUrl}`);
        
        // Add timestamp to force cache bypass
        const timestampedUrl = `${redirectUrl}?t=${Date.now()}`;
        console.log('🔵 Final redirect URL with timestamp:', timestampedUrl);
        
        // Clear any potential wouter cache
        queryClient.clear();
        
        // Use replace to prevent back button issues
        window.location.replace(timestampedUrl);
        
        // Fallback in case replace doesn't work
        setTimeout(() => {
          const currentPath = window.location.pathname;
          const expectedPath = `/case-study/${newCaseStudyId}/edit`;
          console.log('🔵 Checking redirect - Current:', currentPath, 'Expected:', expectedPath);
          if (!currentPath.includes(newCaseStudyId)) {
            console.error('🚨 REDIRECT FAILED - FORCING NAVIGATION TO:', newCaseStudyId);
            window.location.href = timestampedUrl;
          }
        }, 100);
      } else if (data?.files?.length > 0 || (Array.isArray(data) && data.length > 0)) {
        // Files uploaded but no case study created - show success message
        console.log('📁 Files uploaded, no case study:', data);
        
        // Force refresh the file list
        queryClient.invalidateQueries({ queryKey: ['/api/uploads'] });
        
        setUploadProgress({
          isProcessing: false,
          stage: '',
          progress: 0,
          message: ''
        });
        toast({
          title: "Files uploaded successfully",
          description: "Your files have been uploaded and are ready to use."
        });
      } else {
        console.warn('⚠️ Unexpected upload response format:', data);
        console.error('🔴 REDIRECT FAILED - No case study ID found in response');
        console.error('🔴 Response structure:', {
          type: typeof data,
          keys: data ? Object.keys(data) : 'null',
          stringified: JSON.stringify(data)
        });
        setUploadProgress({
          isProcessing: false,
          stage: '',
          progress: 0,
          message: ''
        });
        toast({
          title: "Upload completed",
          description: "Files processed successfully."
        });
      }
    },
    onError: (error: any) => {
      // Ignore redirect errors
      if (error?.message === "REDIRECT_IN_PROGRESS") {
        return;
      }
      
      setUploadProgress({
        isProcessing: false,
        stage: '',
        progress: 0,
        message: ''
      });
      toast({
        title: "Upload failed",
        description: "There was an error uploading your files. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleFiles = (files: File[]) => {
    // Add files to local state for preview
    const newFiles = files.map(file => ({
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      file,
      progress: 0,
      status: "uploading" as const,
      type: getFileType(file)
    }));

    setUploadedFiles(prev => [...prev, ...newFiles]);

    // Simulate progress for UI
    newFiles.forEach(newFile => simulateUpload(newFile.id));

    // Set first file for AI processing
    if (files.length > 0 && !selectedFile) {
      setSelectedFile(files[0]);
    }

    // Actually upload files
    uploadMutation.mutate(files);
  };

  // AI Processing Functions
  const processDocument = async (file: File) => {
    if (!file) return;

    setProcessing(true);
    setAiError(null);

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
      toast({
        title: "Document processed successfully",
        description: `Extracted ${result.metadata.characterCount.toLocaleString()} characters using ${result.metadata.extractionMethod}`
      });
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Processing failed';
      setAiError(error);
      toast({
        title: "Processing failed",
        description: error,
        variant: "destructive"
      });
    } finally {
      setProcessing(false);
    }
  };

  const generateCaseStudy = async (file: File) => {
    if (!file) return;

    setProcessing(true);
    setAiError(null);

    try {
      // First upload the file to get a file ID
      const formData = new FormData();
      formData.append('files', file);

      const uploadResponse = await fetch('/api/uploads', {
        method: 'POST',
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error(`File upload failed: ${uploadResponse.statusText}`);
      }

      const uploadResult = await uploadResponse.json();
      console.log('📤 Upload result:', uploadResult);
      
      // Check if case study was auto-generated during upload
      if (uploadResult.caseStudy?.id) {
        const autoGeneratedId = uploadResult.caseStudy.id;
        console.log('✅ Using auto-generated case study ID:', autoGeneratedId);
        
        toast({
          title: "Case study created successfully!",
          description: `Document processed! Opening case study ${autoGeneratedId}...`
        });

        // Clear all caches and redirect immediately with cache-busting
        queryClient.clear();
        queryClient.invalidateQueries();
        console.log('🔄 Redirecting to auto-generated case study:', autoGeneratedId);
        
        // Immediate redirect - no delays
        window.location.href = `/case-study/${autoGeneratedId}/edit`;
        return;
      }

      // Fallback: if no auto-generation, create manually
      const fileId = uploadResult.files?.[0]?.id || uploadResult[0]?.id;
      if (!fileId) {
        throw new Error('Failed to get file ID from upload');
      }

      // Create enhanced case study using the uploaded file
      const enhancedResponse = await fetch('/api/case-studies/enhanced-from-upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileIds: [fileId],
          title: file.name.replace(/\.[^/.]+$/, ""), // Remove file extension
          author: "AI Generated",
          company: "Your Company"
        }),
      });

      if (!enhancedResponse.ok) {
        throw new Error(`Enhanced case study generation failed: ${enhancedResponse.statusText}`);
      }

      const caseStudy = await enhancedResponse.json();
      console.log('🎯 Created fallback case study with ID:', caseStudy.id);
      
      toast({
        title: "Case study created successfully!",
        description: `Opening case study ${caseStudy.id}...`
      });

      // Clear all caches and redirect with the correct ID
      queryClient.clear();
      console.log('🔄 Redirecting to case study:', caseStudy.id);
      window.location.href = `/case-study/${caseStudy.id}/edit`;
      
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Case study generation failed';
      setAiError(error);
      toast({
        title: "Generation failed",
        description: error,
        variant: "destructive"
      });
    } finally {
      setProcessing(false);
    }
  };

  const analyzeContent = async () => {
    if (!processingResult?.text) {
      setAiError('Please extract document text first');
      return;
    }

    setProcessing(true);
    setAiError(null);

    try {
      const response = await apiRequest('/api/analyze-content', {
        method: 'POST',
        body: JSON.stringify({ text: processingResult.text }),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      setAnalysisResult(response);
      toast({
        title: "Content analyzed successfully",
        description: "AI analysis complete with insights and suggestions"
      });
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Content analysis failed';
      setAiError(error);
      toast({
        title: "Analysis failed",
        description: error,
        variant: "destructive"
      });
    } finally {
      setProcessing(false);
    }
  };

  const simulateUpload = (fileId: string) => {
    const interval = setInterval(() => {
      setUploadedFiles(prev => prev.map(file => {
        if (file.id === fileId) {
          const newProgress = Math.min(file.progress + Math.random() * 30, 100);
          const newStatus = newProgress === 100 ? "completed" : "uploading";
          return { ...file, progress: newProgress, status: newStatus };
        }
        return file;
      }));
    }, 500);

    setTimeout(() => {
      clearInterval(interval);
      setUploadedFiles(prev => prev.map(file => 
        file.id === fileId ? { ...file, progress: 100, status: "completed" } : file
      ));
    }, 3000);
  };

  const getFileType = (file: File): string => {
    if (file.type.startsWith('image/')) return 'image';
    if (file.type.includes('pdf')) return 'pdf';
    if (file.type.includes('document') || file.type.includes('docx')) return 'document';
    if (file.type.includes('presentation') || file.type.includes('pptx')) return 'presentation';
    return 'file';
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image':
        return <ImageIcon className="w-5 h-5" />;
      case 'pdf':
      case 'document':
      case 'presentation':
        return <FileText className="w-5 h-5" />;
      default:
        return <File className="w-5 h-5" />;
    }
  };

  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
  };

  const connectToService = (service: string) => {
    console.log(`Connecting to ${service}...`);
    // This would normally trigger OAuth flow
    alert(`Would connect to ${service} (OAuth integration needed)`);
  };

  const toggleFileSelection = (fileId: number) => {
    setSelectedFiles(prev => 
      prev.includes(fileId) 
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    );
  };

  const createCaseStudyFromFiles = () => {
    if (selectedFiles.length === 0) {
      toast({
        title: "No files selected",
        description: "Please select at least one file to create a case study.",
        variant: "destructive"
      });
      return;
    }

    // Navigate to home with selected file IDs
    const params = new URLSearchParams({ fileIds: selectedFiles.join(',') });
    setLocation(`/?${params.toString()}`);
  };

  // Delete file mutation
  const deleteFileMutation = useMutation({
    mutationFn: async (fileId: number) => {
      return apiRequest(`/api/uploads/${fileId}`, {
        method: 'DELETE'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/uploads'] });
      toast({
        title: "File deleted",
        description: "The file has been successfully deleted."
      });
    },
    onError: (error) => {
      toast({
        title: "Delete failed",
        description: "Failed to delete the file. Please try again.",
        variant: "destructive"
      });
    }
  });

  const deleteFile = (fileId: number) => {
    if (confirm('Are you sure you want to delete this file? This action cannot be undone.')) {
      deleteFileMutation.mutate(fileId);
      // Remove from selected files if it was selected
      setSelectedFiles(prev => prev.filter(id => id !== fileId));
    }
  };

  return (
    <Layout>
      <PageHeader title="Create new case study">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            type="text"
            placeholder="Search"
            className="pl-10 pr-12 w-64 bg-gray-50 focus:bg-white"
          />
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-1 text-xs text-gray-400">
            <Command className="w-3 h-3" />
            <span>K</span>
          </div>
        </div>
      </PageHeader>
      
      <MainContent className="px-6 py-8">
        <div className="w-full">
          <div className="mb-6">
            <h2 className="text-lg font-medium text-gray-900 mb-2">Select files</h2>
            <p className="text-sm text-gray-500">Upload or select project files from your file drive.</p>
          </div>

          {/* Upload area */}
          <div className="mb-8">
            <div
              className={`relative rounded-lg border-2 border-dashed py-16 px-6 transition-colors cursor-pointer w-full ${
                uploadProgress.isProcessing 
                  ? 'bg-blue-50 border-blue-300' 
                  : dragActive 
                    ? 'bg-blue-50 border-blue-300' 
                    : 'bg-gray-50 border-gray-300 hover:bg-gray-100 hover:border-gray-400'
              }`}
              onDragEnter={!uploadProgress.isProcessing ? handleDrag : undefined}
              onDragLeave={!uploadProgress.isProcessing ? handleDrag : undefined}
              onDragOver={!uploadProgress.isProcessing ? handleDrag : undefined}
              onDrop={!uploadProgress.isProcessing ? handleDrop : undefined}
              onClick={() => !uploadProgress.isProcessing && fileInputRef.current?.click()}
            >
              <div className="text-center">
                {uploadProgress.isProcessing ? (
                  <div className="space-y-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4 animate-pulse">
                      <Loader2 className="w-6 h-6 text-purple-600 animate-spin" />
                    </div>
                    <div className="space-y-2">
                      <p className="text-purple-900 font-medium">{uploadProgress.message}</p>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-purple-600 h-2 rounded-full transition-all duration-500 ease-out"
                          style={{ width: `${uploadProgress.progress}%` }}
                        ></div>
                      </div>
                      <p className="text-sm text-purple-600">{uploadProgress.progress}% complete</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="mx-auto w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                      <svg className="w-6 h-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                    <div className="text-sm text-gray-600 mb-2">
                      <span className="text-gray-700">
                        Click to upload
                      </span>
                      <span className="text-gray-500"> or drag and drop up to [n] files</span>
                    </div>
                    <p className="text-xs text-gray-500">PDF, PPT, DOC (max. 20MB)</p>
                  </>
                )}
              </div>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.ppt,.pptx,.doc,.docx,.mp4,.fig"
              onChange={(e) => e.target.files && !uploadProgress.isProcessing && handleFiles(Array.from(e.target.files))}
              className="hidden"
              disabled={uploadProgress.isProcessing}
            />
          </div>

          {/* Uploaded files list */}
          {uploadedFiles.length > 0 && (
            <div className="mb-8 space-y-4">
              {uploadedFiles.map((file) => (
                <div key={file.id} className="bg-white rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      {getFileIcon(file.type)}
                      <div>
                        <div className="text-sm font-medium text-gray-900">{file.file.name}</div>
                        <div className="text-xs text-gray-500 flex items-center space-x-2">
                          <span>
                            {formatFileSize(file.file.size * (file.progress / 100))} of {formatFileSize(file.file.size)}
                          </span>
                          {file.status === 'completed' && (
                            <>
                              <CheckCircle className="w-3 h-3 text-green-500" />
                              <span className="text-green-600">Complete</span>
                            </>
                          )}
                          {file.status === 'uploading' && (
                            <>
                                              <Clock className="w-3 h-3 text-purple-500" />
                <span className="text-purple-600">Uploading...</span>
                            </>
                          )}
                          {file.status === 'error' && (
                            <>
                              <Trash2 className="w-3 h-3 text-red-500" />
                              <span className="text-red-600">Failed</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setUploadedFiles(prev => prev.filter(f => f.id !== file.id))}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="relative">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${file.progress}%` }}
                      />
                    </div>
                    <div className="absolute right-0 top-3 text-xs text-gray-500">
                      {file.progress}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Action buttons */}
          {uploadedFiles.length > 0 && uploadedFiles.every(f => f.status === 'completed') && (
            <div className="flex items-center justify-between mb-8">
              <Button 
                variant="outline" 
                className="flex items-center space-x-2"
                onClick={async () => {
                  setProcessing(true);
                  try {
                    // Get the most recent uploaded file from our state
                    const response = await fetch('/api/uploads');
                    const uploads = await response.json();
                    
                    if (uploads.length > 0) {
                      const latestUpload = uploads[0];
                      
                      // Fetch extracted images for this file
                      const imagesResponse = await fetch(`/api/uploads/${latestUpload.id}/extracted-images`);
                      const extractedImages = await imagesResponse.json();
                      
                      // Create comprehensive extracted content display
                      const textContent = latestUpload.extractedContent || "No text content extracted";
                      const imagesSummary = extractedImages.length > 0 
                        ? `\n\n--- EXTRACTED IMAGES (${extractedImages.length}) ---\n${extractedImages.map((img, idx) => `${idx + 1}. ${img.analysis || `Image ${img.id}`} (Page ${img.pageNumber || idx + 1})`).join('\n')}`
                        : "\n\n--- NO IMAGES EXTRACTED ---";
                      
                      const fullContent = textContent + imagesSummary;
                      console.log(`📋 Displaying content for file ${latestUpload.id}: ${textContent.length} chars text, ${extractedImages.length} images`);
                      
                      setProcessingResult({ 
                        extractedText: fullContent,
                        fileId: latestUpload.id,
                        imageCount: extractedImages.length 
                      });
                    }
                  } catch (error) {
                    console.error('Error extracting text:', error);
                    setProcessingResult({ 
                      extractedText: `Error loading content: ${error.message}` 
                    });
                  } finally {
                    setProcessing(false);
                  }
                }}
                disabled={processing}
              >
                <FileText className="w-4 h-4" />
                <span>{processing ? 'Loading content...' : 'Extract text'}</span>
              </Button>
              
              <Button 
                className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-2"
                onClick={() => {
                  // The Generate Case Study button uses the existing upload mutation
                  // which already properly returns the case study ID and performs the redirect
                  // We don't need separate logic here since the upload already creates the case study
                  setLocation("/");
                }}
                disabled={uploadProgress.isProcessing}
              >
                {uploadProgress.isProcessing ? 'Generating...' : 'Generate case study'}
              </Button>
            </div>
          )}

          {/* Extracted content modal - Enhanced with images */}
          {processingResult && (
            <div className="mb-8 p-4 border border-gray-200 rounded-lg bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-900">
                  Extracted Content {processingResult.imageCount > 0 && `(${processingResult.imageCount} images)`}
                </h3>
                <button
                  onClick={() => setProcessingResult(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              {/* Text content */}
              <div className="max-h-40 overflow-y-auto mb-4">
                <p className="text-xs text-gray-600 font-mono whitespace-pre-wrap">
                  {processingResult.extractedText}
                </p>
              </div>
              
              {/* Images grid if any */}
              {processingResult.fileId && (
                <div className="border-t pt-4">
                  <ExtractedImagesViewer fileId={processingResult.fileId} />
                </div>
              )}
            </div>
          )}

          {/* Show cloud options only if no files uploaded */}
          {uploadedFiles.length === 0 && (
            <>
              {/* OR separator */}
              <div className="relative mb-8">
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="w-full border-t border-gray-100" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white px-4 text-sm text-gray-400">or</span>
                </div>
              </div>

              {/* Cloud service buttons */}
              <div className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full h-12 justify-center text-gray-700 border-gray-300 hover:bg-gray-50 bg-white rounded-lg"
                >
                  <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Connect to Google Drive
                </Button>

                <Button
                  variant="outline"
                  className="w-full h-12 justify-center text-white bg-black border-black hover:bg-gray-800 rounded-lg"
                >
                  <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                    <rect x="1" y="1" width="10" height="10" fill="#F25022"/>
                    <rect x="13" y="1" width="10" height="10" fill="#7FBA00"/>
                    <rect x="1" y="13" width="10" height="10" fill="#00A4EF"/>
                    <rect x="13" y="13" width="10" height="10" fill="#FFB900"/>
                  </svg>
                  Connect to OneDrive
                </Button>

                <Button
                  variant="outline"
                  className="w-full h-12 justify-center text-white bg-[#7e55d6] border-[#7e55d6] hover:bg-[#6b47c4]"
                >
                  <Cloud className="w-5 h-5 mr-3 text-white" />
                  Connect to Box
                </Button>
              </div>
            </>
          )}
        </div>
      </MainContent>
    </Layout>
  );
}
