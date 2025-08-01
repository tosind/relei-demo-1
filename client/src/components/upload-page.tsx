import { useState, useCallback, useEffect } from "react";
import { Upload, Search, Home, BarChart3, FileText, Settings, User, Cloud, HelpCircle, Trash2 } from "lucide-react";
import { FaGoogleDrive, FaDropbox, FaMicrosoft } from "react-icons/fa";
import { SiBox } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useLocation } from "wouter";

interface UploadingFile {
  file: File;
  progress: number;
  status: 'uploading' | 'complete' | 'error';
  id: string;
}

export default function UploadPage() {
  const [, setLocation] = useLocation();
  const [dragActive, setDragActive] = useState(false);
  const [selectedService, setSelectedService] = useState("");
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const simulateUpload = (file: File): UploadingFile => {
    const id = Math.random().toString(36).substr(2, 9);
    return {
      file,
      progress: 0,
      status: 'uploading',
      id
    };
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const files = Array.from(e.dataTransfer.files);
      const newUploads = files.map(simulateUpload);
      setUploadingFiles(prev => [...prev, ...newUploads]);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const files = Array.from(e.target.files);
      const newUploads = files.map(simulateUpload);
      setUploadingFiles(prev => [...prev, ...newUploads]);
    }
  };

  const removeFile = (id: string) => {
    setUploadingFiles(prev => prev.filter(f => f.id !== id));
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (['pdf'].includes(ext || '')) return '📄';
    if (['doc', 'docx'].includes(ext || '')) return '📘';
    if (['ppt', 'pptx'].includes(ext || '')) return '📊';
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext || '')) return '🖼️';
    if (['mp4', 'mov', 'avi'].includes(ext || '')) return '🎥';
    return '📁';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'complete': return 'text-green-600';
      case 'uploading': return 'text-blue-600';
      case 'error': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const hasCompleteFiles = uploadingFiles.some(f => f.status === 'complete');

  // Simulate upload progress
  useEffect(() => {
    const interval = setInterval(() => {
      setUploadingFiles(prev => prev.map(file => {
        if (file.status === 'uploading' && file.progress < 100) {
          const increment = Math.random() * 15 + 5;
          const newProgress = Math.min(file.progress + increment, 100);
          return {
            ...file,
            progress: newProgress,
            status: newProgress >= 100 ? 'complete' : 'uploading'
          };
        }
        return file;
      }));
    }, 500);

    return () => clearInterval(interval);
  }, []);

  const handleContinue = () => {
    setLocation("/");
  };

  const handleCloudServiceConnect = (service: string) => {
    setSelectedService(service);
    // In a real app, this would trigger OAuth flow for the selected service
    alert(`Connecting to ${service}... (This would redirect to ${service} OAuth in a real app)`);
    
    // Simulate successful connection and file selection
    setTimeout(() => {
      const sampleFiles = [
        new File(['Sample content'], `Sample-from-${service}.pdf`, { type: 'application/pdf' }),
      ];
      const newUploads = sampleFiles.map(simulateUpload);
      setUploadingFiles(prev => [...prev, ...newUploads]);
    }, 1000);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar - matching home page design */}
      <div className="w-16 bg-gray-900 flex flex-col items-center py-8 space-y-4">
        <div className="w-8 h-8 bg-white rounded flex items-center justify-center mb-4">
          <div className="w-3 h-3 bg-gray-900 rounded-sm"></div>
        </div>
        <nav className="flex flex-col space-y-2">
          <Button 
            variant="ghost" 
            size="icon" 
            className="w-10 h-10 rounded-lg hover:bg-gray-800 text-gray-400"
            onClick={() => setLocation("/")}
            title="Home"
          >
            <Home className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="w-10 h-10 rounded-lg bg-gray-800 text-white"
            title="Upload Files"
          >
            <Cloud className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="w-10 h-10 rounded-lg hover:bg-gray-800 text-gray-400"
            title="Analytics"
          >
            <BarChart3 className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="w-10 h-10 rounded-lg hover:bg-gray-800 text-gray-400"
            title="Documents"
          >
            <FileText className="w-4 h-4" />
          </Button>
        </nav>
        <div className="flex-1"></div>
        <div className="flex flex-col space-y-2">
          <Button 
            variant="ghost" 
            size="icon" 
            className="w-10 h-10 rounded-lg hover:bg-gray-800 text-gray-400"
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="w-10 h-10 rounded-lg hover:bg-gray-800 text-gray-400"
            title="Help"
          >
            <HelpCircle className="w-4 h-4" />
          </Button>
          <div className="w-8 h-8 rounded-full overflow-hidden mt-2">
            <img 
              src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face" 
              alt="User" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-900">Upload project</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input type="text" placeholder="Search" className="pl-10 pr-10 py-2 w-64 bg-gray-50 border-gray-200" />
            <kbd className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
              ⌘K
            </kbd>
          </div>
        </header>

        {/* Upload Area */}
        <div className="flex-1 p-6">
          <div className="max-w-2xl mx-auto">
            <div className="mb-6">
              <h2 className="text-lg font-medium text-gray-900 mb-2">Select files</h2>
              <p className="text-sm text-gray-600">
                {uploadingFiles.length === 0 
                  ? "Upload or select project file(s) and case studies."
                  : "Upload or select project files from your file drive."
                }
              </p>
            </div>

            {/* Drag and Drop Area */}
            <label
              htmlFor="file-upload"
              className={`block border-2 border-dashed rounded-lg transition-colors cursor-pointer ${
                dragActive ? "border-primary bg-primary/5" : "border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50"
              } ${uploadingFiles.length > 0 ? "p-8" : "p-12"} text-center`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <div className="flex flex-col items-center space-y-4">
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Upload className="w-6 h-6 text-gray-600" />
                </div>
                <div>
                  <p className="text-gray-700 mb-1 font-medium">
                    {uploadingFiles.length > 0 
                      ? "Click to upload more files" 
                      : "Click to upload or drag and drop up to 10 files"
                    }
                  </p>
                  <p className="text-sm text-gray-500">PDF, PPT, DOC, IMG up to 30MB each</p>
                </div>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.ppt,.pptx,.doc,.docx,.jpg,.jpeg,.png,.gif,.mp4,.mov,.avi"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                />
              </div>
            </label>

            {/* Uploaded Files List */}
            {uploadingFiles.length > 0 && (
              <div className="mt-6 space-y-3">
                {uploadingFiles.map((uploadFile) => (
                  <div key={uploadFile.id} className="flex items-center space-x-4 p-4 bg-white border border-gray-200 rounded-lg">
                    <div className="text-2xl">
                      {getFileIcon(uploadFile.file.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {uploadFile.file.name}
                        </p>
                        <div className="flex items-center space-x-2">
                          <span className={`text-xs ${getStatusColor(uploadFile.status)}`}>
                            {uploadFile.status === 'complete' && '✓ Complete'}
                            {uploadFile.status === 'uploading' && `${Math.round(uploadFile.progress)}%`}
                            {uploadFile.status === 'error' && '✗ Error'}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFile(uploadFile.id)}
                            className="w-5 h-5 text-gray-400 hover:text-gray-600"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Progress 
                          value={uploadFile.progress} 
                          className="flex-1 h-2" 
                        />
                        <span className="text-xs text-gray-500 min-w-0">
                          {uploadFile.status === 'complete' ? '100%' : `${Math.round(uploadFile.progress)}%`}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {uploadFile.status === 'complete' 
                          ? `${(uploadFile.file.size / 1024 / 1024).toFixed(1)} MB of ${(uploadFile.file.size / 1024 / 1024).toFixed(1)} MB`
                          : `${((uploadFile.file.size * uploadFile.progress / 100) / 1024 / 1024).toFixed(1)} MB of ${(uploadFile.file.size / 1024 / 1024).toFixed(1)} MB`
                        }
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Divider - only show if no files uploaded */}
            {uploadingFiles.length === 0 && (
              <div className="flex items-center my-8">
                <div className="flex-1 border-t border-gray-200"></div>
                <span className="px-4 text-sm text-gray-500">or</span>
                <div className="flex-1 border-t border-gray-200"></div>
              </div>
            )}

            {/* Cloud Service Buttons - only show if no files uploaded */}
            {uploadingFiles.length === 0 && (
              <div className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full h-12 justify-start space-x-3 hover:bg-gray-50 bg-transparent border-gray-200"
                  onClick={() => handleCloudServiceConnect("google")}
                >
                  <FaGoogleDrive className="w-5 h-5 text-[#4285F4]" />
                  <span className="text-gray-700">Connect to Google Drive</span>
                </Button>

                <Button
                  variant="outline"
                  className="w-full h-12 justify-start space-x-3 hover:bg-gray-50 bg-transparent border-gray-200"
                  onClick={() => handleCloudServiceConnect("dropbox")}
                >
                  <FaDropbox className="w-5 h-5 text-[#0061FF]" />
                  <span className="text-gray-700">Connect to Dropbox</span>
                </Button>

                <Button
                  variant="outline"
                  className="w-full h-12 justify-start space-x-3 hover:bg-gray-50 bg-transparent border-gray-200"
                  onClick={() => handleCloudServiceConnect("onedrive")}
                >
                  <FaMicrosoft className="w-5 h-5 text-[#0078D4]" />
                  <span className="text-gray-700">Connect to OneDrive</span>
                </Button>

                <Button
                  variant="outline"
                  className="w-full h-12 justify-start space-x-3 hover:bg-gray-50 bg-transparent border-gray-200"
                  onClick={() => handleCloudServiceConnect("box")}
                >
                  <SiBox className="w-5 h-5 text-[#0061D5]" />
                  <span className="text-gray-700">Connect to Box</span>
                </Button>
              </div>
            )}

            {/* Generate Case Study Button */}
            {hasCompleteFiles && (
              <div className="mt-8 flex justify-between items-center">
                <div className="text-sm text-gray-600">
                  {uploadingFiles.filter(f => f.status === 'complete').length} file(s) ready for processing
                </div>
                <Button
                  onClick={handleContinue}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2 rounded-lg"
                >
                  Generate case study
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}