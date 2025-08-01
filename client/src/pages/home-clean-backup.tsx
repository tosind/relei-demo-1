import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Home as HomeIcon, FolderOpen, User, Settings, Search, Plus, Filter } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import CaseStudySetupModal from "@/components/case-study-setup-modal";
import ThemeSelector from "@/components/theme-selector";
import type { CaseStudy } from "@shared/schema";

const categories = [
  { name: "Sustainability", count: 4 },
  { name: "Venture building", count: 6 },
  { name: "AI", count: 2 },
  { name: "Design systems", count: 9 },
  { name: "Customer journeys", count: 14 },
  { name: "Branding", count: 10 },
  { name: "Software development", count: 11 }
];

export default function Home() {
  const [, setLocation] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("recent");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSetupModalOpen, setIsSetupModalOpen] = useState(false);

  // Check for file IDs from upload page
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const fileIds = urlParams.get('fileIds');
    if (fileIds) {
      // Auto-open modal with upload files pre-selected
      setIsSetupModalOpen(true);
    }
  }, []);

  const { data: caseStudies = [], isLoading } = useQuery({
    queryKey: ['/api/case-studies']
  });

  const filteredCaseStudies = caseStudies.filter((study: CaseStudy) => {
    if (selectedCategory && study.category !== selectedCategory) {
      return false;
    }
    return true;
  });

  const sortedCaseStudies = [...filteredCaseStudies].sort((a: CaseStudy, b: CaseStudy) => {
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

  const getCaseStudyImage = (id: number) => {
    const images = [
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=400&h=250&fit=crop", // Tech/Medical
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=250&fit=crop", // Beer/Food
      "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=400&h=250&fit=crop", // Banking/Finance  
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=400&h=250&fit=crop", // Business/Presentation
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=250&fit=crop", // B2B/Manufacturing
      "https://images.unsplash.com/photo-1549924231-f129b911e442?w=400&h=250&fit=crop"  // Automotive/Future
    ];
    return images[(id - 1) % images.length];
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-16 bg-gray-900 flex flex-col items-center py-8 space-y-4">
        <div className="w-8 h-8 bg-white rounded flex items-center justify-center mb-4">
          <div className="w-3 h-3 bg-gray-900 rounded-sm"></div>
        </div>
        <nav className="flex flex-col space-y-2">
          <Button 
            variant="ghost" 
            size="icon" 
            className="w-10 h-10 rounded-lg bg-gray-800 text-white"
            title="Home"
          >
            <HomeIcon className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="w-10 h-10 rounded-lg hover:bg-gray-800 text-gray-400"
            onClick={() => setLocation("/upload")}
            title="Upload Files"
          >
            <FolderOpen className="w-4 h-4" />
          </Button>

          <Button 
            variant="ghost" 
            size="icon" 
            className="w-10 h-10 rounded-lg hover:bg-gray-800 text-gray-400"
            title="Profile"
          >
            <User className="w-4 h-4" />
          </Button>
          <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
            <DialogTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="w-10 h-10 rounded-lg hover:bg-gray-800 text-gray-400"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </DialogTrigger>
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
        </nav>
        <div className="flex-1"></div>
        <div className="w-7 h-7 rounded-lg overflow-hidden bg-gray-700">
          <img 
            src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=28&h=28&fit=crop&crop=face" 
            alt="Profile" 
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-8 py-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Case studies</h1>
              <p className="text-gray-600 mt-1">Manage and create compelling case studies</p>
            </div>
            <div className="flex items-center space-x-3">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setLocation("/upload")}
              >
                <FolderOpen className="w-4 h-4 mr-2" />
                Upload Files
              </Button>
              <Button 
                onClick={() => setIsSetupModalOpen(true)}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                New case study
              </Button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input placeholder="Search case studies..." className="pl-10" />
              </div>
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Filter by industry
              </Button>
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="recent">Most recent</option>
                <option value="alphabetical">Alphabetical</option>
                <option value="author">By author</option>
              </select>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex">
          {/* Categories Sidebar */}
          <div className="w-64 bg-white border-r border-gray-200 p-6">
            <h3 className="font-medium text-gray-700 mb-4">Categories</h3>
            <div className="space-y-2">
              <button
                onClick={() => setSelectedCategory("")}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  selectedCategory === "" ? "bg-purple-50 text-purple-700 font-medium" : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                All projects
              </button>
              {categories.map((category) => (
                <button
                  key={category.name}
                  onClick={() => setSelectedCategory(category.name)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between ${
                    selectedCategory === category.name ? "bg-purple-50 text-purple-700 font-medium" : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <span>{category.name}</span>
                  <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">
                    {category.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Case Studies Grid */}
          <div className="flex-1 p-8">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-gray-200 h-48 rounded-t-lg"></div>
                    <div className="bg-white p-4 rounded-b-lg border border-t-0">
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : sortedCaseStudies.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sortedCaseStudies.map((study: CaseStudy) => (
                  <Card 
                    key={study.id} 
                    className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow group"
                    onClick={() => setLocation(`/case-study/${study.id}`)}
                  >
                    <div className="h-48 overflow-hidden bg-gradient-to-br from-purple-100 to-blue-100">
                      <img 
                        src={getCaseStudyImage(study.id)} 
                        alt={study.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-gray-900 truncate flex-1 mr-2">
                          {study.title}
                        </h3>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">
                        by {study.author} • {study.date}
                      </p>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {study.tags?.slice(0, 2).map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {(study.tags?.length || 0) > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{(study.tags?.length || 0) - 2}
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No case studies found</h3>
                <p className="text-gray-600 mb-6">Get started by creating your first case study or uploading files.</p>
                <div className="flex items-center justify-center space-x-3">
                  <Button 
                    variant="outline"
                    onClick={() => setLocation("/upload")}
                  >
                    <FolderOpen className="w-4 h-4 mr-2" />
                    Upload Files
                  </Button>
                  <Button 
                    onClick={() => setIsSetupModalOpen(true)}
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    New case study
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Case Study Setup Modal */}
      <CaseStudySetupModal 
        isOpen={isSetupModalOpen}
        onClose={() => setIsSetupModalOpen(false)}
      />
    </div>
  );
}