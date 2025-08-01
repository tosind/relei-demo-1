"use client"

import { ChevronRight, Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLocation } from "wouter"

interface BreadcrumbNavProps {
  caseStudyTitle?: string;
}

export function BreadcrumbNav({ caseStudyTitle }: BreadcrumbNavProps) {
  const [, setLocation] = useLocation();

  return (
    <nav className="flex items-center gap-2 text-sm text-gray-600 mb-6">
      <Button 
        variant="ghost" 
        size="sm" 
        className="h-8 px-2"
        onClick={() => setLocation("/")}
      >
        <Home className="h-4 w-4" />
      </Button>
      <ChevronRight className="h-4 w-4" />
      <button 
        onClick={() => setLocation("/")}
        className="hover:text-gray-900 transition-colors"
      >
        Case studies
      </button>
      {caseStudyTitle && (
        <>
          <ChevronRight className="h-4 w-4" />
          <span className="text-gray-900 font-medium">{caseStudyTitle}</span>
        </>
      )}
    </nav>
  )
}