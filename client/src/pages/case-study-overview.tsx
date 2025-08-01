import { useState } from "react";
import { useLocation, Link, useParams } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, FileText, Edit3, Download, ExternalLink, Plus, Presentation, Mail, Share2, Palette, Eye, Copy, Trash2, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import type { CaseStudy, UploadedFile } from "@shared/schema";
// Template components removed during refactoring
import { defaultTemplates, getTemplateById } from "@shared/templates";
import { apiRequest } from "@/lib/queryClient";

export default function CaseStudyOverview() {
  const params = useParams();
  const id = params.id;
  const [, setLocation] = useLocation();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<UploadedFile | null>(null);
  const [isFilePreviewOpen, setIsFilePreviewOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: caseStudy, isLoading } = useQuery({
    queryKey: ['/api/case-studies', id],
  }) as { data: CaseStudy | undefined; isLoading: boolean };

  // Fetch source files associated with this specific case study
  const { data: sourceFiles = [] } = useQuery({
    queryKey: ['/api/uploads', { caseStudyId: id }],
    queryFn: async () => {
      const response = await fetch(`/api/uploads?caseStudyId=${id}`);
      return response.json();
    },
    enabled: !!id
  }) as { data: UploadedFile[] };

  const updateTemplateMutation = useMutation({
    mutationFn: async ({ templateId }: { templateId: string }) => {
      return apiRequest(`/api/case-studies/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ templateId }),
        headers: {
          'Content-Type': 'application/json',
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies', id] });
    },
  });

  // Delete case study mutation
  const deleteMutation = useMutation({
    mutationFn: async () => {
      return apiRequest(`/api/case-studies/${id}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      toast({
        title: "Case study deleted",
        description: "The case study has been permanently deleted.",
      });
      // Clear all caches and navigate immediately
      queryClient.clear();
      setLocation('/');
    },
    onError: (error) => {
      console.error('Delete error:', error);
      toast({
        title: "Error",
        description: "Failed to delete the case study. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Duplicate case study mutation
  const duplicateMutation = useMutation({
    mutationFn: async () => {
      return apiRequest(`/api/case-studies/${id}/duplicate`, {
        method: 'POST',
      });
    },
    onSuccess: (newCaseStudy) => {
      toast({
        title: "Case study duplicated",
        description: "A copy of the case study has been created.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies'] });
      setLocation(`/case-study/${newCaseStudy.id}`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to duplicate the case study. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading case study...</p>
        </div>
      </div>
    );
  }

  if (!caseStudy) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Case Study Not Found</h2>
          <p className="text-gray-600 mb-4">The case study you're looking for doesn't exist.</p>
          <Button onClick={() => setLocation("/")}>
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  // sourceFiles are now fetched directly from the API query above

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) return '📄';
    if (fileType.includes('word') || fileType.includes('document')) return '📝';
    if (fileType.includes('powerpoint') || fileType.includes('presentation')) return '📊';
    return '📁';
  };

  const currentTemplate = getTemplateById(caseStudy.templateId || 'blue-modern') || defaultTemplates[0];
  
  const handleTemplateSelect = (template: any) => {
    updateTemplateMutation.mutate({ templateId: template.id });
  };

  const handleFilePreview = (file: UploadedFile) => {
    setSelectedFile(file);
    setIsFilePreviewOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Breadcrumb */}
            <nav className="flex items-center space-x-2 text-sm">
              <Link href="/" className="text-gray-500 hover:text-gray-700 transition-colors">
                Case studies
              </Link>
              <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <span className="text-gray-900 font-medium truncate max-w-xs">{caseStudy.title}</span>
            </nav>

            {/* Actions */}
            <div className="flex items-center space-x-3">
              <Link href="/upload">
                <Button variant="outline">
                  Create new case study
                </Button>
              </Link>
              <Button style={{ backgroundColor: '#7F56D9', color: '#fff' }}>
                Publish
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{caseStudy.title}</h1>
          <p className="text-gray-600">
            Created by {caseStudy.author} • {caseStudy.company} • {caseStudy.date}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Source Files */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Source file</h2>
              <p className="text-gray-600 mb-6">Single source of truth for your case study content.</p>
              
              {sourceFiles.length > 0 ? (
                <div className="space-y-4">
                  {sourceFiles.map((file) => (
                    <Card key={file.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start space-x-4">
                          <div className="text-2xl">{getFileIcon(file.fileType)}</div>
                          <div className="flex-1 cursor-pointer" onClick={() => handleFilePreview(file)}>
                            <div className="hover:bg-gray-50 p-2 rounded transition-colors">
                              <h3 className="font-medium text-gray-900 mb-1">{file.originalName}</h3>
                              <p className="text-sm text-gray-600 mb-2">
                                last edited {new Date(file.uploadedAt).toLocaleDateString('en-US', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric'
                                })}
                              </p>
                              <div className="flex items-center space-x-4 text-xs text-gray-500">
                                <span>{file.fileType}</span>
                                <span>{formatFileSize(parseInt(file.fileSize))}</span>
                                <span className="text-blue-600">Click to preview</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button variant="ghost" size="sm">
                              <Download className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <ExternalLink className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="border-dashed border-2 border-gray-300">
                  <CardContent className="p-8 text-center">
                    <FileText className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600 mb-4">No source files found</p>
                    <Link href="/upload">
                      <Button variant="outline">
                        <Plus className="w-4 h-4 mr-2" />
                        Upload source file
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Case Study Slides */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Case study slides</h2>
                  <p className="text-gray-600">1 version</p>
                </div>
              </div>

              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Presentation className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 mb-1">{caseStudy.title} Standard</h3>
                      <p className="text-sm text-gray-600 mb-2">
                        last edited {new Date(caseStudy.lastModified).toLocaleDateString('en-US', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </p>
                      {caseStudy.category && (
                        <Badge variant="secondary" className="text-xs">
                          {caseStudy.category}
                        </Badge>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      <Link href={`/case-study/${caseStudy.id}/edit`}>
                        <Button variant="ghost" size="sm">
                          <Edit3 className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Button variant="ghost" size="sm">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* LinkedIn Post */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">LinkedIn post</h2>
                  <p className="text-gray-600">1 version</p>
                </div>
              </div>

              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Share2 className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 mb-1">{caseStudy.title} LinkedIn</h3>
                      <p className="text-sm text-gray-600 mb-2">
                        last edited 6 May 2025
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="ghost" size="sm">
                        <Edit3 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Email Newsletter */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Email newsletter</h2>
                  <p className="text-gray-600">1 version</p>
                </div>
              </div>

              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <Mail className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 mb-1">{caseStudy.title} Newsletter</h3>
                      <p className="text-sm text-gray-600 mb-2">
                        last edited {new Date(caseStudy.lastModified).toLocaleDateString('en-US', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="ghost" size="sm">
                        <Edit3 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
                <CardDescription>
                  Manage your case study content and exports
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href={`/case-study/${caseStudy.id}/edit`} className="block">
                  <Button className="w-full">
                    <Edit3 className="w-4 h-4 mr-2" />
                    Edit Case Study
                  </Button>
                </Link>
                <Button variant="outline" className="w-full" disabled>
                  <Palette className="w-4 h-4 mr-2" />
                  Change Template (Coming Soon)
                </Button>
                <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full">
                      <Eye className="w-4 h-4 mr-2" />
                      Preview Template
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Template Preview: {currentTemplate.name}</DialogTitle>
                      <DialogDescription>
                        Preview how your case study will look with the {currentTemplate.name} template, including all visual elements, patterns, and styling.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="mt-4">
                      <div className="p-8 text-center text-gray-500">
                        Template preview functionality will be available soon.
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
                <Link href={`/timeline/${caseStudy.id}`} className="block">
                  <Button variant="outline" className="w-full">
                    View Timeline
                  </Button>
                </Link>
                <Button variant="outline" className="w-full">
                  <Download className="w-4 h-4 mr-2" />
                  Export All
                </Button>
                
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => duplicateMutation.mutate()}
                    disabled={duplicateMutation.isPending}
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    {duplicateMutation.isPending ? "Duplicating..." : "Duplicate"}
                  </Button>
                  
                  <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" className="flex-1">
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Case Study</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete "{caseStudy?.title}"? This action cannot be undone and will permanently remove all content, files, and associated data.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deleteMutation.mutate()}
                          disabled={deleteMutation.isPending}
                          className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
                        >
                          {deleteMutation.isPending ? "Deleting..." : "Delete Permanently"}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>

            {/* Tags */}
            {caseStudy.tags && caseStudy.tags.length > 0 && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="text-lg">Tags</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {caseStudy.tags.map((tag) => (
                      <Badge key={tag} variant="outline">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* File Preview Modal */}
      <Dialog open={isFilePreviewOpen} onOpenChange={setIsFilePreviewOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span className="text-2xl">{selectedFile ? getFileIcon(selectedFile.fileType) : '📄'}</span>
              {selectedFile?.originalName || 'File Preview'}
            </DialogTitle>
            <DialogDescription>
              {selectedFile && (
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>Size: {formatFileSize(parseInt(selectedFile.fileSize))}</span>
                  <span>Type: {selectedFile.fileType}</span>
                  <span>Uploaded: {new Date(selectedFile.uploadedAt).toLocaleDateString()}</span>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <div className="mt-6 overflow-y-auto max-h-[70vh]">
            {selectedFile?.extractedContent ? (
              <div className="bg-gray-50 rounded-lg p-6">
                <h4 className="font-medium text-gray-900 mb-3">Extracted Content</h4>
                <div className="prose prose-sm max-w-none">
                  <pre className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed">
                    {selectedFile.extractedContent}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">{selectedFile ? getFileIcon(selectedFile.fileType) : '📄'}</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Preview not available</h3>
                <p className="text-gray-600">
                  Content extraction is not available for this file type or the file content could not be processed.
                </p>
              </div>
            )}
          </div>
          
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
            <Button variant="outline" onClick={() => setIsFilePreviewOpen(false)}>
              Close
            </Button>
            {selectedFile?.filePath && (
              <Button onClick={() => {
                // In a real implementation, this would download the file
                window.open(`/uploads/${selectedFile.fileName}`, '_blank');
              }}>
                <Download className="w-4 h-4 mr-2" />
                Download Original
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}