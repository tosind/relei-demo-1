import { useState, useEffect } from "react";
import { useLocation, Link, useParams } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import LeftSidebar from "@/components/left-sidebar";
import { 
  ChevronLeft, 
  ChevronRight,
  FileText, 
  Edit3, 
  ExternalLink, 
  Plus, 
  Presentation, 
  Mail, 
  Share2, 
  Eye, 
  Copy, 
  Download,
  MoreHorizontal,
  Users,
  Building2,
  RefreshCw,
  Check,
  Clock,
  Globe,
  Home,
  X,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { CaseStudy, UploadedFile } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

interface TeamMember {
  id: string;
  name: string;
  avatar: string;
  role?: string;
}

interface OutputFormat {
  id: string;
  name: string;
  type: 'PPT' | 'HTML' | 'PDF' | 'DOC';
  status: 'Draft' | 'Published' | 'Needs refresh';
  icon: React.ReactNode;
  versions: number;
  lastUpdated: string;
  route: string;
}

export default function CaseStudyOverview() {
  const params = useParams();
  const id = params.id;
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Debug logging to track ID issues
  console.log('CaseStudyOverview - URL params:', params);
  console.log('CaseStudyOverview - ID from params:', id);

  // Extract client info from case study data
  const [clientInfo, setClientInfo] = useState({
    name: "",
    industry: ""
  });

  // Industry options
  const predefinedIndustries = [
    "Technology", "Healthcare", "Finance", "E-commerce", "Education", 
    "Manufacturing", "Retail", "Consulting", "Real Estate", "Media & Entertainment",
    "Automotive", "Energy", "Telecommunications", "Agriculture", "Transportation",
    "Hospitality", "Non-profit", "Government", "Insurance", "Construction"
  ];
  const [customIndustry, setCustomIndustry] = useState("");
  const [showCustomIndustry, setShowCustomIndustry] = useState(false);

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [projectSummary, setProjectSummary] = useState("");
  const [isEditingClient, setIsEditingClient] = useState(false);
  const [isEditingIndustry, setIsEditingIndustry] = useState(false);
  const [isEditingSummary, setIsEditingSummary] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState("");
  const [isAddingTeamMember, setIsAddingTeamMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberRole, setNewMemberRole] = useState("");

  const { data: caseStudy, isLoading } = useQuery({
    queryKey: ['/api/case-studies', id],
    enabled: !!id,
    staleTime: 0, // Force fresh data for case study details
  }) as { data: CaseStudy | undefined; isLoading: boolean };

  // Debug logging for case study data  
  console.log('CaseStudyOverview - Fetched case study:', caseStudy?.id, caseStudy?.title);
  
  // Early return with loading state if no case study data matches the URL ID
  if (!isLoading && caseStudy && caseStudy.id.toString() !== id) {
    console.error('ID MISMATCH: URL ID:', id, 'vs Case Study ID:', caseStudy.id);
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 font-medium">Error: Case study ID mismatch</p>
          <p className="text-gray-500">Expected ID: {id}, Got ID: {caseStudy.id}</p>
          <Button onClick={() => setLocation('/')} className="mt-4">
            Return to Home
          </Button>
        </div>
      </div>
    );
  }

  // Fetch source files associated with this case study
  const { data: sourceFiles = [] } = useQuery({
    queryKey: ['/api/uploads', { caseStudyId: id }],
    queryFn: async () => {
      console.log('Fetching uploads for case study ID:', id);
      const response = await fetch(`/api/uploads?caseStudyId=${id}`);
      const data = await response.json();
      console.log('Fetched uploads:', data);
      return data;
    },
    enabled: !!id && !!caseStudy,
    staleTime: 0, // Force fresh data for uploads
  }) as { data: UploadedFile[] };

  // Initialize data from case study when loaded
  useEffect(() => {
    if (caseStudy) {
      // Extract client name from company field or title
      const clientName = caseStudy.company || caseStudy.title.split(' ')[0] || "Client";
      
      setClientInfo({
        name: clientName,
        industry: caseStudy.tags && caseStudy.tags.length > 0 ? caseStudy.tags[0] : "Not specified"
      });

      // Load existing project summary from category field if available
      if (caseStudy.category && caseStudy.category.trim()) {
        setProjectSummary(caseStudy.category);
      } else {
        // Generate AI summary from case study content if available
        if (caseStudy.content && typeof caseStudy.content === 'object' && 'sections' in caseStudy.content) {
          const contentObj = caseStudy.content as any;
          const sections = contentObj.sections;
          if (Array.isArray(sections) && sections.length > 0) {
            // Try to find problem/objective or first section for summary
            const firstSection = sections.find((s: any) => s.content && s.content.length > 50) || sections[0];
            if (firstSection && firstSection.content) {
              let plainText = '';
              
              try {
                // Check if content is JSON (block-based content)
                if (firstSection.content.startsWith('[') && firstSection.content.includes('"type"')) {
                  const blocks = JSON.parse(firstSection.content);
                  // Extract text from text-type blocks
                  plainText = blocks
                    .filter((block: any) => block.type === 'text')
                    .map((block: any) => block.content)
                    .join(' ');
                } else {
                  // Extract plain text from HTML content
                  const tempDiv = document.createElement('div');
                  tempDiv.innerHTML = firstSection.content;
                  plainText = tempDiv.textContent || tempDiv.innerText || '';
                }
                
                if (plainText.trim()) {
                  setProjectSummary(plainText.substring(0, 300) + (plainText.length > 300 ? '...' : ''));
                }
              } catch (error) {
                // Fallback to treating as plain HTML/text
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = firstSection.content;
                plainText = tempDiv.textContent || tempDiv.innerText || '';
                setProjectSummary(plainText.substring(0, 300) + (plainText.length > 300 ? '...' : ''));
              }
            }
          }
        }
      }

      // Initialize title value
      setTitleValue(caseStudy.title);

      // Start with empty team members - user will add them manually
      setTeamMembers([]);
    }
  }, [caseStudy]);

  const updateClientInfo = useMutation({
    mutationFn: async (updates: Partial<typeof clientInfo>) => {
      const updateData: any = {};
      if (updates.name) updateData.company = updates.name;
      if (updates.industry) {
        // Store industry in tags for now (could be moved to a dedicated field)
        updateData.tags = [updates.industry];
      }
      
      return apiRequest(`/api/case-studies/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updateData),
        headers: { 'Content-Type': 'application/json' },
      });
    },
    onSuccess: () => {
      // Aggressive cache invalidation to ensure real-time homepage updates
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies', id] });
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies'] });
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies/images-preview'] });
      // Force immediate refetch of homepage data
      queryClient.refetchQueries({ queryKey: ['/api/case-studies'] });
      toast({ title: "Client info updated successfully" });
    }
  });

  const updateProjectSummary = useMutation({
    mutationFn: async (summary: string) => {
      return apiRequest(`/api/case-studies/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ 
          category: summary // Store project summary in category field
        }),
        headers: { 'Content-Type': 'application/json' },
      });
    },
    onSuccess: () => {
      // Aggressive cache invalidation to ensure real-time homepage updates
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies', id] });
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies'] });
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies/images-preview'] });
      // Force immediate refetch of homepage data
      queryClient.refetchQueries({ queryKey: ['/api/case-studies'] });
      toast({ title: "Project summary updated successfully" });
    },
    onError: () => {
      toast({ 
        title: "Failed to save project summary", 
        variant: "destructive" 
      });
    }
  });

  const updateTitle = useMutation({
    mutationFn: async (title: string) => {
      return apiRequest(`/api/case-studies/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ title: title.trim() }),
        headers: { 'Content-Type': 'application/json' },
      });
    },
    onSuccess: () => {
      // Aggressive cache invalidation to ensure real-time homepage updates
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies', id] });
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies'] });
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies/images-preview'] });
      // Force immediate refetch of homepage data
      queryClient.refetchQueries({ queryKey: ['/api/case-studies'] });
      toast({ title: "Title updated successfully" });
    },
    onError: () => {
      toast({ 
        title: "Failed to save title", 
        variant: "destructive" 
      });
    }
  });

  const generateAISummary = useMutation({
    mutationFn: async () => {
      const response = await apiRequest(`/api/case-studies/${id}/generate-summary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      return response.summary;
    },
    onSuccess: (summary: string) => {
      setProjectSummary(summary);
      updateProjectSummary.mutate(summary);
      toast({ title: "AI summary generated successfully" });
    },
    onError: () => {
      toast({ 
        title: "Failed to generate AI summary", 
        description: "Please try again or write the summary manually.",
        variant: "destructive" 
      });
    }
  });

  // Helper function to determine dynamic status based on actual content and activity
  const getFormatStatus = (formatId: string): OutputFormat['status'] => {
    if (!caseStudy) return 'Draft';
    
    // Check content completeness
    const hasContent = caseStudy.content && 
      (typeof caseStudy.content === 'object' || 
       (typeof caseStudy.content === 'string' && caseStudy.content.length > 100));
    
    // Check how recently the case study was modified
    const lastModified = caseStudy.lastModified ? new Date(caseStudy.lastModified) : null;
    const now = new Date();
    const daysSinceModified = lastModified ? Math.floor((now.getTime() - lastModified.getTime()) / (1000 * 60 * 60 * 24)) : 999;
    
    // Determine status based on content and recency
    if (!hasContent) {
      return 'Draft'; // No content = draft
    } else if (daysSinceModified <= 1) {
      return 'Published'; // Recently updated content = published
    } else if (daysSinceModified <= 7) {
      return 'Draft'; // Content exists but not too old = draft  
    } else {
      return 'Needs refresh'; // Old content might need updating
    }
  };

  // Helper function to get last updated time based on case study modification
  const getLastUpdated = () => {
    if (!caseStudy?.lastModified) return 'Never';
    
    const now = new Date();
    const lastMod = new Date(caseStudy.lastModified);
    const diffMs = now.getTime() - lastMod.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 30) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return 'Over a month ago';
  };

  const outputFormats: OutputFormat[] = [
    {
      id: "slides",
      name: "Slide deck standard",
      type: "PPT",
      status: getFormatStatus("slides"),
      icon: <Presentation className="w-4 h-4" />,
      versions: 1,
      lastUpdated: getLastUpdated(),
      route: `/case-study/${id}/slides`
    },
    {
      id: "one-pager",
      name: `${clientInfo.name} 1-Pager`,
      type: "PDF", 
      status: getFormatStatus("one-pager"),
      icon: <FileText className="w-4 h-4" />,
      versions: 1,
      lastUpdated: getLastUpdated(),
      route: `/case-study/${id}/one-pager`
    },
    {
      id: "website",
      name: `${clientInfo.name} for Website`,
      type: "HTML",
      status: getFormatStatus("website"),
      icon: <Globe className="w-4 h-4" />,
      versions: 1,
      lastUpdated: getLastUpdated(),
      route: `/case-study/${id}/html`
    }
  ];

  const getStatusColor = (status: OutputFormat['status']) => {
    switch (status) {
      case 'Published':
        return 'bg-green-100 text-green-800';
      case 'Draft':
        return 'bg-gray-100 text-gray-800';
      case 'Needs refresh':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: OutputFormat['status']) => {
    switch (status) {
      case 'Published':
        return <Check className="w-3 h-3" />;
      case 'Draft':
        return <Clock className="w-3 h-3" />;
      case 'Needs refresh':
        return <RefreshCw className="w-3 h-3" />;
      default:
        return <Clock className="w-3 h-3" />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading case study...</p>
        </div>
      </div>
    );
  }

  if (!caseStudy) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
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

  return (
    <div className="flex h-screen bg-white">
      {/* Left Sidebar */}
      <LeftSidebar />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen bg-white">
        {/* Header with navigation */}
        <div className="bg-white sticky top-0 z-50">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Breadcrumb */}
            <nav className="flex items-center space-x-2 text-sm">
              <Link href="/" className="text-gray-500 hover:text-gray-700 transition-colors">
                <Home className="w-4 h-4" />
              </Link>
              <ChevronRight className="w-4 h-4 text-gray-400" />
              <Link href="/" className="text-gray-500 hover:text-gray-700 transition-colors">
                Case studies
              </Link>
              <ChevronRight className="w-4 h-4 text-gray-400" />
              <span className="text-gray-900 font-medium">{titleValue || caseStudy.title}</span>
            </nav>

            {/* Action buttons */}
            <div className="flex items-center space-x-3">
              <Button variant="outline" onClick={() => setLocation('/upload')}>
                Create new case study
              </Button>
              <Button style={{ backgroundColor: '#7F56D9', color: '#fff' }}>
                Publish
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="px-6 py-8 max-w-6xl mx-auto">
        {/* Page title */}
        <div className="mb-8">
          {isEditingTitle ? (
            <Input
              value={titleValue}
              onChange={(e) => setTitleValue(e.target.value)}
              onBlur={() => {
                setIsEditingTitle(false);
                if (titleValue.trim() !== caseStudy.title.trim() && titleValue.trim()) {
                  updateTitle.mutate(titleValue.trim());
                } else {
                  setTitleValue(caseStudy.title);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setIsEditingTitle(false);
                  if (titleValue.trim() !== caseStudy.title.trim() && titleValue.trim()) {
                    updateTitle.mutate(titleValue.trim());
                  } else {
                    setTitleValue(caseStudy.title);
                  }
                } else if (e.key === 'Escape') {
                  setTitleValue(caseStudy.title);
                  setIsEditingTitle(false);
                }
              }}
              className="text-3xl font-bold text-gray-900 border-none p-0 h-auto bg-transparent shadow-none focus-visible:ring-0"
              autoFocus
            />
          ) : (
            <h1 
              className="text-3xl font-bold text-gray-900 mb-2 cursor-pointer hover:bg-gray-50 px-2 py-1 rounded border border-transparent hover:border-gray-200"
              onClick={() => setIsEditingTitle(true)}
            >
              {caseStudy.title}
            </h1>
          )}
        </div>

        {/* Client section */}
        <div className="mb-8">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Client</label>
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-[#7e55d6] rounded-full flex items-center justify-center">
                  <Building2 className="w-3 h-3 text-white" />
                </div>
                {isEditingClient ? (
                  <Input
                    value={clientInfo.name}
                    onChange={(e) => setClientInfo(prev => ({ ...prev, name: e.target.value }))}
                    onBlur={() => {
                      setIsEditingClient(false);
                      updateClientInfo.mutate({ name: clientInfo.name });
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setIsEditingClient(false);
                        updateClientInfo.mutate({ name: clientInfo.name });
                      }
                    }}
                    className="text-gray-900 font-medium border-none p-0 h-auto bg-transparent"
                    autoFocus
                  />
                ) : (
                  <span 
                    className="text-gray-900 font-medium cursor-pointer hover:bg-gray-100 px-1 py-0.5 rounded"
                    onClick={() => setIsEditingClient(true)}
                  >
                    {clientInfo.name}
                  </span>
                )}
              </div>
            </div>
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">Industry</label>
              <div className="flex items-center space-x-2">
                <ExternalLink className="w-4 h-4 text-purple-600" />
                {isEditingIndustry ? (
                  <div className="flex flex-col space-y-2 w-full relative">
                    {!showCustomIndustry ? (
                      <Select
                        value={clientInfo.industry}
                        onValueChange={(value) => {
                          if (value === "custom") {
                            setShowCustomIndustry(true);
                            setCustomIndustry("");
                          } else {
                            setClientInfo(prev => ({ ...prev, industry: value }));
                            setIsEditingIndustry(false);
                            updateClientInfo.mutate({ industry: value });
                          }
                        }}
                      >
                        <SelectTrigger className="text-purple-600 font-medium">
                          <SelectValue placeholder="Select industry" />
                        </SelectTrigger>
                        <SelectContent className="z-[9999] max-h-[200px] overflow-y-auto" side="bottom" sideOffset={4}>
                          {predefinedIndustries.map((industry) => (
                            <SelectItem key={industry} value={industry}>
                              {industry}
                            </SelectItem>
                          ))}
                          <SelectItem value="custom">
                            <div className="flex items-center">
                              <Plus className="w-3 h-3 mr-2" />
                              Add custom industry
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <Input
                          value={customIndustry}
                          onChange={(e) => setCustomIndustry(e.target.value)}
                          placeholder="Enter custom industry"
                          className="text-purple-600 font-medium"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && customIndustry.trim()) {
                              setClientInfo(prev => ({ ...prev, industry: customIndustry.trim() }));
                              setIsEditingIndustry(false);
                              setShowCustomIndustry(false);
                              updateClientInfo.mutate({ industry: customIndustry.trim() });
                            } else if (e.key === 'Escape') {
                              setShowCustomIndustry(false);
                              setIsEditingIndustry(false);
                            }
                          }}
                        />
                        <Button 
                          size="sm" 
                          onClick={() => {
                            if (customIndustry.trim()) {
                              setClientInfo(prev => ({ ...prev, industry: customIndustry.trim() }));
                              setIsEditingIndustry(false);
                              setShowCustomIndustry(false);
                              updateClientInfo.mutate({ industry: customIndustry.trim() });
                            }
                          }}
                          disabled={!customIndustry.trim()}
                        >
                          Save
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <span 
                    className="text-purple-600 font-medium cursor-pointer hover:bg-gray-100 px-1 py-0.5 rounded"
                    onClick={() => setIsEditingIndustry(true)}
                  >
                    {clientInfo.industry}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Team section */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-gray-700 mb-3">Team</label>
          <div className="flex items-center flex-wrap gap-3">
            {teamMembers.map((member) => (
              <div key={member.id} className="flex items-center space-x-2 bg-gray-50 rounded-lg px-3 py-2 group hover:bg-gray-100 transition-colors">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={member.avatar} alt={member.name} />
                  <AvatarFallback className="bg-[#7e55d6] text-white text-xs">
                    {member.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-gray-900">{member.name}</span>
                  {member.role && (
                    <span className="text-xs text-gray-500">{member.role}</span>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="opacity-0 group-hover:opacity-100 w-6 h-6 p-0 text-gray-400 hover:text-red-500 transition-all"
                  onClick={() => {
                    setTeamMembers(prev => prev.filter(m => m.id !== member.id));
                  }}
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
            ))}
            
            {/* Add team member */}
            {isAddingTeamMember ? (
              <div className="flex items-center space-x-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
                <div className="flex flex-col space-y-2">
                  <Input
                    placeholder="Name"
                    value={newMemberName}
                    onChange={(e) => setNewMemberName(e.target.value)}
                    className="text-sm h-8"
                    autoFocus
                  />
                  <Input
                    placeholder="Role (optional)"
                    value={newMemberRole}
                    onChange={(e) => setNewMemberRole(e.target.value)}
                    className="text-sm h-8"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newMemberName.trim()) {
                        const newMember: TeamMember = {
                          id: Date.now().toString(),
                          name: newMemberName.trim(),
                          role: newMemberRole.trim() || undefined,
                          avatar: `https://images.unsplash.com/photo-${Math.floor(Math.random() * 1000000000)}?w=32&h=32&fit=crop&crop=face`
                        };
                        setTeamMembers(prev => [...prev, newMember]);
                        setNewMemberName("");
                        setNewMemberRole("");
                        setIsAddingTeamMember(false);
                      } else if (e.key === 'Escape') {
                        setNewMemberName("");
                        setNewMemberRole("");
                        setIsAddingTeamMember(false);
                      }
                    }}
                  />
                  <div className="flex space-x-1">
                    <Button
                      size="sm"
                      className="h-6 text-xs"
                      onClick={() => {
                        if (newMemberName.trim()) {
                          const newMember: TeamMember = {
                            id: Date.now().toString(),
                            name: newMemberName.trim(),
                            role: newMemberRole.trim() || undefined,
                            avatar: `https://images.unsplash.com/photo-${Math.floor(Math.random() * 1000000000)}?w=32&h=32&fit=crop&crop=face`
                          };
                          setTeamMembers(prev => [...prev, newMember]);
                          setNewMemberName("");
                          setNewMemberRole("");
                          setIsAddingTeamMember(false);
                        }
                      }}
                      disabled={!newMemberName.trim()}
                    >
                      Add
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 text-xs"
                      onClick={() => {
                        setNewMemberName("");
                        setNewMemberRole("");
                        setIsAddingTeamMember(false);
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="flex items-center space-x-2 h-12 px-4 border-dashed border-2 border-gray-300 hover:border-gray-400 text-gray-600 hover:text-gray-800 transition-colors"
                onClick={() => setIsAddingTeamMember(true)}
              >
                <Plus className="w-4 h-4" />
                <span className="text-sm">Add team member</span>
              </Button>
            )}
          </div>
          
          {teamMembers.length === 0 && !isAddingTeamMember && (
            <p className="text-gray-500 text-sm mt-2 italic">
              No team members added yet. Click "Add team member" to get started.
            </p>
          )}
        </div>

        {/* Project summary */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm font-medium text-gray-700">Project summary</label>
            <Button
              variant="outline"
              size="sm"
              onClick={() => generateAISummary.mutate()}
              disabled={generateAISummary.isPending}
              className="flex items-center space-x-2"
            >
              {generateAISummary.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-gray-900"></div>
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3 h-3" />
                  <span>Generate AI Summary</span>
                </>
              )}
            </Button>
          </div>
          {isEditingSummary ? (
            <Textarea
              value={projectSummary}
              onChange={(e) => setProjectSummary(e.target.value)}
              onBlur={() => {
                setIsEditingSummary(false);
                if (projectSummary.trim() !== (caseStudy?.category || '').trim()) {
                  updateProjectSummary.mutate(projectSummary.trim());
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                  setIsEditingSummary(false);
                  if (projectSummary.trim() !== (caseStudy?.category || '').trim()) {
                    updateProjectSummary.mutate(projectSummary.trim());
                  }
                } else if (e.key === 'Escape') {
                  setProjectSummary(caseStudy?.category || '');
                  setIsEditingSummary(false);
                }
              }}
              className="text-gray-700 leading-relaxed min-h-[100px]"
              autoFocus
              placeholder="Enter project summary..."
            />
          ) : (
            <p 
              className="text-gray-700 leading-relaxed cursor-pointer hover:bg-gray-50 p-2 rounded border border-transparent hover:border-gray-200"
              onClick={() => setIsEditingSummary(true)}
            >
              {projectSummary || "Click to add project summary..."}
            </p>
          )}
        </div>

        {/* Source section */}
        <div className="mb-10">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Source</h2>
          <p className="text-gray-600 text-sm mb-4">
            Master content for this case study. Update this to implement content changes across all formats and versions.
          </p>
          
          <Card className="relative">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">Master file</h3>
                    <p className="text-sm text-gray-500">Source</p>
                  </div>
                </div>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setLocation(`/case-study/${id}/edit`)}>
                      <Edit3 className="w-4 h-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Copy className="w-4 h-4 mr-2" />
                      Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Download className="w-4 h-4 mr-2" />
                      Export as...
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardContent>
          </Card>
        </div>



        {/* Output formats section */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Output formats</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {outputFormats.map((format) => (
              <Card key={format.id} className="relative hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                        {format.icon}
                      </div>
                      <div className="flex flex-col">
                        <h3 className="font-medium text-gray-900 text-sm">{format.name}</h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {format.type}
                          </Badge>
                          <Badge className={`text-xs ${getStatusColor(format.status)}`}>
                            <div className="flex items-center space-x-1">
                              {getStatusIcon(format.status)}
                              <span>{format.status}</span>
                            </div>
                          </Badge>
                        </div>
                      </div>
                    </div>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setLocation(format.route)}>
                          <Edit3 className="w-4 h-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Copy className="w-4 h-4 mr-2" />
                          Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Download className="w-4 h-4 mr-2" />
                          Export as...
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  
                  <div className="text-xs text-gray-500 space-y-1">
                    <div>Version {format.versions}</div>
                    <div>Updated {format.lastUpdated}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {/* Add new format card */}
            <Card className="border-dashed border-2 border-gray-300 hover:border-gray-400 transition-colors cursor-pointer">
              <CardContent className="p-4 flex flex-col items-center justify-center h-full min-h-[120px]">
                <Plus className="w-8 h-8 text-gray-400 mb-2" />
                <span className="text-sm text-gray-600">Add new format</span>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}