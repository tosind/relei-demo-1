import { Link, useLocation } from "wouter";
import { 
  Folder, 
  Home, 
  Bookmark, 
  FileText,
  Settings,
  HelpCircle
} from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import logoImage from "@assets/ChatGPT Image Jul 27, 2025, 01_04_06 PM_1753635907309.png";

// Custom icon component for two horizontal rounded rectangles  
const CustomMenuIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="4" y="6" width="16" height="4" rx="2" ry="2" />
    <rect x="4" y="14" width="16" height="4" rx="2" ry="2" />
  </svg>
);

interface LeftSidebarProps {
  className?: string;
}

export default function LeftSidebar({ className = "" }: LeftSidebarProps) {
  const [location] = useLocation();

  // Logo component for the first navigation item
  const LogoIcon = ({ className }: { className?: string }) => (
    <img src={logoImage} alt="Logo" className={className} />
  );

  const navigationItems = [
    {
      icon: LogoIcon,
      href: "/",
      isActive: false,
      tooltip: "Home"
    },
    {
      icon: Home,
      href: "/",
      isActive: location === "/",
      tooltip: "Dashboard"
    },
    {
      icon: CustomMenuIcon,
      href: "#",
      isActive: false,
      tooltip: "Menu"
    },
    {
      icon: Bookmark,
      href: "/upload",
      isActive: location === "/upload",
      tooltip: "Upload"
    },
    {
      icon: FileText,
      href: "/documents",
      isActive: location === "/documents",
      tooltip: "Documents"
    }
  ];

  return (
    <div className={`w-16 bg-white flex flex-col items-center py-6 ${className}`}>
      {/* Top navigation items */}
      <div className="flex flex-col space-y-4 mb-auto">
        {navigationItems.map((item, index) => (
          <Button
            key={index}
            variant="ghost"
            size="sm"
            className={`w-10 h-10 p-0 rounded-lg transition-colors ${
              item.isActive 
                ? "bg-black text-white hover:bg-gray-800" 
                : "text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            }`}
            asChild={item.href !== "#"}
          >
            {item.href !== "#" ? (
              <Link href={item.href}>
                <item.icon className="w-5 h-5" />
              </Link>
            ) : (
              <div>
                <item.icon className="w-5 h-5" />
              </div>
            )}
          </Button>
        ))}
      </div>

      {/* Bottom section with profile and settings */}
      <div className="flex flex-col space-y-4 items-center">
        {/* Settings */}
        <Button
          variant="ghost"
          size="sm"
          className="w-8 h-8 p-0 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors"
          asChild
        >
          <Link href="/settings">
            <Settings className="w-4 h-4" />
          </Link>
        </Button>

        {/* Help */}
        <Button
          variant="ghost"
          size="sm"
          className="w-8 h-8 p-0 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors"
        >
          <HelpCircle className="w-4 h-4" />
        </Button>

        {/* Profile picture with online indicator */}
        <Button
          variant="ghost"
          size="sm"
          className="w-8 h-8 p-0 rounded-md hover:bg-gray-50 transition-colors"
          asChild
        >
          <Link href="/settings">
            <div className="relative">
              <Avatar className="w-8 h-8">
                <AvatarImage 
                  src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face" 
                  alt="Profile" 
                />
                <AvatarFallback className="bg-[#7e55d6] text-white text-xs">
                  U
                </AvatarFallback>
              </Avatar>
              {/* Green online indicator */}
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
            </div>
          </Link>
        </Button>
      </div>
    </div>
  );
}