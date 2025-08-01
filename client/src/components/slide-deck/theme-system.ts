// Theme system for slide deck editor
export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  heading: string;
  muted: string;
}

export interface ThemeProperties {
  name: string;
  description: string;
  colors: {
    light: ThemeColors;
    dark: ThemeColors;
  };
  fonts: {
    heading: string;
    body: string;
  };
  borderRadius: string;
  transitions: {
    default: string;
  };
  shadows: {
    light: { card: string; button: string; };
    dark: { card: string; button: string; };
  };
}

export const themes: Record<string, ThemeProperties> = {
  gamma: {
    name: 'Gamma',
    description: 'Clean, professional theme inspired by Gamma presentations',
    colors: {
      light: {
        primary: '#3b82f6',
        secondary: '#1f2937',
        accent: '#60a5fa',
        background: '#ffffff',
        text: '#1f2937',
        heading: '#111827',
        muted: '#6b7280'
      },
      dark: {
        primary: '#60a5fa',
        secondary: '#f1f5f9',
        accent: '#93c5fd',
        background: '#0f172a',
        text: '#f1f5f9',
        heading: '#ffffff',
        muted: '#94a3b8'
      }
    },
    fonts: {
      heading: '"Inter", "system-ui", sans-serif',
      body: '"Inter", "system-ui", sans-serif'
    },
    borderRadius: '1rem',
    transitions: {
      default: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
    },
    shadows: {
      light: {
        card: '0 8px 32px rgba(99, 102, 241, 0.15)',
        button: '0 4px 16px rgba(99, 102, 241, 0.2)'
      },
      dark: {
        card: '0 8px 32px rgba(15, 15, 35, 0.5)',
        button: '0 4px 16px rgba(129, 140, 248, 0.3)'
      }
    }
  },
  aurora: {
    name: 'Aurora',
    description: 'Dreamy aurora-inspired gradients with ethereal colors',
    colors: {
      light: {
        primary: '#06b6d4',
        secondary: '#3b82f6',
        accent: '#8b5cf6',
        background: '#ffffff',
        text: '#0f172a',
        heading: '#020617',
        muted: '#64748b'
      },
      dark: {
        primary: '#22d3ee',
        secondary: '#60a5fa',
        accent: '#a78bfa',
        background: '#020617',
        text: '#f1f5f9',
        heading: '#ffffff',
        muted: '#94a3b8'
      }
    },
    fonts: {
      heading: '"Geist", "Inter", sans-serif',
      body: '"Geist", "system-ui", sans-serif'
    },
    borderRadius: '1.5rem',
    transitions: {
      default: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
    },
    shadows: {
      light: {
        card: '0 16px 64px rgba(6, 182, 212, 0.15)',
        button: '0 8px 32px rgba(6, 182, 212, 0.2)'
      },
      dark: {
        card: '0 16px 64px rgba(2, 6, 23, 0.8)',
        button: '0 8px 32px rgba(34, 211, 238, 0.3)'
      }
    }
  },
  creative: {
    name: 'Creative',
    description: 'Vibrant colorful theme for creative presentations',
    colors: {
      light: {
        primary: '#8b5cf6',
        secondary: '#ec4899',
        accent: '#f59e0b',
        background: '#ffffff',
        text: '#1f2937',
        heading: '#111827',
        muted: '#6b7280'
      },
      dark: {
        primary: '#a78bfa',
        secondary: '#f472b6',
        accent: '#fbbf24',
        background: '#111827',
        text: '#f9fafb',
        heading: '#ffffff',
        muted: '#9ca3af'
      }
    },
    fonts: {
      heading: '"Inter", sans-serif',
      body: '"Inter", sans-serif'
    },
    borderRadius: '0.75rem',
    transitions: {
      default: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
    },
    shadows: {
      light: {
        card: '0 1px 3px rgba(0,0,0,0.12)',
        button: '0 2px 4px rgba(139,92,246,0.1)'
      },
      dark: {
        card: '0 1px 3px rgba(0,0,0,0.3)',
        button: '0 2px 4px rgba(167,139,250,0.2)'
      }
    }
  }
};

export const getManusGradients = (themeName: string) => {
  const gradients = {
    manus: [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
    ],
    aurora: [
      'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
      'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
      'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
      'linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)',
      'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)'
    ],
    creative: [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
    ]
  };
  
  return gradients[themeName as keyof typeof gradients] || gradients.manus;
};

export const applyThemeToDocument = (theme: ThemeProperties) => {
  const colors = theme.colors.light;
  const shadows = theme.shadows.light;
  
  document.documentElement.style.setProperty('--presentation-primary', colors.primary);
  document.documentElement.style.setProperty('--presentation-secondary', colors.secondary);
  document.documentElement.style.setProperty('--presentation-accent', colors.accent);
  document.documentElement.style.setProperty('--presentation-background', colors.background);
  document.documentElement.style.setProperty('--presentation-text', colors.text);
  document.documentElement.style.setProperty('--presentation-heading', colors.heading);
  document.documentElement.style.setProperty('--presentation-muted', colors.muted);
  document.documentElement.style.setProperty('--presentation-heading-font', theme.fonts.heading);
  document.documentElement.style.setProperty('--presentation-body-font', theme.fonts.body);
  document.documentElement.style.setProperty('--presentation-border-radius', theme.borderRadius);
  document.documentElement.style.setProperty('--presentation-transition', theme.transitions.default);
  document.documentElement.style.setProperty('--presentation-card-shadow', shadows.card);
  document.documentElement.style.setProperty('--presentation-button-shadow', shadows.button);
}; 