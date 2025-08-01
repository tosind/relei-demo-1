import { useState, useRef, useCallback } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { FileText, Presentation, Mail, Image, Upload, FolderOpen, X, CheckCircle, File, Cloud, Plus, UserPlus, Trash2 } from "lucide-react";
import { SiGoogledrive, SiDropbox } from "react-icons/si";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface CaseStudySetupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FormatOption {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  details: string[];
}

interface TeamMember {
  id: string;
  name: string;
  avatar: string;
}

export default function CaseStudySetupModal({ isOpen, onClose }: CaseStudySetupModalProps) {
  const [creationMode, setCreationMode] = useState<"select" | "new" | "uploads">("select");
  const [projectName, setProjectName] = useState("");
  const [clientName, setClientName] = useState("");
  const [industry, setIndustry] = useState("");
  const [selectedTeam, setSelectedTeam] = useState<string[]>([]);
  const [selectedFormats, setSelectedFormats] = useState<string[]>(["standard"]);
  const [selectedFiles, setSelectedFiles] = useState<number[]>([]);
  const [dragActive, setDragActive] = useState(false);
  
  // Enhanced team management
  const [customTeamMembers, setCustomTeamMembers] = useState<TeamMember[]>([]);
  const [newMemberName, setNewMemberName] = useState("");
  const [showAddMember, setShowAddMember] = useState(false);

  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch uploaded files for "From Upload" tab
  const { data: uploadedFiles = [] } = useQuery<any[]>({
    queryKey: ["/api/uploads"],
    staleTime: 0
  });

  const formatOptions: FormatOption[] = [
    {
      id: "standard",
      name: "Standard slide deck",
      description: "5 slides comprising of cover page, summary, approach, solution, outcomes, discussion, and next steps",
      icon: <Presentation className="w-5 h-5" />,
      details: ["Cover page", "Summary", "Approach", "Solution", "Outcomes"]
    },
    {
      id: "1pager",
      name: "1-pager",
      description: "1 slide summary comprising of project name, client name and project summary",
      icon: <FileText className="w-5 h-5" />,
      details: ["Single page", "Project summary", "Client overview"]
    },
    {
      id: "linkedin",
      name: "LinkedIn post",
      description: "A compelling summary comprising of narrative, statistics, CX reflections and testimonial hashtags",
      icon: <Image className="w-5 h-5" />,
      details: ["Narrative", "Statistics", "Hashtags", "Testimonials"]
    },
    {
      id: "newsletter",
      name: "Email newsletter",
      description: "A short write-up that can be integrated with the monthly newsletter with a link to the full case study",
      icon: <Mail className="w-5 h-5" />,
      details: ["Newsletter format", "Link integration", "Monthly summary"]
    }
  ];

  const defaultTeamMembers = [
    { id: "matthew", name: "Matthew Combs", avatar: "MC" },
    { id: "dan", name: "Dan Sawyer", avatar: "DS" },  
    { id: "candace", name: "Candace Woo", avatar: "CW" },
    { id: "drew", name: "Drew Cohen", avatar: "DC" }
  ];

  // Combine default and custom team members
  const allTeamMembers = [...defaultTeamMembers, ...customTeamMembers];

  // Generate project name suggestions
  const generateProjectSuggestions = () => {
    const suggestions = [];
    if (clientName && industry) {
      suggestions.push(`${clientName} ${industry} Transformation`);
      suggestions.push(`${clientName} Digital Strategy`);
      suggestions.push(`${clientName} Innovation Initiative`);
    }
    return suggestions;
  };

  // Add new team member
  const addTeamMember = () => {
    if (!newMemberName.trim()) return;
    
    const avatar = newMemberName
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
    
    const newMember: TeamMember = {
      id: `custom-${Date.now()}`,
      name: newMemberName.trim(),
      avatar
    };
    
    setCustomTeamMembers(prev => [...prev, newMember]);
    setNewMemberName("");
    setShowAddMember(false);
  };

  // Remove team member
  const removeTeamMember = (memberId: string) => {
    setCustomTeamMembers(prev => prev.filter(member => member.id !== memberId));
    setSelectedTeam(prev => prev.filter(id => id !== memberId));
  };

  const industries = [
    "Financial services",
    "Healthcare",
    "Technology",
    "Retail",
    "Manufacturing",
    "Education",
    "Government",
    "Non-profit"
  ];

  const createCaseStudyMutation = useMutation({
    mutationFn: async (caseStudyData: any) => {
      return apiRequest("/api/case-studies", {
        method: "POST",
        body: JSON.stringify(caseStudyData)
      });
    },
    onSuccess: (newCaseStudy) => {
      queryClient.invalidateQueries({ queryKey: ["/api/case-studies"] });
      setLocation(`/case-study/${newCaseStudy.id}`);
      onClose();
    }
  });

  // File upload handling for "From Upload" tab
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
      handleFileUpload(Array.from(e.dataTransfer.files));
    }
  }, []);

  const uploadMutation = useMutation({
    mutationFn: async (files: File[]) => {
      const formData = new FormData();
      files.forEach(file => {
        formData.append('files', file);
      });
      
      return fetch('/api/uploads', {
        method: 'POST',
        body: formData,
      }).then(res => res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/uploads"] });
      toast({
        title: "Upload successful",
        description: "Files uploaded successfully"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload files",
        variant: "destructive"
      });
    }
  });

  const handleFileUpload = (files: File[]) => {
    uploadMutation.mutate(files);
  };

  const createFromUploadMutation = useMutation({
    mutationFn: async (data: { fileIds: number[], caseStudyData: any }) => {
      // Use the enhanced generation like the upload page
      return apiRequest("/api/case-studies/enhanced-from-upload", {
        method: "POST",
        body: JSON.stringify({
          fileIds: data.fileIds,
          title: data.caseStudyData.title,
          author: data.caseStudyData.author,
          company: data.caseStudyData.company,
          category: data.caseStudyData.category,
          tags: data.caseStudyData.tags
        })
      });
    },
    onSuccess: (newCaseStudy) => {
      queryClient.invalidateQueries({ queryKey: ["/api/case-studies"] });
      setLocation(`/case-study/${newCaseStudy.id}/edit`);
      onClose();
      toast({
        title: "Enhanced Case Study Created",
        description: `AI-powered case study "${newCaseStudy.title}" generated successfully`
      });
    }
  });

  const handleContinue = () => {
    if (!projectName.trim()) {
      toast({
        title: "Project name required",
        description: "Please enter a project name",
        variant: "destructive"
      });
      return;
    }

    if (!clientName.trim()) {
      toast({
        title: "Client name required", 
        description: "Please enter a client name",
        variant: "destructive"
      });
      return;
    }

    const caseStudyData = {
      title: projectName,
      company: clientName,
      author: selectedTeam.length > 0 ? allTeamMembers.find(m => m.id === selectedTeam[0])?.name || "Dan Sawyer" : "Dan Sawyer",
      category: industry || "General",
      date: new Date().toLocaleDateString('en-US', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
      }),
      tags: selectedFormats,
      content: {
        sections: selectedFormats.map((format, index) => {
          const formatOption = formatOptions.find(f => f.id === format);
          return {
            id: String(index + 1),
            type: format,
            title: formatOption?.name || "Section",
            content: `This section will be optimized for ${formatOption?.name || format} format.`
          };
        }),
        formatRequirements: selectedFormats
      }
    };

    createCaseStudyMutation.mutate(caseStudyData);
  };

  const handleCreateFromUploads = () => {
    if (selectedFiles.length === 0) {
      toast({
        title: "No files selected",
        description: "Please select files to create case study from",
        variant: "destructive"
      });
      return;
    }

    const caseStudyData = {
      title: projectName || "Case Study from Uploads",
      company: clientName || "Client",
      author: selectedTeam.length > 0 ? allTeamMembers.find(m => m.id === selectedTeam[0])?.name || "Dan Sawyer" : "Dan Sawyer",
      category: industry || "General",
      date: new Date().toLocaleDateString('en-US', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
      }),
      tags: selectedFormats
    };

    createFromUploadMutation.mutate({
      fileIds: selectedFiles,
      caseStudyData
    });
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'svg'].includes(extension || '')) {
      return <Image className="w-4 h-4" />;
    } else if (['pdf'].includes(extension || '')) {
      return <FileText className="w-4 h-4" />;
    } else if (['ppt', 'pptx'].includes(extension || '')) {
      return <Presentation className="w-4 h-4" />;
    }
    return <File className="w-4 h-4" />;
  };

  const toggleTeamMember = (memberId: string) => {
    setSelectedTeam(prev => 
      prev.includes(memberId) 
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId]
    );
  };

  const toggleFormat = (formatId: string) => {
    setSelectedFormats(prev => 
      prev.includes(formatId) 
        ? prev.filter(id => id !== formatId)
        : [...prev, formatId]
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Customize the case study</DialogTitle>
          <DialogDescription>
            Enter information about your case study.
          </DialogDescription>
        </DialogHeader>

        {creationMode === "select" ? (
          <div className="py-6 space-y-4">
            <div className="grid gap-4">
              <Button 
                onClick={() => setCreationMode("new")}
                className="h-20 flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-300 hover:border-[#7e55d6] bg-white hover:bg-[#7e55d6]/10 text-gray-700 hover:text-[#7e55d6]"
                variant="outline"
              >
                <Plus className="w-6 h-6" />
                <span className="font-medium">Create New</span>
                <span className="text-sm text-gray-500">Start from scratch with manual setup</span>
              </Button>
              
              <Button 
                onClick={() => setLocation('/upload')}
                className="h-20 flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-300 hover:border-purple-500 bg-white hover:bg-purple-50 text-gray-700 hover:text-purple-700"
                variant="outline"
              >
                <Upload className="w-6 h-6" />
                <span className="font-medium">From Uploads</span>
                <span className="text-sm text-gray-500">Upload documents and let AI create case study</span>
              </Button>
            </div>
          </div>
        ) : (
          <div className="py-4">
            <div className="flex items-center gap-2 mb-6">
              <Button 
                onClick={() => setCreationMode("select")}
                variant="ghost" 
                size="sm"
              >
                ← Back
              </Button>
              <h3 className="text-lg font-medium">
                {creationMode === "new" ? "Create New Case Study" : "Create from Uploads"}
              </h3>
            </div>
            
            <Tabs defaultValue="create" className="py-4">
              <TabsList className="grid w-full grid-cols-1">
                <TabsTrigger value="create">Project Details</TabsTrigger>
              </TabsList>
          
          <TabsContent value="create" className="space-y-6 mt-6">
            {/* Project Name with Smart Suggestions */}
            <div>
              <label className="text-sm font-medium text-gray-900 mb-2 block">
                Project name *
              </label>
              <Input
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Acme Pay"
              />
              {clientName && industry && !projectName && (
                <div className="mt-2 space-y-1">
                  <p className="text-xs text-gray-500 mb-1">Suggested names:</p>
                  {generateProjectSuggestions().map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => setProjectName(suggestion)}
                      className="block text-left text-xs text-[#7e55d6] hover:text-[#6b47c4] hover:underline"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Client Name */}
            <div>
              <label className="text-sm font-medium text-gray-900 mb-2 block">
                Client name *
              </label>
              <Input
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Enter client name"
                required
              />
            </div>

            {/* Industry */}
            <div>
              <label className="text-sm font-medium text-gray-900 mb-2 block">
                Industry
              </label>
              <Select value={industry} onValueChange={setIndustry}>
                <SelectTrigger>
                  <SelectValue placeholder="Financial services" />
                </SelectTrigger>
                <SelectContent>
                  {industries.map(ind => (
                    <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Team */}
            <div>
              <label className="text-sm font-medium text-gray-900 mb-2 block">
                Team
              </label>
              <div className="flex flex-wrap gap-2">
                {allTeamMembers.map(member => {
                  const isCustom = member.id.startsWith('custom-');
                  return (
                    <div key={member.id} className="relative flex items-center group">
                      <button
                        onClick={() => toggleTeamMember(member.id)}
                        className={`flex items-center space-x-2 px-3 py-2 rounded-full border text-sm transition-all ${
                          selectedTeam.includes(member.id)
                            ? 'border-[#7e55d6] bg-[#7e55d6]/10 text-[#7e55d6]'
                            : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                        }`}
                      >
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                          isCustom ? 'bg-purple-200 text-purple-700' : 'bg-gray-300 text-gray-700'
                        }`}>
                          {member.avatar}
                        </div>
                        <span>{member.name}</span>
                      </button>
                      {isCustom && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="absolute -top-2 -right-2 h-5 w-5 p-0 rounded-full bg-red-100 hover:bg-red-200 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeTeamMember(member.id);
                          }}
                        >
                          <X className="h-3 w-3 text-red-600" />
                        </Button>
                      )}
                    </div>
                  );
                })}
                
                {/* Add new team member */}
                {showAddMember ? (
                  <div className="flex items-center space-x-2 px-3 py-2 border border-dashed border-gray-300 rounded-full">
                    <UserPlus className="w-4 h-4 text-gray-400" />
                    <Input
                      value={newMemberName}
                      onChange={(e) => setNewMemberName(e.target.value)}
                      placeholder="Full name"
                      className="border-none p-0 h-auto focus-visible:ring-0 text-sm"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          addTeamMember();
                        } else if (e.key === 'Escape') {
                          setShowAddMember(false);
                          setNewMemberName("");
                        }
                      }}
                      autoFocus
                    />
                    <div className="flex items-center space-x-1">
                      <Button
                        size="sm"
                        className="h-6 w-6 p-0 rounded-full"
                        onClick={addTeamMember}
                        disabled={!newMemberName.trim()}
                      >
                        <CheckCircle className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 rounded-full"
                        onClick={() => {
                          setShowAddMember(false);
                          setNewMemberName("");
                        }}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowAddMember(true)}
                    className="flex items-center space-x-2 px-3 py-2 border border-dashed border-gray-300 rounded-full text-sm text-gray-500 hover:border-gray-400 hover:text-gray-600 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add team member</span>
                  </button>
                )}
              </div>
            </div>

            {/* Formats Needed */}
            <div>
              <label className="text-sm font-medium text-gray-900 mb-3 block">
                Formats needed
              </label>
              <div className="grid grid-cols-1 gap-3">
                {formatOptions.map(format => (
                  <Card 
                    key={format.id}
                    className={`cursor-pointer transition-colors ${
                      selectedFormats.includes(format.id)
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => toggleFormat(format.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <div className={`p-2 rounded ${
                          selectedFormats.includes(format.id)
                            ? 'bg-purple-100 text-purple-600'
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {format.icon}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900 mb-1">
                            {format.name}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2">
                            {format.description}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {format.details.map(detail => (
                              <Badge key={detail} variant="secondary" className="text-xs">
                                {detail}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="upload" className="space-y-6 mt-6">
            {/* Project Details for Upload */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="upload-project-name" className="text-sm font-medium text-gray-900 mb-2 block">
                  Project name
                </Label>
                <Input
                  id="upload-project-name"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Enter project name"
                />
              </div>

              <div>
                <Label htmlFor="upload-client-name" className="text-sm font-medium text-gray-900 mb-2 block">
                  Client name
                </Label>
                <Input
                  id="upload-client-name"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Enter client name"
                />
              </div>
            </div>

            {/* Upload Area */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Upload Files</h3>
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Browse Files
                  </Button>
                </div>
              </div>

              {/* Drag and Drop Area */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive 
                    ? 'border-[#7e55d6] bg-[#7e55d6]/10' 
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">
                  Drop files here or click to upload
                </p>
                <p className="text-sm text-gray-600 mb-4">
                  Support for PDF, PPT, DOC, and image files up to 200MB
                </p>
                {uploadMutation.isPending && (
                  <div className="mt-4">
                    <Progress value={50} className="w-full" />
                    <p className="text-sm text-gray-600 mt-2">Uploading...</p>
                  </div>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={(e) => {
                  if (e.target.files) {
                    handleFileUpload(Array.from(e.target.files));
                  }
                }}
                accept=".pdf,.ppt,.pptx,.doc,.docx,.jpg,.jpeg,.png,.gif"
                className="hidden"
              />
            </div>

            {/* Cloud Services */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-gray-900">Or connect from</h3>
              <div className="grid grid-cols-3 gap-3">
                <Button
                  variant="outline"
                  className="h-16 flex flex-col items-center justify-center space-y-2"
                  onClick={() => {
                    console.log("Connecting to Google Drive...");
                    toast({
                      title: "Coming soon",
                      description: "Google Drive integration will be available soon"
                    });
                  }}
                >
                  <SiGoogledrive className="w-6 h-6 text-[#7e55d6]" />
                  <span className="text-xs">Google Drive</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-16 flex flex-col items-center justify-center space-y-2"
                  onClick={() => {
                    console.log("Connecting to OneDrive...");
                    toast({
                      title: "Coming soon",
                      description: "OneDrive integration will be available soon"
                    });
                  }}
                >
                  <Cloud className="w-6 h-6 text-[#7e55d6]" />
                  <span className="text-xs">OneDrive</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-16 flex flex-col items-center justify-center space-y-2"
                  onClick={() => {
                    console.log("Connecting to Dropbox...");
                    toast({
                      title: "Coming soon",
                      description: "Dropbox integration will be available soon"
                    });
                  }}
                >
                  <SiDropbox className="w-6 h-6 text-[#7e55d6]" />
                  <span className="text-xs">Dropbox</span>
                </Button>
              </div>
            </div>

            {/* Previous Uploads */}
            {uploadedFiles.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-sm font-medium text-gray-900">Previous uploads</h3>
                <ScrollArea className="h-48 border rounded-lg">
                  <div className="p-4 space-y-2">
                    {uploadedFiles.map((file: any) => (
                      <div
                        key={file.id}
                        className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedFiles.includes(file.id)
                            ? 'border-[#7e55d6] bg-[#7e55d6]/10'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => {
                          setSelectedFiles(prev =>
                            prev.includes(file.id)
                              ? prev.filter(id => id !== file.id)
                              : [...prev, file.id]
                          );
                        }}
                      >
                        <Checkbox
                          checked={selectedFiles.includes(file.id)}
                          onChange={() => {}}
                        />
                        <div className="flex-shrink-0">
                          {getFileIcon(file.originalName)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {file.originalName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {(file.fileSize / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {file.fileType}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
                {selectedFiles.length > 0 && (
                  <p className="text-sm text-gray-600">
                    {selectedFiles.length} file{selectedFiles.length > 1 ? 's' : ''} selected
                  </p>
                )}
              </div>
            )}

            <div className="flex justify-end pt-4">
              <Button
                onClick={handleCreateFromUploads}
                disabled={selectedFiles.length === 0 || createFromUploadMutation.isPending}
                className="min-w-32"
              >
                {createFromUploadMutation.isPending ? "Creating..." : "Create Case Study"}
              </Button>
            </div>
          </TabsContent>
          </Tabs>
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-between pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Skip
          </Button>
          <Button 
            onClick={handleContinue}
            disabled={!projectName || !clientName || createCaseStudyMutation.isPending}
          >
            {createCaseStudyMutation.isPending ? "Creating..." : "Continue"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}