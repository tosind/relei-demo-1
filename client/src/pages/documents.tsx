import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { 
  FileText, 
  Image, 
  Download, 
  Trash2, 
  Search, 
  Upload, 
  MoreHorizontal,
  Eye,
  Plus,
  Filter,
  Grid,
  List
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import Layout, { PageHeader, MainContent } from "@/components/layout";

interface UploadedFile {
  id: number;
  fileName: string;
  originalName: string;
  fileSize: string;
  fileType: string;
  uploadedAt: string;
  extractedContent: string | null;
  caseStudyId: number | null;
  metadata: any;
}

interface CaseStudy {
  id: number;
  title: string;
}

export default function DocumentsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFileType, setSelectedFileType] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [previewFile, setPreviewFile] = useState<UploadedFile | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch all uploaded files
  const { data: files = [], isLoading } = useQuery({
    queryKey: ["/api/uploads"],
  });

  // Fetch case studies for dropdown
  const { data: caseStudies = [] } = useQuery({
    queryKey: ["/api/case-studies"],
  });

  // Delete file mutation
  const deleteMutation = useMutation({
    mutationFn: async (fileId: number) => {
      await apiRequest(`/api/uploads/${fileId}`, { method: 'DELETE' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/uploads"] });
      toast({
        title: "File deleted",
        description: "The file has been successfully deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete the file.",
        variant: "destructive",
      });
    },
  });

  // Associate file with case study mutation
  const associateMutation = useMutation({
    mutationFn: async ({ fileId, caseStudyId }: { fileId: number; caseStudyId: number }) => {
      await apiRequest(`/api/uploads/${fileId}/associate`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ caseStudyId }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/uploads"] });
      toast({
        title: "File associated",
        description: "The file has been associated with the case study.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to associate the file.",
        variant: "destructive",
      });
    },
  });

  // Filter files based on search and type
  const filteredFiles = files.filter((file: UploadedFile) => {
    const matchesSearch = file.originalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (file.extractedContent?.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = selectedFileType === "all" || file.fileType.includes(selectedFileType);
    return matchesSearch && matchesType;
  });

  const getFileIcon = (fileType: string) => {
          if (fileType.includes('image')) return <Image className="w-8 h-8 text-purple-500" />;
      return <FileText className="w-8 h-8 text-purple-500" />;
  };

  const formatFileSize = (sizeString: string) => {
    const size = parseInt(sizeString);
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getCaseStudyTitle = (caseStudyId: number | null) => {
    if (!caseStudyId) return null;
    const caseStudy = caseStudies.find((cs: CaseStudy) => cs.id === caseStudyId);
    return caseStudy?.title || 'Unknown Case Study';
  };

  const handlePreview = (file: UploadedFile) => {
    setPreviewFile(file);
    setShowPreview(true);
  };

  const fileTypes = [
    { value: "all", label: "All Files" },
    { value: "pdf", label: "PDF" },
    { value: "word", label: "Word" },
    { value: "powerpoint", label: "PowerPoint" },
    { value: "image", label: "Images" },
  ];

  if (isLoading) {
    return (
      <Layout>
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <PageHeader 
        title="Documents" 
        subtitle="Manage your uploaded files and associate them with case studies"
      >
        <Button className="bg-[#7e55d6] hover:bg-[#6b47c4]" asChild>
          <Link href="/upload">
            <Plus className="w-4 h-4 mr-2" />
            Upload New File
          </Link>
        </Button>
      </PageHeader>
      
      <MainContent>

        {/* Filters and Search */}
        <div className="bg-white border-b px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search files..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <Filter className="w-4 h-4 mr-2" />
                  {fileTypes.find(type => type.value === selectedFileType)?.label}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {fileTypes.map((type) => (
                  <DropdownMenuItem
                    key={type.value}
                    onClick={() => setSelectedFileType(type.value)}
                  >
                    {type.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="flex border rounded-lg">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className="rounded-r-none"
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="rounded-l-none"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {filteredFiles.length === 0 ? (
            <div className="text-center py-12">
              <Upload className="mx-auto w-12 h-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No files found</h3>
              <p className="text-gray-500">
                {files.length === 0 
                  ? "Upload your first file to get started." 
                  : "Try adjusting your search or filters."}
              </p>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredFiles.map((file: UploadedFile) => (
                <Card key={file.id} className="group hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      {getFileIcon(file.fileType)}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handlePreview(file)}>
                            <Eye className="w-4 h-4 mr-2" />
                            Preview
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </DropdownMenuItem>
                          {caseStudies.map((caseStudy: CaseStudy) => (
                            <DropdownMenuItem
                              key={caseStudy.id}
                              onClick={() => associateMutation.mutate({ fileId: file.id, caseStudyId: caseStudy.id })}
                            >
                              <Plus className="w-4 h-4 mr-2" />
                              Add to {caseStudy.title}
                            </DropdownMenuItem>
                          ))}
                          <DropdownMenuItem
                            onClick={() => deleteMutation.mutate(file.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    
                    <h3 className="font-medium text-gray-900 mb-2 line-clamp-2">
                      {file.originalName}
                    </h3>
                    
                    <div className="space-y-2 text-sm text-gray-500">
                      <div>{formatFileSize(file.fileSize)}</div>
                      <div>{formatDate(file.uploadedAt)}</div>
                      {file.caseStudyId && (
                        <Badge variant="secondary" className="text-xs">
                          {getCaseStudyTitle(file.caseStudyId)}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg border">
              <div className="grid grid-cols-12 gap-4 p-4 border-b font-medium text-sm text-gray-500">
                <div className="col-span-5">Name</div>
                <div className="col-span-2">Size</div>
                <div className="col-span-2">Date</div>
                <div className="col-span-2">Case Study</div>
                <div className="col-span-1">Actions</div>
              </div>
              {filteredFiles.map((file: UploadedFile) => (
                <div key={file.id} className="grid grid-cols-12 gap-4 p-4 border-b hover:bg-gray-50 transition-colors">
                  <div className="col-span-5 flex items-center gap-3">
                    {getFileIcon(file.fileType)}
                    <span className="font-medium text-gray-900">{file.originalName}</span>
                  </div>
                  <div className="col-span-2 text-sm text-gray-500">
                    {formatFileSize(file.fileSize)}
                  </div>
                  <div className="col-span-2 text-sm text-gray-500">
                    {formatDate(file.uploadedAt)}
                  </div>
                  <div className="col-span-2">
                    {file.caseStudyId ? (
                      <Badge variant="secondary" className="text-xs">
                        {getCaseStudyTitle(file.caseStudyId)}
                      </Badge>
                    ) : (
                      <span className="text-sm text-gray-400">Unassigned</span>
                    )}
                  </div>
                  <div className="col-span-1">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handlePreview(file)}>
                          <Eye className="w-4 h-4 mr-2" />
                          Preview
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </DropdownMenuItem>
                        {caseStudies.map((caseStudy: CaseStudy) => (
                          <DropdownMenuItem
                            key={caseStudy.id}
                            onClick={() => associateMutation.mutate({ fileId: file.id, caseStudyId: caseStudy.id })}
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Add to {caseStudy.title}
                          </DropdownMenuItem>
                        ))}
                        <DropdownMenuItem
                          onClick={() => deleteMutation.mutate(file.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </MainContent>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {previewFile && getFileIcon(previewFile.fileType)}
              {previewFile?.originalName}
            </DialogTitle>
          </DialogHeader>
          
          {previewFile && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">File Size:</span> {formatFileSize(previewFile.fileSize)}
                </div>
                <div>
                  <span className="font-medium">Upload Date:</span> {formatDate(previewFile.uploadedAt)}
                </div>
                <div>
                  <span className="font-medium">File Type:</span> {previewFile.fileType}
                </div>
                <div>
                  <span className="font-medium">Case Study:</span>{' '}
                  {previewFile.caseStudyId ? getCaseStudyTitle(previewFile.caseStudyId) : 'Unassigned'}
                </div>
              </div>
              
              {previewFile.extractedContent && (
                <div>
                  <h3 className="font-medium mb-2">Extracted Content</h3>
                  <div className="bg-gray-50 p-4 rounded-lg max-h-96 overflow-y-auto">
                    <pre className="whitespace-pre-wrap text-sm font-mono">
                      {previewFile.extractedContent}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}