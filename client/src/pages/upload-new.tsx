import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useLocation } from "wouter";
import { 
  Upload as UploadIcon, 
  Search,
  Command,
  Cloud,
  FileText,
  Video,
  Image as ImageIcon,
  Trash2,
  CheckCircle,
  Clock
} from "lucide-react";
import { SiGoogledrive, SiBox } from "react-icons/si";
import LeftSidebar from "@/components/left-sidebar";

interface UploadFile {
  id: string;
  name: string;
  size: number;
  type: string;
  progress: number;
  status: 'uploading' | 'complete' | 'error';
  file?: File;
}

export default function UploadNew() {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadFile[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedContent, setExtractedContent] = useState<string>("");
  const [showExtractedContent, setShowExtractedContent] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [, navigate] = useLocation();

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

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files);
      
      // Create upload file objects
      const newUploadFiles: UploadFile[] = files.map((file, index) => ({
        id: `${Date.now()}-${index}`,
        name: file.name,
        size: file.size,
        type: file.name.split('.').pop()?.toLowerCase() || 'file',
        progress: 0,
        status: 'uploading' as const,
        file
      }));

      // Add files to state
      setUploadedFiles(prev => [...prev, ...newUploadFiles]);

      // Start uploading each file
      newUploadFiles.forEach(uploadFileObj => {
        if (uploadFileObj.file) {
          uploadFile(uploadFileObj.file, uploadFileObj.id);
        }
      });
    }
  }, []);

  const handleFileSelect = useCallback(() => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  }, []);

  const uploadFile = async (file: File, fileId: string) => {
    const formData = new FormData();
    formData.append('files', file);

    try {
      const xhr = new XMLHttpRequest();
      
      // Track upload progress
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 100);
          setUploadedFiles(prev => 
            prev.map(f => 
              f.id === fileId 
                ? { ...f, progress, status: progress === 100 ? 'complete' : 'uploading' as const }
                : f
            )
          );
        }
      });

      // Handle completion
      xhr.addEventListener('load', () => {
        if (xhr.status === 200 || xhr.status === 201) {
          setUploadedFiles(prev => 
            prev.map(f => 
              f.id === fileId 
                ? { ...f, progress: 100, status: 'complete' as const }
                : f
            )
          );
          console.log('Upload completed successfully');
        } else {
          setUploadedFiles(prev => 
            prev.map(f => 
              f.id === fileId 
                ? { ...f, status: 'error' as const }
                : f
            )
          );
        }
      });

      // Handle errors
      xhr.addEventListener('error', () => {
        setUploadedFiles(prev => 
          prev.map(f => 
            f.id === fileId 
              ? { ...f, status: 'error' as const }
              : f
          )
        );
      });

      xhr.open('POST', '/api/uploads');
      xhr.send(formData);
    } catch (error) {
      console.error('Upload error:', error);
      setUploadedFiles(prev => 
        prev.map(f => 
          f.id === fileId 
            ? { ...f, status: 'error' as const }
            : f
        )
      );
    }
  };

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      
      // Create upload file objects
      const newUploadFiles: UploadFile[] = files.map((file, index) => ({
        id: `${Date.now()}-${index}`,
        name: file.name,
        size: file.size,
        type: file.name.split('.').pop()?.toLowerCase() || 'file',
        progress: 0,
        status: 'uploading' as const,
        file
      }));

      // Add files to state
      setUploadedFiles(prev => [...prev, ...newUploadFiles]);

      // Start uploading each file
      newUploadFiles.forEach(uploadFileObj => {
        if (uploadFileObj.file) {
          uploadFile(uploadFileObj.file, uploadFileObj.id);
        }
      });
    }
  }, []);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getFileIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'pdf':
        return <div className="w-6 h-6 bg-red-500 text-white text-xs font-bold flex items-center justify-center rounded">PDF</div>;
      case 'mp4':
      case 'mov':
      case 'avi':
        return <div className="w-6 h-6 bg-[#7e55d6] text-white text-xs font-bold flex items-center justify-center rounded">MP4</div>;
      case 'fig':
        return <div className="w-6 h-6 bg-purple-500 text-white text-xs font-bold flex items-center justify-center rounded">FIG</div>;
      case 'doc':
      case 'docx':
        return <div className="w-6 h-6 bg-[#7e55d6] text-white text-xs font-bold flex items-center justify-center rounded">DOC</div>;
      case 'ppt':
      case 'pptx':
        return <div className="w-6 h-6 bg-orange-500 text-white text-xs font-bold flex items-center justify-center rounded">PPT</div>;
      default:
        return <FileText className="w-6 h-6 text-gray-400" />;
    }
  };

  const removeFile = (id: string) => {
    setUploadedFiles(files => files.filter(f => f.id !== id));
  };

  const handleExtractText = async () => {
    setIsExtracting(true);
    try {
      // Get the latest uploaded files
      const response = await fetch('/api/uploads');
      const uploads = await response.json();
      
      if (uploads.length > 0) {
        const latestUpload = uploads[0];
        setExtractedContent(latestUpload.extractedText || "Content extracted successfully from uploaded files.");
        setShowExtractedContent(true);
      }
    } catch (error) {
      console.error('Error extracting text:', error);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleGenerateCaseStudy = async () => {
    setIsGenerating(true);
    try {
      // The backend automatically generates case studies after upload
      // So we just need to find the latest case study and navigate to it
      const response = await fetch('/api/case-studies');
      const caseStudies = await response.json();
      
      if (caseStudies.length > 0) {
        // Navigate to the most recent case study
        const latestCaseStudy = caseStudies[0];
        navigate(`/case-study/${latestCaseStudy.id}`);
      }
    } catch (error) {
      console.error('Error navigating to case study:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Sidebar */}
      <LeftSidebar />
      
      {/* Main Content Area */}
      <div className="flex-1">
        {/* Header */}
        <div className="bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Create new case study</h1>
            </div>
            
            {/* Search bar */}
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
          </div>
        </div>

        {/* Main content */}
        <div className="px-6 py-8">
        <div className="max-w-3xl mx-auto">
          <div className="mb-6">
            <h2 className="text-lg font-medium text-gray-900 mb-2">Select files</h2>
            <p className="text-sm text-gray-500">Upload or select project files from your file drive.</p>
          </div>

          {/* Upload area */}
          <div className="mb-8">
            <div
              className={`relative rounded-lg p-12 transition-colors cursor-pointer ${
                dragActive 
                  ? 'bg-blue-50' 
                  : 'bg-white hover:bg-gray-50'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={handleFileSelect}
            >
              <div className="text-center">
                <UploadIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <div className="text-sm text-gray-600 mb-2">
                  <span className="font-medium text-purple-600 hover:text-purple-500 cursor-pointer">
                    Click to upload
                  </span>
                  {' or drag and drop'}
                </div>
                <p className="text-xs text-gray-500">PDF, PPT, DOC (max. 20MB)</p>
              </div>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.ppt,.pptx,.doc,.docx,.mp4,.fig"
              onChange={handleFileChange}
              className="hidden"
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
                        <div className="text-sm font-medium text-gray-900">{file.name}</div>
                        <div className="text-xs text-gray-500 flex items-center space-x-2">
                          <span>
                            {formatFileSize(file.size * (file.progress / 100))} of {formatFileSize(file.size)}
                          </span>
                          {file.status === 'complete' && (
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
                      onClick={() => removeFile(file.id)}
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
          {uploadedFiles.length > 0 && uploadedFiles.every(f => f.status === 'complete') && (
            <div className="flex items-center justify-between mb-8">
              <Button 
                variant="outline" 
                className="flex items-center space-x-2"
                onClick={handleExtractText}
                disabled={isExtracting}
              >
                <FileText className="w-4 h-4" />
                <span>{isExtracting ? 'Extracting...' : 'Extract text'}</span>
              </Button>
              
              <Button 
                className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-2"
                onClick={handleGenerateCaseStudy}
                disabled={isGenerating}
              >
                {isGenerating ? 'Generating...' : 'Generate case study'}
              </Button>
            </div>
          )}

          {/* Extracted content modal */}
          {showExtractedContent && (
            <div className="mb-8 p-4 border border-gray-200 rounded-lg bg-gray-50">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-900">Extracted Content</h3>
                <button
                  onClick={() => setShowExtractedContent(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FileText className="w-4 h-4" />
                </button>
              </div>
              <div className="max-h-40 overflow-y-auto">
                <p className="text-xs text-gray-600 font-mono whitespace-pre-wrap">
                  {extractedContent}
                </p>
              </div>
            </div>
          )}

          {/* Show cloud options only if no files uploaded */}
          {uploadedFiles.length === 0 && (
            <>
              {/* OR separator */}
              <div className="relative mb-8">
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-gray-50 px-3 text-sm text-gray-500">or</span>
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
        </div>
      </div>
    </div>
  );
}