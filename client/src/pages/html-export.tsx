"use client";

import React, { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { extractHtmlFromContent, extractCaseStudySections } from "@/lib/content-utils";
import {
  Home,
  ChevronRight,
  Eye,
  X,
  ChevronLeft,
  Code,
  Copy,
  Download
} from 'lucide-react';
import type { CaseStudy } from "@shared/schema";
import { useDebouncedCallback } from 'use-debounce';

interface ContentBlock {
  id: string;
  type: 'text' | 'image' | 'heading' | 'list' | 'columns';
  content: string;
  styles?: {
    fontSize?: string;
    fontWeight?: string;
    fontStyle?: string;
    textDecoration?: string;
    textAlign?: 'left' | 'center' | 'right';
    color?: string;
    backgroundColor?: string;
    fontFamily?: string;
    marginTop?: string;
    marginBottom?: string;
    listType?: 'bullet' | 'numbered';
    columnCount?: number;
    maxHeight?: string;
    width?: string;
  };
}

interface StructuredSection {
  id: string;
  type: 'challenge' | 'approach' | 'solution' | 'results' | 'learnings';
  title: string;
  blocks: ContentBlock[];
  placeholder: string;
}

const STRUCTURED_SECTIONS: StructuredSection[] = [
  {
    id: 'challenge',
    type: 'challenge',
    title: 'Challenge',
    blocks: [{ id: 'challenge-text-1', type: 'text', content: '' }],
    placeholder: 'Describe the main problem, challenge, or opportunity that needed to be addressed...'
  },
  {
    id: 'approach',
    type: 'approach',
    title: 'Approach',
    blocks: [{ id: 'approach-text-1', type: 'text', content: '' }],
    placeholder: 'Explain the methodology, strategy, or approach taken to solve the problem...'
  },
  {
    id: 'solution',
    type: 'solution',
    title: 'Solution',
    blocks: [{ id: 'solution-text-1', type: 'text', content: '' }],
    placeholder: 'Detail the specific solution that was implemented...'
  },
  {
    id: 'results',
    type: 'results',
    title: 'Results & Impact',
    blocks: [{ id: 'results-text-1', type: 'text', content: '' }],
    placeholder: 'Describe the measurable outcomes and business impact...'
  },
  {
    id: 'learnings',
    type: 'learnings',
    title: 'Key Learnings',
    blocks: [{ id: 'learnings-text-1', type: 'text', content: '' }],
    placeholder: 'Share insights and lessons learned from the project...'
  }
];

// Theme definitions
interface Theme {
  id: string;
  name: string;
  description: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  style: string;
}

const THEMES: Theme[] = [
  {
    id: 'professional',
    name: 'Professional Business',
    description: 'Clean, corporate design with gradient backgrounds',
    colors: {
      primary: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      secondary: 'linear-gradient(135deg, #7e55d6 0%, #6b47c4 100%)',
      accent: '#7e55d6',
      background: '#ffffff',
      text: '#1a202c'
    },
    fonts: {
      heading: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      body: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    },
    style: 'business'
  },
  {
    id: 'creative',
    name: 'Creative Agency',
    description: 'Modern, artistic design with dynamic animations',
    colors: {
      primary: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      secondary: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      accent: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      background: '#f8fafc',
      text: '#333333'
    },
    fonts: {
      heading: "'Playfair Display', serif",
      body: "'Inter', sans-serif"
    },
    style: 'creative'
  },
  {
    id: 'tech',
    name: 'Tech Startup',
    description: 'Futuristic design with neon effects and dark theme',
    colors: {
      primary: 'linear-gradient(135deg, #0c0c0c 0%, #1a1a2e 25%, #16213e 50%, #0f3460 75%, #533483 100%)',
      secondary: 'linear-gradient(45deg, #00f5ff, #8a2be2, #ff1493)',
      accent: '#00f5ff',
      background: '#0c0c0c',
      text: '#ffffff'
    },
    fonts: {
      heading: "'Inter', sans-serif",
      body: "'Inter', sans-serif"
    },
    style: 'tech'
  }
];

export default function HtmlExport() {
  const [, params] = useRoute("/case-study/:id/html");
  const caseStudyId = params?.id;
  const [htmlContent, setHtmlContent] = useState<string>("");
  const [isRawMode, setIsRawMode] = useState(false);
  const [sections, setSections] = useState<StructuredSection[]>(STRUCTURED_SECTIONS);
  const [selectedTheme, setSelectedTheme] = useState<string>('professional');
  const { toast } = useToast();

  // Fetch extracted images
  const { data: extractedImages = [] } = useQuery({
    queryKey: ['/api/case-studies', caseStudyId, 'extracted-images'],
    queryFn: () => apiRequest(`/api/case-studies/${caseStudyId}/extracted-images`),
    enabled: !!caseStudyId,
  });

  const { data: caseStudy, isLoading } = useQuery({
    queryKey: ["case-study", caseStudyId],
    queryFn: () => apiRequest(`/api/case-studies/${caseStudyId}`),
    enabled: !!caseStudyId,
  });

  // Load existing content when case study loads
  useEffect(() => {
    if (caseStudy?.content?.sections) {
      const existingSections = [...STRUCTURED_SECTIONS];
      
      caseStudy.content.sections.forEach((section: any) => {
        const matchingSection = existingSections.find(s => s.id === section.id);
        if (matchingSection) {
          if (section.blocks && Array.isArray(section.blocks)) {
            // Use blocks directly if available (new structured format)
            matchingSection.blocks = section.blocks.map((block: any) => ({
              id: block.id || `${section.id}-${block.type}-${Date.now()}`,
              type: block.type || 'text',
              content: block.content || '',
              styles: block.styles || {}
            }));
          } else if (section.content) {
            try {
              // Try to parse as blocks
              const blocks = JSON.parse(section.content);
              if (Array.isArray(blocks)) {
                matchingSection.blocks = blocks.map((block: any) => ({
                  id: block.id || `${section.id}-${block.type}-${Date.now()}`,
                  type: block.type || 'text',
                  content: block.content || '',
                  styles: block.styles || {}
                }));
              } else {
                // Fallback to text block
                matchingSection.blocks = [{ 
                  id: `${section.id}-text-1`, 
                  type: 'text', 
                  content: section.content,
                  styles: {}
                }];
              }
            } catch {
              // Fallback to text block
              matchingSection.blocks = [{ 
                id: `${section.id}-text-1`, 
                type: 'text', 
                content: section.content,
                styles: {}
              }];
            }
          }
        }
      });
      
      setSections(existingSections);
      
      // Generate HTML from the loaded content
      setTimeout(() => {
        generateHtmlFromStructuredContent();
      }, 100);
    }
  }, [caseStudy]);

  // Generate CSS for selected theme
  const generateThemeCSS = (theme: Theme) => {
    const themeConfig = THEMES.find(t => t.id === theme.id) || THEMES[0];
    
    if (themeConfig.style === 'professional') {
      return `
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: ${themeConfig.fonts.body};
            line-height: 1.7;
            color: ${themeConfig.colors.text};
            background: ${themeConfig.colors.primary};
            min-height: 100vh;
        }
        
        .container {
            max-width: 1000px;
            margin: 0 auto;
            background: white;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
            border-radius: 16px;
            overflow: hidden;
            margin-top: 40px;
            margin-bottom: 40px;
        }
        
        .header {
            background: ${themeConfig.colors.secondary};
            color: white;
            padding: 60px 40px;
            text-align: center;
            position: relative;
            overflow: hidden;
        }
        
        .header::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="50" cy="50" r="1" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
            opacity: 0.3;
        }
        
        .header-content {
            position: relative;
            z-index: 1;
        }
        
        h1 {
            font-family: ${themeConfig.fonts.heading};
            font-size: 3.5rem;
            font-weight: 800;
            margin-bottom: 20px;
            text-shadow: 0 2px 4px rgba(0,0,0,0.3);
            letter-spacing: -0.02em;
        }
        
        .subtitle {
            font-size: 1.2rem;
            opacity: 0.9;
            font-weight: 400;
            margin-bottom: 30px;
        }
        
        .meta {
            display: flex;
            justify-content: center;
            gap: 30px;
            font-size: 0.9rem;
            opacity: 0.8;
        }
        
        .content {
            padding: 60px 40px;
        }
        
        .section {
            margin-bottom: 60px;
            padding: 40px;
            background: ${themeConfig.colors.background === '#ffffff' ? '#f8fafc' : 'rgba(255,255,255,0.1)'};
            border-radius: 12px;
            border-left: 6px solid ${themeConfig.colors.accent};
            position: relative;
            transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        
        .section:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(0,0,0,0.1);
        }
        
        h2 {
            font-family: ${themeConfig.fonts.heading};
            font-size: 2.2rem;
            font-weight: 700;
            color: ${themeConfig.colors.text};
            margin-bottom: 30px;
            position: relative;
            padding-bottom: 15px;
        }
        
        h2::after {
            content: '';
            position: absolute;
            bottom: 0;
            left: 0;
            width: 60px;
            height: 4px;
            background: ${themeConfig.colors.secondary};
            border-radius: 2px;
        }
        
        p {
            margin-bottom: 20px;
            font-size: 1.1rem;
            color: ${themeConfig.colors.text === '#ffffff' ? '#e2e8f0' : '#4a5568'};
            line-height: 1.8;
        }
        
        .section-image img {
            max-width: 100%;
            height: auto;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.15);
            transition: transform 0.3s ease;
        }
        
        .section-image img:hover {
            transform: scale(1.02);
        }
        
        .footer {
            background: #1a202c;
            color: white;
            padding: 40px;
            text-align: center;
        }
        
        @media (max-width: 768px) {
            .container {
                margin: 20px;
                border-radius: 12px;
            }
            
            .header {
                padding: 40px 20px;
            }
            
            h1 {
                font-size: 2.5rem;
            }
            
            .content {
                padding: 40px 20px;
            }
            
            .section {
                padding: 30px 20px;
            }
            
            .meta {
                flex-direction: column;
                gap: 10px;
            }
        }
      `;
    } else if (themeConfig.style === 'creative') {
      return `
        :root {
            --primary-gradient: ${themeConfig.colors.primary};
            --secondary-gradient: ${themeConfig.colors.secondary};
            --accent-gradient: ${themeConfig.colors.accent};
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: ${themeConfig.fonts.body};
            line-height: 1.6;
            color: ${themeConfig.colors.text};
            overflow-x: hidden;
            background: ${themeConfig.colors.background};
        }

        .slide {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            padding: 4rem;
        }

        .slide-content {
            max-width: 1200px;
            width: 100%;
            z-index: 2;
            position: relative;
        }

        .gradient-text {
            background: var(--primary-gradient);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }

        .floating-element {
            position: absolute;
            animation: float 6s ease-in-out infinite;
        }

        @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(5deg); }
        }

        .slide-animate {
            opacity: 0;
            transform: translateY(30px);
            animation: slideUp 0.8s ease-out forwards;
        }

        @keyframes slideUp {
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .creative-card {
            background: white;
            border-radius: 20px;
            padding: 2rem;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
            transform: perspective(1000px) rotateX(5deg);
            transition: all 0.3s ease;
            margin: 2rem 0;
        }

        .creative-card:hover {
            transform: perspective(1000px) rotateX(0deg) translateY(-10px);
            box-shadow: 0 30px 60px rgba(0,0,0,0.15);
        }

        .hero-title {
            font-family: ${themeConfig.fonts.heading};
            font-size: 4rem;
            font-weight: 700;
            line-height: 1.1;
        }

        .section-title {
            font-family: ${themeConfig.fonts.heading};
            font-size: 3rem;
            font-weight: 600;
            margin-bottom: 2rem;
        }

        .container {
            background: transparent;
            box-shadow: none;
            margin: 0;
            border-radius: 0;
        }

        .header {
            background: var(--primary-gradient);
            color: white;
            padding: 60px 40px;
            text-align: center;
            position: relative;
            overflow: hidden;
        }

        .content {
            padding: 0;
        }

        .section {
            padding: 4rem;
            margin-bottom: 0;
            border-radius: 0;
            border-left: none;
            background: ${themeConfig.colors.background};
        }

        .section:nth-child(even) {
            background: var(--secondary-gradient);
            color: white;
        }

        h1 {
            font-family: ${themeConfig.fonts.heading};
            font-size: 4rem;
            font-weight: 700;
            margin-bottom: 20px;
        }

        h2 {
            font-family: ${themeConfig.fonts.heading};
            font-size: 3rem;
            font-weight: 600;
            margin-bottom: 2rem;
        }

        h2::after {
            display: none;
        }

        @media (max-width: 768px) {
            .slide { padding: 2rem; }
            .hero-title { font-size: 2.5rem; }
            .section-title { font-size: 2rem; }
        }
      `;
    } else if (themeConfig.style === 'tech') {
      return `
        * {
            font-family: ${themeConfig.fonts.body};
        }
        
        body {
            background: ${themeConfig.colors.primary};
            min-height: 100vh;
            color: ${themeConfig.colors.text};
        }
        
        .neon-border {
            border: 2px solid transparent;
            background: linear-gradient(45deg, #00f5ff, #8a2be2, #ff1493, #00ff00) border-box;
            border-radius: 12px;
            position: relative;
        }
        
        .neon-glow {
            box-shadow: 
                0 0 20px rgba(0, 245, 255, 0.3),
                0 0 40px rgba(138, 43, 226, 0.2),
                0 0 60px rgba(255, 20, 147, 0.1);
        }
        
        .slide-section {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 2rem;
            position: relative;
        }
        
        .gradient-text {
            background: ${themeConfig.colors.secondary};
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }
        
        .card-gradient {
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .grid-pattern {
            background-image: 
                linear-gradient(rgba(0, 245, 255, 0.1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(0, 245, 255, 0.1) 1px, transparent 1px);
            background-size: 50px 50px;
        }
        
        .container {
            background: transparent;
            box-shadow: none;
            margin: 0;
            border-radius: 0;
            max-width: none;
        }

        .header {
            background: transparent;
            padding: 60px 40px;
            text-align: center;
        }

        .content {
            padding: 0;
        }

        .section {
            padding: 4rem;
            margin-bottom: 0;
            border-radius: 0;
            border-left: none;
            background: transparent;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .section-content {
            max-width: 1200px;
            width: 100%;
        }

        h1 {
            font-size: 4rem;
            font-weight: 700;
            margin-bottom: 20px;
            background: ${themeConfig.colors.secondary};
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }

        h2 {
            font-size: 3rem;
            font-weight: 600;
            margin-bottom: 2rem;
            background: ${themeConfig.colors.secondary};
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }

        h2::after {
            display: none;
        }

        .tech-card {
            background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 12px;
            padding: 2rem;
            margin: 1rem 0;
            box-shadow: 
                0 0 20px rgba(0, 245, 255, 0.3),
                0 0 40px rgba(138, 43, 226, 0.2);
        }

        .footer {
            background: rgba(0, 0, 0, 0.8);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.1);
        }
      `;
    }
    
    return '';
  };

  // Generate HTML from structured content
  const generateHtmlFromStructuredContent = () => {
    if (!caseStudy) return '';
    
    console.log('🖼️ HTML Export - Raw extracted images:', extractedImages);
    console.log('🖼️ HTML Export - Extracted images length:', extractedImages.length);
    
    const currentTheme = THEMES.find(t => t.id === selectedTheme) || THEMES[0];
    
    // Filter and prepare images
    const filteredImages = extractedImages.filter((img: any) => {
      console.log('🖼️ HTML Export - Processing image:', {
        id: img.id,
        hasImageData: !!img.imageData,
        analysis: img.analysis,
        format: img.format,
        imageDataLength: img.imageData ? img.imageData.length : 0,
        imageDataStart: img.imageData ? img.imageData.substring(0, 50) + '...' : 'No data'
      });
      
      if (!img.imageData) {
        console.log('❌ Image filtered out: No imageData');
        return false;
      }
      
      const analysis = img.analysis || '';
      const isLogo = analysis.toLowerCase().includes('logo') ||
                    analysis.toLowerCase().includes('brand') ||
                    analysis.toLowerCase().includes('icon') ||
                    analysis.toLowerCase().includes('symbol');
                    
      if (isLogo) {
        console.log('❌ Image filtered out: Detected as logo/brand');
        return false;
      }
      
      if (!analysis || analysis.length <= 10) {
        console.log('❌ Image filtered out: Analysis too short or missing');
        return false;
      }
      
      console.log('✅ Image included in filtered list');
      return true;
    });
    
    console.log('🖼️ HTML Export - Filtered images count:', filteredImages.length);
    console.log('🖼️ HTML Export - Filtered images:', filteredImages.map(img => ({
      id: img.id,
      analysis: img.analysis,
      format: img.format,
      hasData: !!img.imageData
    })));
    
    // Generate HTML content for each section from the state
    const sectionsHtml = sections.map((section, sectionIndex) => {
      const sectionHtml = section.blocks.map(block => {
        if (block.type === 'heading') {
          return `<h3>${block.content}</h3>`;
        } else if (block.type === 'text') {
          return `<p>${block.content}</p>`;
        } else if (block.type === 'image') {
          return `<img src="${block.content}" alt="Case study image" style="max-width: 100%; height: auto; margin: 20px 0;" />`;
        } else if (block.type === 'list') {
          const listType = block.styles?.listType === 'numbered' ? 'ol' : 'ul';
          const items = block.content.split('\n').filter((item: string) => item.trim());
          const listItems = items.map((item: string) => `<li>${item.trim()}</li>`).join('');
          return `<${listType}>${listItems}</${listType}>`;
        }
        return '';
      }).join('');
      
      // Add relevant image to section if available
      let sectionImageHtml = '';
      if (filteredImages[sectionIndex]) {
        const img = filteredImages[sectionIndex];
        const imageUrl = img.imageData.startsWith('data:') ? 
          img.imageData : 
          `data:image/${img.format || 'png'};base64,${img.imageData}`;
        sectionImageHtml = `
          <div class="section-image">
            <img src="${imageUrl}" alt="${img.analysis || 'Case study image'}" />
            ${img.analysis ? `<p class="image-caption">${img.analysis}</p>` : ''}
          </div>
        `;
      }
      
      return `
        <div class="section">
          <h2>${section.title}</h2>
          ${sectionHtml}
          ${sectionImageHtml}
        </div>
      `;
    }).join('');
    
    // Add hero image if available
    let heroImageHtml = '';
    if (filteredImages.length > 0) {
      const heroImg = filteredImages[0];
      const heroImageUrl = heroImg.imageData.startsWith('data:') ? 
        heroImg.imageData : 
        `data:image/${heroImg.format || 'png'};base64,${heroImg.imageData}`;
      heroImageHtml = `
        <div class="hero-image">
          <img src="${heroImageUrl}" alt="${heroImg.analysis || 'Case study hero image'}" />
        </div>
      `;
    }
    
    // Generate font links based on theme
    const fontLinks = currentTheme.style === 'creative' 
      ? `<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Playfair+Display:wght@400;500;600;700&display=swap" rel="stylesheet">`
      : `<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">`;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${caseStudy?.title || 'Case Study'} - ${currentTheme.name}</title>
    ${fontLinks}
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css">
    <style>
        ${generateThemeCSS(currentTheme)}
        
        .hero-image {
            margin: 40px 0;
            text-align: center;
        }
        
        .hero-image img {
            max-width: 100%;
            height: auto;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        }
        
        .image-caption {
            margin-top: 15px;
            font-size: 0.9rem;
            color: #718096;
            font-style: italic;
            text-align: center;
        }
        
        ul, ol {
            margin: 20px 0;
            padding-left: 30px;
        }
        
        li {
            margin-bottom: 10px;
            font-size: 1.1rem;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="header-content">
                <h1>${caseStudy?.title || 'Case Study'}</h1>
                <p class="subtitle">Professional Case Study Analysis</p>
                <div class="meta">
                    ${caseStudy?.author ? `<span>By ${caseStudy.author}</span>` : ''}
                    ${caseStudy?.date ? `<span>${new Date(caseStudy.date).toLocaleDateString()}</span>` : ''}
                    <span>Generated with AI-Powered Analysis</span>
                </div>
            </div>
        </div>
        
        <div class="content">
            ${heroImageHtml}
            ${sectionsHtml}
        </div>
        
        <div class="footer">
            <p>Generated on <span class="highlight">${new Date().toLocaleDateString()}</span> | 
               <span class="highlight">${caseStudy?.title || 'Case Study'}</span> Professional Export</p>
        </div>
    </div>
</body>
</html>`;

    return html;
  };

  // Update HTML content when sections or theme change
  useEffect(() => {
    if (caseStudy && sections.length > 0) {
      const generatedHtml = generateHtmlFromStructuredContent();
      setHtmlContent(generatedHtml);
    }
  }, [sections, caseStudy, selectedTheme]);

  const copyHtml = async () => {
    try {
      await navigator.clipboard.writeText(htmlContent);
      toast({
        title: "Copied!",
        description: "HTML content copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy HTML content",
        variant: "destructive"
      });
    }
  };

  const downloadHtml = () => {
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${caseStudy?.title || 'case-study'}-export.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Downloaded!",
      description: "HTML file downloaded successfully",
    });
  };



  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7e55d6] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading case study...</p>
        </div>
      </div>
    );
  }

  if (!caseStudy) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <X className="w-6 h-6 text-red-500" />
          </div>
          <p className="text-gray-600">Case study not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => window.history.back()}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft className="h-5 w-5 text-gray-600" />
              </button>
              
              <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
                <button className="flex items-center gap-1 hover:text-foreground transition-colors">
                  <Home className="h-4 w-4" />
                </button>
                <ChevronRight className="h-3 w-3" />
                <span className="text-foreground font-medium">HTML Export</span>
              </nav>
            </div>

            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsRawMode(!isRawMode)}
              >
                {isRawMode ? <Eye className="h-4 w-4" /> : <Code className="h-4 w-4" />}
                {isRawMode ? "Back to Preview" : "View Raw Code"}
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={copyHtml}
              >
                <Copy className="h-4 w-4" />
                Copy
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={downloadHtml}
              >
                <Download className="h-4 w-4" />
                Download
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Theme Selector */}
        <div className="bg-white rounded-lg shadow-sm border mb-6">
          <div className="p-4 border-b">
            <h2 className="text-lg font-semibold">Theme Selection</h2>
            <p className="text-sm text-gray-600">
              Choose a visual theme for your HTML export. Each theme has distinct styling for different professional contexts.
            </p>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {THEMES.map((theme) => (
                <div
                  key={theme.style}
                  className={`relative p-4 border-2 rounded-lg cursor-pointer transition-all hover:shadow-md ${
                    selectedTheme === theme.style
                      ? 'border-[#7e55d6] bg-[#7e55d6]/5 shadow-lg'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedTheme(theme.style)}
                >
                  {selectedTheme === theme.style && (
                    <div className="absolute top-2 right-2">
                      <div className="w-4 h-4 bg-[#7e55d6] rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      </div>
                    </div>
                  )}
                  
                  <div className="space-y-3">
                    <h3 className="font-semibold text-gray-900">{theme.name}</h3>
                    <p className="text-sm text-gray-600">{theme.description}</p>
                    
                    {/* Theme Preview */}
                    <div className="mt-3 p-3 border rounded-md bg-gray-50">
                      <div 
                        className="text-xs font-medium mb-1"
                        style={{ 
                          color: theme.id === 'corporate' ? '#1a365d' : theme.id === 'creative' ? '#2d3748' : '#0f172a',
                          fontFamily: theme.id === 'creative' ? '"Playfair Display", serif' : '"Inter", sans-serif'
                        }}
                      >
                        Sample Title
                      </div>
                      <div 
                        className="text-xs mb-2"
                        style={{ 
                          color: theme.id === 'corporate' ? '#4a5568' : theme.id === 'creative' ? '#4a5568' : '#64748b'
                        }}
                      >
                        Sample content text with professional styling
                      </div>
                      <div 
                        className="h-1 rounded"
                        style={{ 
                          backgroundColor: theme.id === 'corporate' ? '#2b6cb0' : theme.id === 'creative' ? '#d69e2e' : '#7c3aed'
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* HTML Preview/Raw Code */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-4 border-b">
            <h2 className="text-lg font-semibold">
              {isRawMode ? "Raw HTML Code" : "Professional HTML Preview"}
            </h2>
            <p className="text-sm text-gray-600">
              {isRawMode ? "Edit the raw HTML code directly. Click 'Back to Preview' to return to the visual preview." : "Preview the professionally styled HTML export with images and enhanced design"}
            </p>
          </div>
            
            <div className="p-4">
              {isRawMode ? (
                <Textarea
                  value={htmlContent}
                  onChange={(e) => setHtmlContent(e.target.value)}
                  className="min-h-[600px] font-mono text-sm"
                  placeholder="HTML content will appear here..."
                />
              ) : (
                <div 
                  className="min-h-[600px] border rounded-lg p-4 overflow-auto"
                  dangerouslySetInnerHTML={{ __html: htmlContent }}
                />
              )}
            </div>
          </div>
        </div>
    </div>
  );
}
