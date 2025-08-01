import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import CaseStudySetupModal from "@/components/case-study-setup-modal";
import Layout, { PageHeader, MainContent } from "@/components/layout";
import { Search, Plus, Filter, MoreVertical, Home as HomeIcon, BarChart3, FileText, Settings, User, HelpCircle, Cloud, FolderOpen, Brain, Edit3, Copy, Trash2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UntitledButton } from "@/components/ui/untitled-button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ThemeSelector } from "@/components/theme-selector";
import type { CaseStudy } from "@shared/schema";

// Lazy Image Component
function LazyImage({ caseStudyId, title, onLoad }: { caseStudyId: number; title: string; onLoad: () => void }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [imageSrc, setImageSrc] = useState<string>('');
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoaded) {
          onLoad();
          setIsLoaded(true);
          // Fetch the actual images from case study content
          fetch(`/api/case-studies/${caseStudyId}`)
            .then(res => res.json())
            .then(data => {
              console.log(`🎨 LazyImage for case study ${caseStudyId}:`, {
                hasContent: !!data.content,
                contentType: typeof data.content
              });
              
              // Extract first image from case study content
              let foundImage = null;
              if (data.content && data.content.sections) {
                for (const section of data.content.sections) {
                  if (section.blocks) {
                    for (const block of section.blocks) {
                      if (block.type === 'image' && block.content && block.content.startsWith('data:image/')) {
                        foundImage = block.content;
                        break;
                      }
                    }
                    if (foundImage) break;
                  }
                }
              }
              
              if (foundImage) {
                console.log(`🎨 Found image in case study ${caseStudyId}, length:`, foundImage.length);
                setImageSrc(foundImage);
              } else {
                // Try thumbnail as fallback
                if (data.thumbnail && data.thumbnail.trim()) {
                  setImageSrc(data.thumbnail);
                } else {
                  // Try extracted images as last resort
                  return fetch(`/api/case-studies/${caseStudyId}/extracted-images`)
                    .then(res => res.json())
                    .then(images => {
                      if (images && images.length > 0 && images[0].imageData) {
                        setImageSrc(images[0].imageData);
                      } else {
                        // Generate fallback SVG only if no images found anywhere
                        setImageSrc(generateFallbackImage(title, caseStudyId));
                      }
                    });
                }
              }
            })
            .catch(() => {
              setImageSrc(generateFallbackImage(title, caseStudyId));
            });
        }
      },
      { threshold: 0.1 }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, [caseStudyId, title, onLoad, isLoaded]);

  return (
    <div ref={imgRef} className="w-full h-full bg-gray-100 flex items-center justify-center">
      {imageSrc ? (
        <img
          src={imageSrc}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          loading="lazy"
          onError={(e) => {
            console.error(`❌ Image failed to load for case study ${caseStudyId}`, e);
            // Try fallback on error
            setImageSrc(generateFallbackImage(title, caseStudyId));
          }}
          onLoad={() => {
            console.log(`✅ Image loaded successfully for case study ${caseStudyId}`);
          }}
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center">
          <div className="text-white text-center p-4">
            <div className="text-sm font-medium">Loading...</div>
          </div>
        </div>
      )}
    </div>
  );
}

// Generate fallback image function
function generateFallbackImage(title: string, id: number): string {
  const colors = [
    ['#667eea', '#764ba2'], // Blue to purple
    ['#f093fb', '#f5576c'], // Pink to coral
    ['#4facfe', '#00f2fe'], // Blue to cyan
    ['#43e97b', '#38f9d7'], // Green to teal
    ['#fa709a', '#fee140'], // Pink to yellow
    ['#a8edea', '#fed6e3'], // Mint to pink
    ['#ffecd2', '#fcb69f'], // Cream to peach
    ['#667eea', '#764ba2'], // Purple gradient
    ['#ffebbf', '#f093fb'], // Yellow to pink
    ['#c1dfc4', '#deecdd']  // Light green gradient
  ];
  const [color1, color2] = colors[id % colors.length];
  
  const svg = `<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="grad${id}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:${color1};stop-opacity:1" />
        <stop offset="100%" style="stop-color:${color2};stop-opacity:1" />
      </linearGradient>
    </defs>
    <rect width="400" height="300" fill="url(#grad${id})" />
    <g transform="translate(200, 150)">
      <circle r="30" fill="rgba(255,255,255,0.2)" />
      <rect x="-12" y="-8" width="24" height="16" fill="white" rx="2" />
    </g>
    <text x="200" y="240" text-anchor="middle" fill="white" font-family="Arial" font-size="14" font-weight="600">${title.slice(0, 30)}</text>
  </svg>`;
  
  // Use URL encoding instead of base64 to avoid Latin1 encoding issues
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// Minimal sample case studies for performance - only used when no real data
const sampleCaseStudies: any[] = [
  {
    id: 1,
    title: "MedTech Complaint Handling System",
    author: "Digital Transformation Team",
    company: "Philips Healthcare",
    date: "20 Jan 2025",
    preview: "Philips Healthcare transformed their complaint handling system, achieving 89% reduction in resolution time...",
    lastModified: new Date(),
    isArchived: "false",
    tags: ["Healthcare", "AI", "Compliance"],
    category: "Healthcare Technology"
  },
  {
    id: 2,
    title: "Craft Beer Market Entry: China",
    author: "Asia Pacific Strategy Team", 
    company: "AB InBev",
    date: "20 Jan 2025",
    preview: "AB InBev successfully entered the Chinese craft beer market, achieving 8.5% market share...",
    lastModified: new Date(),
    isArchived: "false",
    tags: ["Market Entry", "Strategy", "Beverages"],
    category: "Consumer Goods"
  },
  {
    id: 3,
    title: "Digital Banking Experience",
    author: "Innovation Lab",
    company: "Standard Chartered Bank",
    date: "18 Jan 2025", 
    preview: "Redesigned mobile banking app with 40% improved user satisfaction...",
    lastModified: new Date(),
    isArchived: "false",
    tags: ["Digital Banking", "API", "UX"],
    category: "Financial Services"
  }
];

// Dynamic categories will be computed from case study data

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("recent");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSetupModalOpen, setIsSetupModalOpen] = useState(false);
  const [deleteDialogId, setDeleteDialogId] = useState<number | null>(null);
  const [visibleCount, setVisibleCount] = useState(20);
  const [loadedImages, setLoadedImages] = useState<Set<number>>(new Set());
  const [uploadingThumbnail, setUploadingThumbnail] = useState<number | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  

  
  const observerRef = useRef<IntersectionObserver | null>(null);
  const lastCaseStudyRef = useRef<HTMLDivElement | null>(null);
  const thumbnailGenerationAttempts = useRef<Map<number, number>>(new Map());

  // Keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        const searchInput = document.querySelector('input[placeholder="Search case studies..."]') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Function to generate thumbnail for case study with user feedback
  const generateThumbnailForCaseStudy = async (caseStudyId: number, showFeedback = true) => {
    try {
      await apiRequest(`/api/case-studies/${caseStudyId}/generate-thumbnail`, { method: 'POST' });
      // Invalidate cache to refresh the case study data with new thumbnail
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies'] });
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies/images-preview'] });
      
      if (showFeedback) {
        toast({
          title: "Thumbnail updated",
          description: "New thumbnail generated successfully.",
        });
      }
    } catch (error) {
      console.warn('Failed to generate thumbnail:', error);
      if (showFeedback) {
        toast({
          title: "Error updating thumbnail",
          description: "Failed to generate new thumbnail. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  // Function to generate preview for case study in background
  const generatePreviewForCaseStudy = async (caseStudyId: number) => {
    try {
      await apiRequest(`/api/case-studies/${caseStudyId}/generate-preview`, { method: 'POST' });
      // Invalidate cache to refresh the case study data with new preview
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies'] });
    } catch (error) {
      console.warn('Failed to generate preview:', error);
      // Silent failure for background operation
    }
  };

  // Function to handle custom thumbnail upload
  const handleThumbnailUpload = async (caseStudyId: number, file: File) => {
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file.",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    setUploadingThumbnail(caseStudyId);

    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64 = reader.result as string;
          
          // Update case study with new thumbnail
          await apiRequest(`/api/case-studies/${caseStudyId}`, {
            method: 'PATCH',
            body: JSON.stringify({ thumbnail: base64 }),
            headers: { 'Content-Type': 'application/json' },
          });

          // Refresh the UI
          queryClient.invalidateQueries({ queryKey: ['/api/case-studies'] });
          queryClient.invalidateQueries({ queryKey: ['/api/case-studies/images-preview'] });

          toast({
            title: "Thumbnail updated",
            description: "Custom thumbnail uploaded successfully.",
          });
        } catch (error) {
          toast({
            title: "Upload failed",
            description: "Failed to upload custom thumbnail. Please try again.",
            variant: "destructive",
          });
        } finally {
          setUploadingThumbnail(null);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      setUploadingThumbnail(null);
      toast({
        title: "Upload failed",
        description: "Failed to process the image file.",
        variant: "destructive",
      });
    }
  };

  // Check for file IDs from upload page
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const fileIds = urlParams.get('fileIds');
    if (fileIds) {
      // Auto-open modal with upload files pre-selected
      setIsSetupModalOpen(true);
    }
  }, []);

  // Optimized lightweight loading for homepage performance with real-time updates
  const { data: caseStudies = [], isLoading, refetch } = useQuery({
    queryKey: ['/api/case-studies'],
    queryFn: () => fetch('/api/case-studies', { 
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache' }
    }).then(res => res.json()),
    staleTime: 0, // No cache - always get fresh data for real-time industry tag updates
    gcTime: 0, // Don't keep in cache at all for immediate updates
    refetchOnWindowFocus: true, // Refetch when user switches back to tab
    refetchOnMount: true, // Always refetch on component mount
    select: (data: any[]) => data.length > 0 ? data : sampleCaseStudies.slice(0, 3)
  });

  // Intersection observer for infinite scroll
  const lastCaseStudyElementRef = useCallback((node: HTMLDivElement) => {
    if (isLoading) return;
    if (observerRef.current) observerRef.current.disconnect();
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && visibleCount < caseStudies.length) {
        setVisibleCount(prevCount => Math.min(prevCount + 10, caseStudies.length));
      }
    });
    if (node) observerRef.current.observe(node);
  }, [isLoading, visibleCount, caseStudies.length]);

  // Lazy load images when they come into view
  const loadImageLazily = useCallback((caseStudyId: number) => {
    if (!loadedImages.has(caseStudyId)) {
      setLoadedImages(prev => new Set(Array.from(prev).concat(caseStudyId)));
      // Trigger thumbnail generation if needed (silent background operation)
      if (!caseStudies.find(cs => cs.id === caseStudyId)?.thumbnail) {
        generateThumbnailForCaseStudy(caseStudyId, false); // Silent background generation
      }
    }
  }, [loadedImages, caseStudies]);

  // Delete case study mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest(`/api/case-studies/${id}`, {
        method: 'DELETE',
      });
    },
    onSuccess: (data, deletedId) => {
      toast({
        title: "Case study deleted",
        description: "The case study has been permanently deleted.",
      });
      
      // More thorough cache clearing
      queryClient.setQueryData(['/api/case-studies'], (oldData: any) => {
        if (Array.isArray(oldData)) {
          return oldData.filter(cs => cs.id !== deletedId);
        }
        return oldData;
      });
      
      // Remove ALL related caches for this case study
      queryClient.removeQueries({ queryKey: [`/api/case-studies/${deletedId}`] });
      queryClient.removeQueries({ queryKey: [`/api/case-studies/${deletedId}/extracted-images`] });
      queryClient.removeQueries({ queryKey: [`/api/case-studies/${deletedId}/thumbnail`] });
      queryClient.removeQueries({ queryKey: [`/api/case-studies/${deletedId}/preview`] });
      queryClient.removeQueries({ queryKey: [`/api/case-studies/${deletedId}/generate-thumbnail`] });
      queryClient.removeQueries({ queryKey: [`/api/case-studies/${deletedId}/generate-preview`] });
      
      // Force immediate refetch to ensure UI is updated
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies'] });
      refetch();
      
      setDeleteDialogId(null);
    },
    onError: (error: any, deletedId: number) => {
      // Check if it's a 404 error (case study not found)
      if (error?.message?.includes('404') || error?.message?.includes('not found')) {
        toast({
          title: "Case study not found",
          description: "This case study may have already been deleted.",
          variant: "destructive",
        });
        // Remove from cache even if it wasn't found (it's gone)
        queryClient.setQueryData(['/api/case-studies'], (oldData: any) => {
          if (Array.isArray(oldData)) {
            return oldData.filter(cs => cs.id !== deletedId);
          }
          return oldData;
        });
        queryClient.invalidateQueries({ queryKey: ['/api/case-studies'] });
      } else {
        toast({
          title: "Error",
          description: "Failed to delete the case study. Please try again.",
          variant: "destructive",
        });
      }
      setDeleteDialogId(null);
    },
  });

  // Duplicate case study mutation
  const duplicateMutation = useMutation({
    mutationFn: async (id: number) => {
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
    },
    onError: () => {
      toast({
        title: "Error", 
        description: "Failed to duplicate the case study. Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredCaseStudies = caseStudies.filter((study: CaseStudy) => {
    // Filter by category (using industry from tags[0])
    if (selectedCategory) {
      const industry = study.tags && study.tags.length > 0 ? study.tags[0] : null;
      if (industry !== selectedCategory) {
        return false;
      }
    }
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const industry = study.tags && study.tags.length > 0 ? study.tags[0] : '';
      const searchableText = [
        study.title,
        study.author,
        study.preview,
        industry  // Use industry from tags instead of category
      ].join(' ').toLowerCase();
      
      if (!searchableText.includes(query)) {
        return false;
      }
    }
    
    return true;
  });

  const sortedCaseStudies = [...filteredCaseStudies].sort((a, b) => {
    switch (sortBy) {
      case "recent":
        return new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime();
      case "alphabetical":
        return a.title.localeCompare(b.title);
      case "author":
        return a.author.localeCompare(b.author);
      default:
        return 0;
    }
  });

  // Get visible case studies for lazy loading
  const visibleCaseStudies = sortedCaseStudies.slice(0, visibleCount);

  // Compute dynamic categories from case study data (using industry data from tags)
  const categories = useMemo(() => {
    const categoryCounts = new Map<string, number>();
    
    caseStudies.forEach((study: CaseStudy) => {
      // Get industry from tags[0] instead of category
      if (study.tags && study.tags.length > 0 && study.tags[0].trim()) {
        const industry = study.tags[0].trim();
        categoryCounts.set(industry, (categoryCounts.get(industry) || 0) + 1);
      }
    });
    
    return Array.from(categoryCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count) // Sort by count descending
      .slice(0, 10); // Limit to top 10 categories
  }, [caseStudies]);

  // Optimized image loading - only load on demand with limits
  const { data: caseStudyImages } = useQuery({
    queryKey: ['/api/case-studies/images-preview', caseStudies?.slice(0, 10).map(s => s.id)],
    queryFn: async () => {
      // Only load images for first 10 case studies to improve performance
      const limitedStudies = caseStudies?.slice(0, 10) || [];
      const promises = limitedStudies.map(async (study) => {
        try {
          const response = await fetch(`/api/case-studies/${study.id}/extracted-images`);
          if (response.ok) {
            const images = await response.json();
            return { caseStudyId: study.id, images: images.slice(0, 1) }; // Only first image with imageData field
          }
        } catch (error) {
          // Silently handle missing images
        }
        return { caseStudyId: study.id, images: [] };
      });
      return Promise.all(promises);
    },
    enabled: !!caseStudies?.length,
    staleTime: 10 * 60 * 1000 // Cache images for 10 minutes
  });

  const getCaseStudyImage = (id: number) => {
    // First try to get stored thumbnail from case study
    const study = caseStudies?.find(s => s.id === id);
    if (study?.thumbnail && study.thumbnail.trim()) {
      return study.thumbnail;
    }
    
    // Then try to get extracted images using imageData field
    const imageData = caseStudyImages?.find(data => data.caseStudyId === id);
    if (imageData?.images?.length && imageData.images.length > 0) {
      // Use imageData field instead of dataUrl for proper extracted image access
      return imageData.images[0]?.imageData || imageData.images[0]?.dataUrl;
    }
    
    // Only trigger thumbnail generation if we haven't already tried recently
    const lastAttempt = thumbnailGenerationAttempts.current.get(id);
    const now = Date.now();
    if (study && !study.thumbnail && (!lastAttempt || now - lastAttempt > 30000)) { // 30 second cooldown
      thumbnailGenerationAttempts.current.set(id, now);
      generateThumbnailForCaseStudy(id, false); // Don't show feedback for background generation
    }
    
    // If no preview exists, trigger preview generation in background
    if (study && !study.preview) {
      generatePreviewForCaseStudy(id);
    }
    
    // Create colorful document icon thumbnail as fallback
    const colors = [
      ['#667eea', '#764ba2'], // Blue to purple
      ['#f093fb', '#f5576c'], // Pink to coral
      ['#4facfe', '#00f2fe'], // Blue to cyan
      ['#43e97b', '#38f9d7'], // Green to teal
      ['#fa709a', '#fee140'], // Pink to yellow
      ['#a8edea', '#fed6e3'], // Mint to pink
      ['#ffecd2', '#fcb69f'], // Cream to peach
      ['#667eea', '#764ba2'], // Purple gradient
      ['#ffebbf', '#f093fb'], // Yellow to pink
      ['#c1dfc4', '#deecdd']  // Light green gradient
    ];
    const [color1, color2] = colors[id % colors.length];
    
    const svg = `<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg-gradient-${id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${color1};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${color2};stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg-gradient-${id})" rx="16"/>
      <g transform="translate(160, 80)">
        <rect x="0" y="20" width="60" height="80" fill="rgba(255,255,255,0.9)" rx="4" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
        <polygon points="45,20 60,35 45,35" fill="rgba(255,255,255,0.5)"/>
        <line x1="45" y1="20" x2="45" y2="35" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>
        <line x1="45" y1="35" x2="60" y2="35" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>
        <line x1="8" y1="45" x2="45" y2="45" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-linecap="round"/>
        <line x1="8" y1="55" x2="40" y2="55" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-linecap="round"/>
        <line x1="8" y1="65" x2="45" y2="65" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-linecap="round"/>
        <line x1="8" y1="75" x2="35" y2="75" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-linecap="round"/>
        <line x1="8" y1="85" x2="42" y2="85" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-linecap="round"/>
      </g>
      <circle cx="80" cy="60" r="3" fill="rgba(255,255,255,0.3)"/>
      <circle cx="320" cy="80" r="4" fill="rgba(255,255,255,0.2)"/>
      <circle cx="350" cy="200" r="5" fill="rgba(255,255,255,0.25)"/>
      <circle cx="50" cy="220" r="3" fill="rgba(255,255,255,0.3)"/>
      <rect x="50" y="250" width="300" height="3" fill="rgba(255,255,255,0.4)" rx="1.5"/>
    </svg>`;
    
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  };

  return (
    <Layout>
      {/* Settings Dialog */}
      <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
            <DialogDescription>
              Customize your workspace appearance and preferences.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <ThemeSelector />
          </div>
        </DialogContent>
      </Dialog>
      
      <PageHeader title="Case Studies">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input 
              placeholder="Search case studies..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-20 w-64 focus:ring-gray-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-8 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
            <kbd className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
              ⌘K
            </kbd>
          </div>
        </div>
      </PageHeader>

      <MainContent className="px-6 py-6">
          {/* Action Buttons */}
          <div className="flex gap-4 mb-8">
            <UntitledButton
              color="tertiary"
              size="xl"
              className="flex-1 flex items-center gap-3 text-left h-auto"
            >
              <div className="w-8 h-8 bg-gray-50 rounded-md flex items-center justify-center">
                <FileText className="w-4 h-4 text-gray-600" />
              </div>
              <div>
                <div className="font-medium text-gray-900">Create a proposal</div>
                <div className="text-sm text-gray-500">Generate a proposal from project files</div>
              </div>
            </UntitledButton>
            <UntitledButton 
              onClick={() => setIsSetupModalOpen(true)}
              color="tertiary"
              size="xl"
              className="flex-1 flex items-center gap-3 text-left h-auto"
            >
              <div className="w-8 h-8 bg-gray-50 rounded-md flex items-center justify-center">
                <Edit3 className="w-4 h-4 text-gray-600" />
              </div>
              <div>
                <div className="font-medium text-gray-900">Create a case study</div>
                <div className="text-sm text-gray-500">Generate a case study from project files</div>
              </div>
            </UntitledButton>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map((category: { name: string; count: number }) => (
              <UntitledButton
                key={category.name}
                color="secondary"
                size="sm"
                variant={selectedCategory === category.name ? "solid" : "outline"}
                onClick={() => setSelectedCategory(selectedCategory === category.name ? "" : category.name)}
              >
                {category.name} {category.count}
              </UntitledButton>
            ))}
          </div>

          {/* Filter Controls */}
          <div className="flex items-center justify-between mb-6">
            {/* Left side - Search results indicator */}
            <div className="flex items-center">
              {(searchQuery || selectedCategory) && (
                <div className="text-sm text-gray-600">
                  {filteredCaseStudies.length} of {caseStudies.length} case studies
                  {searchQuery && ` matching "${searchQuery}"`}
                  {selectedCategory && ` in ${selectedCategory}`}
                </div>
              )}
            </div>
            
            {/* Center - Filter and Sort Controls */}
            <div className="flex items-center gap-4 text-[#7e55d6]">
                              <Button variant="link" className="text-[#7e55d6] p-0 hover:text-[#6b47c4]">
                Filter by industry
              </Button>
              <span className="text-gray-400">•</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-sm text-gray-600 bg-transparent border-none focus:outline-none cursor-pointer"
              >
                <option value="recent">Most recent</option>
                <option value="alphabetical">Alphabetical</option>
                <option value="author">By author</option>
              </select>
            </div>
            
            {/* Right side - Clear filters */}
            <div className="flex items-center">
              {(selectedCategory || searchQuery) && (
                <Button 
                  variant="link" 
                  className="text-gray-600 p-0 hover:text-gray-800 text-sm"
                  onClick={() => {
                    setSelectedCategory("");
                    setSearchQuery("");
                  }}
                >
                  Clear all filters
                </Button>
              )}
            </div>
          </div>

          {/* Case Studies Grid with Lazy Loading */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
            {visibleCaseStudies.map((caseStudy, index) => (
              <div 
                key={caseStudy.id} 
                className="w-full rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 group relative bg-white"
                ref={index === visibleCaseStudies.length - 1 ? lastCaseStudyElementRef : null}
              >
                {/* Image */}
                <Link href={`/case-study/${caseStudy.id}`}>
                  <div className="overflow-hidden h-72 rounded-xl">
                    <LazyImage
                      caseStudyId={caseStudy.id}
                      title={caseStudy.title}
                      onLoad={() => loadImageLazily(caseStudy.id)}
                    />
                  </div>
                </Link>
                
                {/* Content */}
                <div className="px-4 pb-6 mt-4">
                  {/* Subheading */}
                  <div className="text-sm mb-2 text-purple-600">
                    <span className="font-semibold">{caseStudy.author}</span> • {caseStudy.date}
                  </div>
                  
                  {/* Heading and icon */}
                  <h3 className="text-xl font-bold mb-2 flex items-center justify-between">
                    <Link href={`/case-study/${caseStudy.id}`} className="hover:underline">
                      {caseStudy.title}
                    </Link>
                    <svg 
                      className="w-4 h-4 text-muted-foreground ml-2" 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </h3>
                  
                  {/* Description */}
                  <p className="text-muted-foreground text-base mb-4 line-clamp-3">
                    {caseStudy.preview || "Professional case study with comprehensive analysis and insights"}
                  </p>
                  
                  {/* Industry Tag */}
                  <div className="flex flex-wrap gap-2">
                    {caseStudy.tags && caseStudy.tags.length > 0 && caseStudy.tags[0].trim() && (
                      <span 
                        className="px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-700 max-w-32 truncate"
                        title={caseStudy.tags[0]}
                      >
                        {caseStudy.tags[0].length > 20 
                          ? caseStudy.tags[0].substring(0, 20) + '...' 
                          : caseStudy.tags[0]
                        }
                      </span>
                    )}
                  </div>
                </div>
                
                {/* Dropdown menu - positioned absolutely */}
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-white/80 bg-white/60 backdrop-blur-sm">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={(e) => {
                        e.stopPropagation();
                        setLocation(`/case-study/${caseStudy.id}/edit`);
                      }}>
                        <Edit3 className="mr-2 h-4 w-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={(e) => {
                        e.stopPropagation();
                        generateThumbnailForCaseStudy(caseStudy.id, false);
                        toast({
                          title: "Updating thumbnail",
                          description: "Generating new thumbnail for this case study...",
                        });
                      }}>
                        <FileText className="mr-2 h-4 w-4" />
                        {uploadingThumbnail === caseStudy.id ? "Updating..." : "Update thumbnail"}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={(e) => {
                        e.stopPropagation();
                        const input = document.getElementById(`thumbnail-upload-${caseStudy.id}`) as HTMLInputElement;
                        input?.click();
                      }}>
                        <Cloud className="mr-2 h-4 w-4" />
                        Upload custom thumbnail
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={(e) => {
                        e.stopPropagation();
                        generatePreviewForCaseStudy(caseStudy.id);
                        toast({
                          title: "Updating description",
                          description: "Generating case-specific description...",
                        });
                      }}>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Update description
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={(e) => {
                        e.stopPropagation();
                        duplicateMutation.mutate(caseStudy.id);
                      }} disabled={duplicateMutation.isPending}>
                        <Copy className="mr-2 h-4 w-4" />
                        {duplicateMutation.isPending ? "Duplicating..." : "Duplicate"}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteDialogId(caseStudy.id);
                        }}
                        className="text-red-600 focus:text-red-600"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  {/* Hidden file input for thumbnail upload */}
                  <input
                    id={`thumbnail-upload-${caseStudy.id}`}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleThumbnailUpload(caseStudy.id, file);
                      }
                      e.target.value = '';
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Load More Indicator */}
          {visibleCount < sortedCaseStudies.length && (
            <div className="text-center py-8">
              <div className="text-gray-400 mb-2">Loading more case studies...</div>
              <div className="w-6 h-6 border-2 border-gray-300 border-t-purple-600 rounded-full animate-spin mx-auto"></div>
            </div>
          )}

          {/* Empty State */}
          {sortedCaseStudies.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-2">No case studies found</div>
              <div className="text-sm text-gray-500">Try adjusting your search or filter criteria</div>
            </div>
          )}
      </MainContent>
      
      {/* Setup Modal */}
      <CaseStudySetupModal 
        isOpen={isSetupModalOpen} 
        onClose={() => setIsSetupModalOpen(false)} 
      />
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogId !== null} onOpenChange={() => setDeleteDialogId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Case Study</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteDialogId ? sortedCaseStudies.find(cs => cs.id === deleteDialogId)?.title : ''}"? This action cannot be undone and will permanently remove all content, files, and associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteDialogId && deleteMutation.mutate(deleteDialogId)}
              disabled={deleteMutation.isPending}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete Permanently"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}
