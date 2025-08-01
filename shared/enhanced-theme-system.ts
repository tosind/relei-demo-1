export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  warning: string;
  error: string;
}

export interface ThemeTypography {
  fontFamily: string;
  fontSize: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    '2xl': string;
    '3xl': string;
    '4xl': string;
  };
  fontWeight: {
    normal: string;
    medium: string;
    semibold: string;
    bold: string;
  };
  lineHeight: {
    tight: string;
    normal: string;
    relaxed: string;
  };
}

export interface Theme {
  id: string;
  name: string;
  description: string;
  colors: ThemeColors;
  typography: ThemeTypography;
  layout: {
    borderRadius: string;
    spacing: string;
    shadows: {
      sm: string;
      md: string;
      lg: string;
      xl: string;
    };
  };
  isCustom: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export const enhancedThemes: Theme[] = [
  {
    id: 'modern-blue',
    name: 'Modern Blue',
    description: 'Clean and professional blue theme for corporate presentations',
    colors: {
      primary: '#3B82F6',
      secondary: '#64748B',
      accent: '#10B981',
      background: '#FFFFFF',
      surface: '#F8FAFC',
      text: '#1E293B',
      textSecondary: '#64748B',
      border: '#E2E8F0',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444'
    },
    typography: {
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem'
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700'
      },
      lineHeight: {
        tight: '1.25',
        normal: '1.5',
        relaxed: '1.75'
      }
    },
    layout: {
      borderRadius: '0.5rem',
      spacing: '1rem',
      shadows: {
        sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
        lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
        xl: '0 20px 25px -5px rgb(0 0 0 / 0.1)'
      }
    },
    isCustom: false
  },
  {
    id: 'elegant-green',
    name: 'Elegant Green',
    description: 'Sophisticated green theme for sustainability and nature-focused content',
    colors: {
      primary: '#059669',
      secondary: '#6B7280',
      accent: '#F59E0B',
      background: '#FFFFFF',
      surface: '#F0FDF4',
      text: '#1F2937',
      textSecondary: '#6B7280',
      border: '#D1FAE5',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444'
    },
    typography: {
      fontFamily: 'Georgia, serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem'
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700'
      },
      lineHeight: {
        tight: '1.25',
        normal: '1.5',
        relaxed: '1.75'
      }
    },
    layout: {
      borderRadius: '0.75rem',
      spacing: '1.25rem',
      shadows: {
        sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
        lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
        xl: '0 20px 25px -5px rgb(0 0 0 / 0.1)'
      }
    },
    isCustom: false
  },
  {
    id: 'corporate-dark',
    name: 'Corporate Dark',
    description: 'Professional dark theme for executive presentations and formal settings',
    colors: {
      primary: '#6366F1',
      secondary: '#94A3B8',
      accent: '#F97316',
      background: '#0F172A',
      surface: '#1E293B',
      text: '#F1F5F9',
      textSecondary: '#94A3B8',
      border: '#334155',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444'
    },
    typography: {
      fontFamily: 'Roboto, system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem'
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700'
      },
      lineHeight: {
        tight: '1.25',
        normal: '1.5',
        relaxed: '1.75'
      }
    },
    layout: {
      borderRadius: '0.375rem',
      spacing: '1rem',
      shadows: {
        sm: '0 1px 2px 0 rgb(0 0 0 / 0.2)',
        md: '0 4px 6px -1px rgb(0 0 0 / 0.2)',
        lg: '0 10px 15px -3px rgb(0 0 0 / 0.2)',
        xl: '0 20px 25px -5px rgb(0 0 0 / 0.2)'
      }
    },
    isCustom: false
  },
  {
    id: 'creative-purple',
    name: 'Creative Purple',
    description: 'Vibrant purple theme for creative industries and innovative projects',
    colors: {
      primary: '#8B5CF6',
      secondary: '#6B7280',
      accent: '#F59E0B',
      background: '#FFFFFF',
      surface: '#FAF5FF',
      text: '#1F2937',
      textSecondary: '#6B7280',
      border: '#E9D5FF',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444'
    },
    typography: {
      fontFamily: 'Poppins, system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem'
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700'
      },
      lineHeight: {
        tight: '1.25',
        normal: '1.5',
        relaxed: '1.75'
      }
    },
    layout: {
      borderRadius: '1rem',
      spacing: '1.5rem',
      shadows: {
        sm: '0 1px 2px 0 rgb(139 92 246 / 0.1)',
        md: '0 4px 6px -1px rgb(139 92 246 / 0.15)',
        lg: '0 10px 15px -3px rgb(139 92 246 / 0.2)',
        xl: '0 20px 25px -5px rgb(139 92 246 / 0.25)'
      }
    },
    isCustom: false
  },
  {
    id: 'financial-gold',
    name: 'Financial Gold',
    description: 'Premium gold theme for financial services and luxury brands',
    colors: {
      primary: '#D97706',
      secondary: '#6B7280',
      accent: '#059669',
      background: '#FFFBEB',
      surface: '#FEF3C7',
      text: '#92400E',
      textSecondary: '#6B7280',
      border: '#FDE68A',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444'
    },
    typography: {
      fontFamily: 'Playfair Display, serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem'
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700'
      },
      lineHeight: {
        tight: '1.25',
        normal: '1.5',
        relaxed: '1.75'
      }
    },
    layout: {
      borderRadius: '0.25rem',
      spacing: '1rem',
      shadows: {
        sm: '0 1px 2px 0 rgb(217 119 6 / 0.1)',
        md: '0 4px 6px -1px rgb(217 119 6 / 0.15)',
        lg: '0 10px 15px -3px rgb(217 119 6 / 0.2)',
        xl: '0 20px 25px -5px rgb(217 119 6 / 0.25)'
      }
    },
    isCustom: false
  },
  {
    id: 'medical-red',
    name: 'Medical Red',
    description: 'Professional red theme for healthcare and medical presentations',
    colors: {
      primary: '#DC2626',
      secondary: '#6B7280',
      accent: '#059669',
      background: '#FFFFFF',
      surface: '#FEF2F2',
      text: '#1F2937',
      textSecondary: '#6B7280',
      border: '#FECACA',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444'
    },
    typography: {
      fontFamily: 'Source Sans Pro, system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem'
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700'
      },
      lineHeight: {
        tight: '1.25',
        normal: '1.5',
        relaxed: '1.75'
      }
    },
    layout: {
      borderRadius: '0.5rem',
      spacing: '1rem',
      shadows: {
        sm: '0 1px 2px 0 rgb(220 38 38 / 0.1)',
        md: '0 4px 6px -1px rgb(220 38 38 / 0.15)',
        lg: '0 10px 15px -3px rgb(220 38 38 / 0.2)',
        xl: '0 20px 25px -5px rgb(220 38 38 / 0.25)'
      }
    },
    isCustom: false
  },
  {
    id: 'tech-cyan',
    name: 'Tech Cyan',
    description: 'Modern cyan theme for technology companies and startups',
    colors: {
      primary: '#0891B2',
      secondary: '#6B7280',
      accent: '#F59E0B',
      background: '#FFFFFF',
      surface: '#ECFEFF',
      text: '#164E63',
      textSecondary: '#6B7280',
      border: '#A5F3FC',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444'
    },
    typography: {
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem'
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700'
      },
      lineHeight: {
        tight: '1.25',
        normal: '1.5',
        relaxed: '1.75'
      }
    },
    layout: {
      borderRadius: '0.25rem',
      spacing: '0.75rem',
      shadows: {
        sm: '0 1px 2px 0 rgb(8 145 178 / 0.1)',
        md: '0 4px 6px -1px rgb(8 145 178 / 0.15)',
        lg: '0 10px 15px -3px rgb(8 145 178 / 0.2)',
        xl: '0 20px 25px -5px rgb(8 145 178 / 0.25)'
      }
    },
    isCustom: false
  },
  {
    id: 'minimal-gray',
    name: 'Minimal Gray',
    description: 'Clean minimal theme focusing on content over aesthetics',
    colors: {
      primary: '#374151',
      secondary: '#9CA3AF',
      accent: '#6B7280',
      background: '#FFFFFF',
      surface: '#F9FAFB',
      text: '#111827',
      textSecondary: '#6B7280',
      border: '#E5E7EB',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444'
    },
    typography: {
      fontFamily: 'system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem'
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700'
      },
      lineHeight: {
        tight: '1.25',
        normal: '1.5',
        relaxed: '1.75'
      }
    },
    layout: {
      borderRadius: '0.25rem',
      spacing: '1rem',
      shadows: {
        sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
        lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
        xl: '0 20px 25px -5px rgb(0 0 0 / 0.1)'
      }
    },
    isCustom: false
  }
];

export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  
  // Apply color variables
  Object.entries(theme.colors).forEach(([key, value]) => {
    root.style.setProperty(`--theme-${key}`, value);
  });
  
  // Apply typography variables
  root.style.setProperty('--theme-font-family', theme.typography.fontFamily);
  Object.entries(theme.typography.fontSize).forEach(([key, value]) => {
    root.style.setProperty(`--theme-font-size-${key}`, value);
  });
  Object.entries(theme.typography.fontWeight).forEach(([key, value]) => {
    root.style.setProperty(`--theme-font-weight-${key}`, value);
  });
  Object.entries(theme.typography.lineHeight).forEach(([key, value]) => {
    root.style.setProperty(`--theme-line-height-${key}`, value);
  });
  
  // Apply layout variables
  root.style.setProperty('--theme-border-radius', theme.layout.borderRadius);
  root.style.setProperty('--theme-spacing', theme.layout.spacing);
  Object.entries(theme.layout.shadows).forEach(([key, value]) => {
    root.style.setProperty(`--theme-shadow-${key}`, value);
  });
}

export function getThemeById(themeId: string): Theme | undefined {
  return enhancedThemes.find(theme => theme.id === themeId);
}