"use client"

import React, { useState, useEffect } from 'react'
import { 
  XIcon,
  Hash01Icon,
  Edit03Icon,
  Image01Icon,
  File01Icon,
  SquareIcon,
  Target01Icon,
  ZapIcon
} from '@untitledui-icons/react/line'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

interface AIAssistantSidebarProps {
  isOpen: boolean
  onClose: () => void
  extractedContent?: string
  caseStudyId?: number
}

export function AIAssistantSidebar({ isOpen, onClose, extractedContent, caseStudyId }: AIAssistantSidebarProps) {
  const [notes, setNotes] = useState('')
  const [suggestions, setSuggestions] = useState<Array<{icon: any; text: string}>>([])
  const [isLoadingTags, setIsLoadingTags] = useState(false)
  const [showTooltip, setShowTooltip] = useState(false)

  // Generate AI suggestions based on case study content
  const generateAISuggestions = async () => {
    if (!caseStudyId) return
    
    setIsLoadingTags(true)
    try {
      const response = await fetch('/api/ai/generate-topic-tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          content: extractedContent || '',
          caseStudyId 
        })
      })
      
      if (response.ok) {
        const data = await response.json()
        const aiSuggestions = data.tags?.slice(0, 4).map((tag: string, index: number) => ({
          icon: [ZapIcon, Image01Icon, Target01Icon, Edit03Icon][index % 4],
          text: tag
        })) || []
        setSuggestions(aiSuggestions)
      }
    } catch (error) {
      console.error('Error generating suggestions:', error)
      // Fallback suggestions with Untitled UI icons
      setSuggestions([
        { icon: ZapIcon, text: "0-1 product development" },
        { icon: Image01Icon, text: "Building in-house capabilities" },
        { icon: Target01Icon, text: "Finding product-market fit" },
        { icon: Edit03Icon, text: "Building a new brand identity" }
      ])
    } finally {
      setIsLoadingTags(false)
    }
  }

  useEffect(() => {
    if (isOpen && caseStudyId) {
      generateAISuggestions()
    }
  }, [isOpen, caseStudyId, extractedContent])

  const sidebarIcons = [
    { 
      icon: () => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 16V12M12 8H12.01M7.8 21H16.2C17.8802 21 18.7202 21 19.362 20.673C19.9265 20.3854 20.3854 19.9265 20.673 19.362C21 18.7202 21 17.8802 21 16.2V7.8C21 6.11984 21 5.27976 20.673 4.63803C20.3854 4.07354 19.9265 3.6146 19.362 3.32698C18.7202 3 17.8802 3 16.2 3H7.8C6.11984 3 5.27976 3 4.63803 3.32698C4.07354 3.6146 3.6146 4.07354 3.32698 4.63803C3 5.27976 3 6.11984 3 7.8V16.2C3 17.8802 3 18.7202 3.32698 19.362C3.6146 19.9265 4.07354 20.3854 4.63803 20.673C5.27976 21 6.11984 21 7.8 21Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ), 
      active: true 
    },
    { 
      icon: () => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M21 18L19.9999 19.094C19.4695 19.6741 18.7502 20 18.0002 20C17.2501 20 16.5308 19.6741 16.0004 19.094C15.4693 18.5151 14.75 18.1901 14.0002 18.1901C13.2504 18.1901 12.5312 18.5151 12 19.094M3.00003 20H4.67457C5.16376 20 5.40835 20 5.63852 19.9447C5.84259 19.8957 6.03768 19.8149 6.21663 19.7053C6.41846 19.5816 6.59141 19.4086 6.93732 19.0627L19.5001 6.49998C20.3285 5.67156 20.3285 4.32841 19.5001 3.49998C18.6716 2.67156 17.3285 2.67156 16.5001 3.49998L3.93729 16.0627C3.59139 16.4086 3.41843 16.5816 3.29475 16.7834C3.18509 16.9624 3.10428 17.1574 3.05529 17.3615C3.00003 17.5917 3.00003 17.8363 3.00003 18.3255V20Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ), 
      active: false 
    },
    { 
      icon: Image01Icon, 
      active: false 
    },
    { 
      icon: () => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14 2.26953V6.40007C14 6.96012 14 7.24015 14.109 7.45406C14.2049 7.64222 14.3578 7.7952 14.546 7.89108C14.7599 8.00007 15.0399 8.00007 15.6 8.00007H19.7305M16 13H8M16 17H8M10 9H8M14 2H8.8C7.11984 2 6.27976 2 5.63803 2.32698C5.07354 2.6146 4.6146 3.07354 4.32698 3.63803C4 4.27976 4 5.11984 4 6.8V17.2C4 18.8802 4 19.7202 4.32698 20.362C4.6146 20.9265 5.07354 21.3854 5.63803 21.673C6.27976 22 7.11984 22 8.8 22H15.2C16.8802 22 17.7202 22 18.362 21.673C18.9265 21.3854 19.3854 20.9265 19.673 20.362C20 19.7202 20 18.8802 20 17.2V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ), 
      active: false 
    },
  ]



  if (!isOpen) return null

  return (
    <div className="w-full sm:w-80 bg-gray-50 shadow-xl border-l border-gray-200 flex flex-shrink-0 h-full rounded-l-lg">
      {/* Force browser refresh with updated styling */}
      {/* Left Sidebar */}
      <div className="w-12 sm:w-16 bg-white border-r border-gray-200 flex flex-col items-center py-2 sm:py-4 space-y-2 sm:space-y-4 rounded-l-lg">
        {sidebarIcons.map((item, index) => (
          <button
            key={index}
            className={`p-3 rounded-lg transition-colors ${
              item.active ? "bg-gray-100 text-gray-900" : "text-gray-400 hover:text-gray-600 hover:bg-gray-50"
            }`}
          >
{React.createElement(item.icon, { className: "w-5 h-5" })}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col bg-white">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">AI writing assistant</h1>
            <p className="text-sm text-gray-500 mt-1">Refine the case study</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <XIcon className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-3 sm:p-6 space-y-4 sm:space-y-6">
          {/* Question */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-900">What is the story you want to tell?</span>
              <div className="relative">
                <button
                  onClick={() => setShowTooltip(!showTooltip)}
                  className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-gray-400">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
                
                {showTooltip && (
                  <div className="absolute top-8 right-0 w-48 sm:w-64 bg-gray-900 text-white text-xs rounded-lg p-2 sm:p-3 shadow-lg z-10">
                    <p className="mb-1 sm:mb-2">
                      <strong>AI Writing Assistant</strong>
                    </p>
                    <p className="mb-1 sm:mb-2 text-[10px] sm:text-xs">
                      Describe your case study narrative here. The AI will analyze your content and generate relevant suggestions below.
                    </p>
                    <p className="text-[10px] sm:text-xs">
                      Click any suggestion to auto-fill this text area and refine your story direction.
                    </p>
                    <div className="absolute -top-1 right-3 sm:right-4 w-2 h-2 bg-gray-900 rotate-45"></div>
                  </div>
                )}
              </div>
            </div>

            {/* Text Area */}
            <Textarea
              placeholder="Enter your notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[200px] resize-none border-gray-300 focus:border-purple-300 focus:ring-1 focus:ring-purple-100 text-sm placeholder:text-gray-400 bg-white shadow-sm"
            />
          </div>

          {/* AI-Generated Suggestions */}
          <div className="space-y-3">
            {isLoadingTags && (
              <div className="text-xs text-gray-500 mb-2">
                Generating AI suggestions from your content...
              </div>
            )}
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => setNotes(suggestion.text)}
                className="flex items-center gap-3 w-full p-2.5 text-left bg-white hover:bg-gray-50 rounded-lg transition-colors border border-gray-200 shadow-sm"
              >
                <div className="text-orange-500">
                  {React.createElement(suggestion.icon, { className: "w-4 h-4" })}
                </div>
                <span className="text-xs text-gray-700 font-medium">{suggestion.text}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 sm:gap-3 p-3 sm:p-6 border-t border-gray-100">
          <Button 
            variant="outline" 
            onClick={onClose}
            className="px-3 sm:px-6 text-xs sm:text-sm text-gray-600 border-gray-300 hover:bg-gray-50 bg-white"
            size="sm"
          >
            Cancel
          </Button>
          <Button 
            className="px-3 sm:px-6 text-xs sm:text-sm bg-purple-600 hover:bg-purple-700 text-white border-0 shadow-sm"
            size="sm"
            onClick={() => {
              console.log('Applied notes:', notes, 'Selected suggestions:', suggestions)
              onClose()
            }}
          >
            Apply
          </Button>
        </div>
      </div>
    </div>
  )
}