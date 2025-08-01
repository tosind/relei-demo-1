export interface CaseStudyTemplate {
  id: string;
  name: string;
  description: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    textSecondary: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  layout: {
    style: 'modern' | 'professional' | 'creative';
    spacing: 'compact' | 'normal' | 'spacious';
  };
  visuals: {
    headerPattern: 'gradient' | 'geometric' | 'subtle' | 'bold';
    iconStyle: 'filled' | 'outlined' | 'duotone';
    backgroundElements: boolean;
    borderStyle: 'rounded' | 'sharp' | 'mixed';
    shadowStyle: 'minimal' | 'elevated' | 'dramatic';
  };
  preview: string;
}

export const defaultTemplates: CaseStudyTemplate[] = [
  {
    id: 'blue-modern',
    name: 'Blue Modern Business',
    description: 'Clean, professional blue theme with geometric elements and corporate styling',
    colors: {
      primary: '#1e40af', // Blue 700
      secondary: '#3b82f6', // Blue 500
      accent: '#60a5fa', // Blue 400
      background: '#f8fafc', // Slate 50
      text: '#1e293b', // Slate 800
      textSecondary: '#64748b', // Slate 500
    },
    fonts: {
      heading: 'Inter',
      body: 'Inter',
    },
    layout: {
      style: 'modern',
      spacing: 'normal',
    },
    visuals: {
      headerPattern: 'geometric',
      iconStyle: 'filled',
      backgroundElements: true,
      borderStyle: 'rounded',
      shadowStyle: 'elevated',
    },
    preview: '/api/templates/blue-modern/preview.png',
  },
  {
    id: 'green-black-modern',
    name: 'Green & Black Modern',
    description: 'Bold, contemporary design with dynamic green accents and striking dark elements',
    colors: {
      primary: '#059669', // Emerald 600
      secondary: '#10b981', // Emerald 500
      accent: '#34d399', // Emerald 400
      background: '#f9fafb', // Gray 50
      text: '#111827', // Gray 900
      textSecondary: '#6b7280', // Gray 500
    },
    fonts: {
      heading: 'Inter',
      body: 'Inter',
    },
    layout: {
      style: 'modern',
      spacing: 'normal',
    },
    visuals: {
      headerPattern: 'bold',
      iconStyle: 'duotone',
      backgroundElements: true,
      borderStyle: 'mixed',
      shadowStyle: 'dramatic',
    },
    preview: '/api/templates/green-black-modern/preview.png',
  },
  {
    id: 'business-professional',
    name: 'Business Professional',
    description: 'Traditional, trustworthy design with elegant patterns and formal business styling',
    colors: {
      primary: '#374151', // Gray 700
      secondary: '#6b7280', // Gray 500
      accent: '#f59e0b', // Amber 500
      background: '#ffffff', // White
      text: '#111827', // Gray 900
      textSecondary: '#6b7280', // Gray 500
    },
    fonts: {
      heading: 'Inter',
      body: 'Inter',
    },
    layout: {
      style: 'professional',
      spacing: 'spacious',
    },
    visuals: {
      headerPattern: 'subtle',
      iconStyle: 'outlined',
      backgroundElements: false,
      borderStyle: 'sharp',
      shadowStyle: 'minimal',
    },
    preview: '/api/templates/business-professional/preview.png',
  },
];

export function getTemplateById(id: string): CaseStudyTemplate | undefined {
  return defaultTemplates.find(template => template.id === id);
}

export function generateTemplateCSS(template: CaseStudyTemplate): string {
  return `
    :root {
      --template-primary: ${template.colors.primary};
      --template-secondary: ${template.colors.secondary};
      --template-accent: ${template.colors.accent};
      --template-background: ${template.colors.background};
      --template-text: ${template.colors.text};
      --template-text-secondary: ${template.colors.textSecondary};
      --template-font-heading: ${template.fonts.heading};
      --template-font-body: ${template.fonts.body};
    }
    
    .template-${template.id} {
      background-color: var(--template-background);
      color: var(--template-text);
      font-family: var(--template-font-body);
    }
    
    .template-${template.id} h1,
    .template-${template.id} h2,
    .template-${template.id} h3,
    .template-${template.id} h4,
    .template-${template.id} h5,
    .template-${template.id} h6 {
      font-family: var(--template-font-heading);
      color: var(--template-primary);
    }
    
    .template-${template.id} .primary-bg {
      background-color: var(--template-primary);
      color: white;
    }
    
    .template-${template.id} .secondary-bg {
      background-color: var(--template-secondary);
      color: white;
    }
    
    .template-${template.id} .accent-bg {
      background-color: var(--template-accent);
      color: var(--template-text);
    }
    
    .template-${template.id} .primary-text {
      color: var(--template-primary);
    }
    
    .template-${template.id} .secondary-text {
      color: var(--template-secondary);
    }
    
    .template-${template.id} .accent-text {
      color: var(--template-accent);
    }
    
    .template-${template.id} .border-primary {
      border-color: var(--template-primary);
    }
    
    .template-${template.id} .border-secondary {
      border-color: var(--template-secondary);
    }
    
    .template-${template.id} .section-divider {
      border-top: 3px solid var(--template-primary);
      margin: 2rem 0;
    }
    
    .template-${template.id} .highlight-box {
      background: linear-gradient(135deg, ${template.colors.primary}10, ${template.colors.accent}20);
      border-left: 4px solid var(--template-primary);
      padding: 1.5rem;
      margin: 1rem 0;
      border-radius: ${template.visuals.borderStyle === 'rounded' ? '0.75rem' : template.visuals.borderStyle === 'sharp' ? '0.25rem' : '0.5rem'};
      position: relative;
      ${template.visuals.shadowStyle !== 'minimal' ? 'box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);' : ''}
    }
    
    ${template.visuals.backgroundElements ? `
    .template-${template.id} .highlight-box::after {
      content: '';
      position: absolute;
      top: 1rem;
      right: 1rem;
      width: 2rem;
      height: 2rem;
      background: var(--template-accent);
      border-radius: 50%;
      opacity: 0.2;
    }
    ` : ''}
    
    .template-${template.id} .case-study-header {
      background: linear-gradient(135deg, var(--template-primary), var(--template-secondary));
      color: white;
      padding: 3rem 2rem;
      text-align: center;
      border-radius: ${template.visuals.borderStyle === 'rounded' ? '0.75rem' : template.visuals.borderStyle === 'sharp' ? '0.25rem' : '0.5rem'};
      margin-bottom: 2rem;
      position: relative;
      overflow: hidden;
      ${template.visuals.shadowStyle === 'elevated' ? 'box-shadow: 0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);' : 
        template.visuals.shadowStyle === 'dramatic' ? 'box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);' : 
        'box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);'}
    }
    
    .template-${template.id} .case-study-header::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      opacity: 0.1;
      ${getHeaderPattern(template.visuals.headerPattern, template.colors.accent)}
    }
    
    .template-${template.id} .section-header {
      background: ${template.visuals.headerPattern === 'gradient' ? 
        'linear-gradient(90deg, var(--template-primary), var(--template-secondary))' : 
        'var(--template-primary)'};
      color: white;
      padding: 1rem 1.5rem;
      border-radius: ${template.visuals.borderStyle === 'rounded' ? '0.75rem' : template.visuals.borderStyle === 'sharp' ? '0.25rem' : '0.5rem'};
      margin: 2rem 0 1rem 0;
      font-weight: 600;
      position: relative;
      ${template.visuals.shadowStyle !== 'minimal' ? 'box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);' : ''}
    }
    
    .template-${template.id} .section-header::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 4px;
      background-color: var(--template-accent);
      border-radius: ${template.visuals.borderStyle === 'sharp' ? '0' : '2px'};
    }
    
    ${template.layout.spacing === 'compact' ? `
    .template-${template.id} .content-spacing {
      margin: 1rem 0;
      padding: 0.75rem;
    }
    ` : template.layout.spacing === 'spacious' ? `
    .template-${template.id} .content-spacing {
      margin: 2.5rem 0;
      padding: 2rem;
    }
    ` : `
    .template-${template.id} .content-spacing {
      margin: 1.5rem 0;
      padding: 1.25rem;
    }
    `}
    
    ${template.visuals.backgroundElements ? `
    .template-${template.id}::before {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      pointer-events: none;
      z-index: -1;
      opacity: 0.03;
      ${getBackgroundPattern(template.visuals.headerPattern, template.colors.primary)}
    }
    ` : ''}
    
    .template-${template.id} .visual-element {
      display: inline-block;
      width: 1.5rem;
      height: 1.5rem;
      margin-right: 0.5rem;
      border-radius: ${template.visuals.borderStyle === 'rounded' ? '50%' : template.visuals.borderStyle === 'sharp' ? '0.125rem' : '0.25rem'};
      background: var(--template-accent);
      vertical-align: middle;
    }
    
    .template-${template.id} .content-card {
      background: white;
      border: 1px solid ${template.colors.primary}20;
      border-radius: ${template.visuals.borderStyle === 'rounded' ? '0.75rem' : template.visuals.borderStyle === 'sharp' ? '0.25rem' : '0.5rem'};
      padding: 1.5rem;
      margin: 1rem 0;
      ${template.visuals.shadowStyle === 'elevated' ? 'box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);' : 
        template.visuals.shadowStyle === 'dramatic' ? 'box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);' : 
        'box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);'}
    }
  `;
}

function getHeaderPattern(pattern: string, accentColor: string): string {
  switch (pattern) {
    case 'geometric':
      return `
        background-image: 
          linear-gradient(45deg, ${accentColor} 25%, transparent 25%), 
          linear-gradient(-45deg, ${accentColor} 25%, transparent 25%), 
          linear-gradient(45deg, transparent 75%, ${accentColor} 75%), 
          linear-gradient(-45deg, transparent 75%, ${accentColor} 75%);
        background-size: 60px 60px;
        background-position: 0 0, 0 30px, 30px -30px, -30px 0px;
      `;
    case 'bold':
      return `
        background-image: 
          radial-gradient(circle at 20% 80%, ${accentColor} 20%, transparent 20%),
          radial-gradient(circle at 80% 20%, ${accentColor} 20%, transparent 20%),
          radial-gradient(circle at 40% 40%, ${accentColor} 20%, transparent 20%);
        background-size: 120px 120px;
      `;
    case 'subtle':
      return `
        background-image: linear-gradient(90deg, ${accentColor} 1px, transparent 1px);
        background-size: 20px 20px;
      `;
    default:
      return `background: linear-gradient(45deg, ${accentColor} 30%, transparent 30%);`;
  }
}

function getBackgroundPattern(pattern: string, primaryColor: string): string {
  switch (pattern) {
    case 'geometric':
      return `
        background-image: 
          linear-gradient(45deg, ${primaryColor} 25%, transparent 25%), 
          linear-gradient(-45deg, ${primaryColor} 25%, transparent 25%);
        background-size: 200px 200px;
      `;
    case 'bold':
      return `
        background-image: radial-gradient(circle at 25% 25%, ${primaryColor} 2%, transparent 2%);
        background-size: 100px 100px;
      `;
    default:
      return `background: linear-gradient(135deg, ${primaryColor} 1px, transparent 1px);`;
  }
}