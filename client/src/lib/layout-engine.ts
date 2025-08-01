import { Slide } from '../components/slide-deck-editor';

export interface LayoutConfig {
  id: string;
  name: string;
  description: string;
  category: 'text' | 'text-image' | 'data' | 'media' | 'interactive';
  preview: string;
  contentTypes: string[];
  responsive: boolean;
  gridSystem: 'flexbox' | 'grid' | 'absolute';
  breakpoints: {
    mobile: LayoutBreakpoint;
    tablet: LayoutBreakpoint;
    desktop: LayoutBreakpoint;
  };
  constraints: {
    minContentItems: number;
    maxContentItems: number;
    requiresImage: boolean;
    requiresChart: boolean;
  };
  positioning: {
    title: PositionConfig;
    content: PositionConfig;
    image?: PositionConfig;
    chart?: PositionConfig;
  };
}

export interface LayoutBreakpoint {
  columns: number;
  spacing: number;
  titleSize: string;
  bodySize: string;
  imageSize: 'small' | 'medium' | 'large' | 'full';
}

export interface PositionConfig {
  position: 'absolute' | 'relative' | 'static';
  top?: number | string;
  left?: number | string;
  right?: number | string;
  bottom?: number | string;
  width?: number | string;
  height?: number | string;
  zIndex?: number;
  transform?: string;
  display?: 'block' | 'flex' | 'grid' | 'none';
  flexDirection?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
  justifyContent?: 'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly';
  alignItems?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  gridTemplateColumns?: string;
  gridTemplateRows?: string;
  gridGap?: string;
  padding?: string;
  margin?: string;
  borderRadius?: string;
  backgroundColor?: string;
  backdropFilter?: string;
  boxShadow?: string;
  border?: string;
  overflow?: 'visible' | 'hidden' | 'scroll' | 'auto';
}

export interface ResponsiveLayout {
  mobile: LayoutConfig;
  tablet: LayoutConfig;
  desktop: LayoutConfig;
}

export class LayoutEngine {
  private layouts: Map<string, LayoutConfig> = new Map();
  private responsiveBreakpoints = {
    mobile: 768,
    tablet: 1024,
    desktop: 1440
  };

  constructor() {
    this.initializeDefaultLayouts();
  }

  private initializeDefaultLayouts() {
    // Hero Layout
    this.registerLayout({
      id: 'hero',
      name: 'Hero',
      description: 'Large title with subtitle and background',
      category: 'text',
      preview: '🎯',
      contentTypes: ['title', 'subtitle'],
      responsive: true,
      gridSystem: 'flexbox',
      breakpoints: {
        mobile: { columns: 1, spacing: 16, titleSize: 'text-4xl', bodySize: 'text-lg', imageSize: 'medium' },
        tablet: { columns: 1, spacing: 24, titleSize: 'text-5xl', bodySize: 'text-xl', imageSize: 'large' },
        desktop: { columns: 1, spacing: 32, titleSize: 'text-6xl', bodySize: 'text-2xl', imageSize: 'full' }
      },
      constraints: {
        minContentItems: 1,
        maxContentItems: 5,
        requiresImage: false,
        requiresChart: false
      },
      positioning: {
        title: {
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          height: '100%',
          padding: '2rem',
          textAlign: 'center'
        },
        content: {
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          padding: '1rem'
        }
      }
    });

    // Text Left, Image Right
    this.registerLayout({
      id: 'text-left-image-right',
      name: 'Text Left, Image Right',
      description: '60/40 split layout with text and image',
      category: 'text-image',
      preview: '📝🖼️',
      contentTypes: ['text', 'image'],
      responsive: true,
      gridSystem: 'grid',
      breakpoints: {
        mobile: { columns: 1, spacing: 16, titleSize: 'text-2xl', bodySize: 'text-base', imageSize: 'medium' },
        tablet: { columns: 2, spacing: 24, titleSize: 'text-3xl', bodySize: 'text-lg', imageSize: 'large' },
        desktop: { columns: 2, spacing: 32, titleSize: 'text-4xl', bodySize: 'text-xl', imageSize: 'large' }
      },
      constraints: {
        minContentItems: 1,
        maxContentItems: 10,
        requiresImage: true,
        requiresChart: false
      },
      positioning: {
        title: {
          position: 'relative',
          display: 'block',
          width: '100%',
          padding: '1rem 0',
          marginBottom: '1rem'
        },
        content: {
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'start',
          alignItems: 'start',
          width: '100%',
          height: '100%',
          padding: '1rem',
          gap: '1rem'
        },
        image: {
          position: 'relative',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          height: '100%',
          padding: '1rem',
          borderRadius: '12px',
          overflow: 'hidden'
        }
      }
    });

    // Image Left, Text Right
    this.registerLayout({
      id: 'image-left-text-right',
      name: 'Image Left, Text Right',
      description: '40/60 split layout with image and text',
      category: 'text-image',
      preview: '🖼️📝',
      contentTypes: ['image', 'text'],
      responsive: true,
      gridSystem: 'grid',
      breakpoints: {
        mobile: { columns: 1, spacing: 16, titleSize: 'text-2xl', bodySize: 'text-base', imageSize: 'medium' },
        tablet: { columns: 2, spacing: 24, titleSize: 'text-3xl', bodySize: 'text-lg', imageSize: 'large' },
        desktop: { columns: 2, spacing: 32, titleSize: 'text-4xl', bodySize: 'text-xl', imageSize: 'large' }
      },
      constraints: {
        minContentItems: 1,
        maxContentItems: 10,
        requiresImage: true,
        requiresChart: false
      },
      positioning: {
        title: {
          position: 'relative',
          display: 'block',
          width: '100%',
          padding: '1rem 0',
          marginBottom: '1rem'
        },
        content: {
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'start',
          alignItems: 'start',
          width: '100%',
          height: '100%',
          padding: '1rem',
          gap: '1rem'
        },
        image: {
          position: 'relative',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          height: '100%',
          padding: '1rem',
          borderRadius: '12px',
          overflow: 'hidden'
        }
      }
    });

    // Two Column Layout
    this.registerLayout({
      id: 'two-column',
      name: 'Two Column',
      description: 'Side by side content layout',
      category: 'text',
      preview: '📝📝',
      contentTypes: ['text', 'text'],
      responsive: true,
      gridSystem: 'grid',
      breakpoints: {
        mobile: { columns: 1, spacing: 16, titleSize: 'text-2xl', bodySize: 'text-base', imageSize: 'medium' },
        tablet: { columns: 2, spacing: 24, titleSize: 'text-3xl', bodySize: 'text-lg', imageSize: 'large' },
        desktop: { columns: 2, spacing: 32, titleSize: 'text-4xl', bodySize: 'text-xl', imageSize: 'large' }
      },
      constraints: {
        minContentItems: 2,
        maxContentItems: 20,
        requiresImage: false,
        requiresChart: false
      },
      positioning: {
        title: {
          position: 'relative',
          display: 'block',
          width: '100%',
          padding: '1rem 0',
          marginBottom: '2rem',
          textAlign: 'center'
        },
        content: {
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '2rem',
          width: '100%',
          height: '100%',
          padding: '1rem'
        }
      }
    });

    // Three Column Layout
    this.registerLayout({
      id: 'three-column',
      name: 'Three Column',
      description: 'Triple split layout',
      category: 'text',
      preview: '📝📝📝',
      contentTypes: ['text', 'text', 'text'],
      responsive: true,
      gridSystem: 'grid',
      breakpoints: {
        mobile: { columns: 1, spacing: 16, titleSize: 'text-xl', bodySize: 'text-sm', imageSize: 'small' },
        tablet: { columns: 3, spacing: 20, titleSize: 'text-2xl', bodySize: 'text-base', imageSize: 'medium' },
        desktop: { columns: 3, spacing: 24, titleSize: 'text-3xl', bodySize: 'text-lg', imageSize: 'medium' }
      },
      constraints: {
        minContentItems: 3,
        maxContentItems: 30,
        requiresImage: false,
        requiresChart: false
      },
      positioning: {
        title: {
          position: 'relative',
          display: 'block',
          width: '100%',
          padding: '1rem 0',
          marginBottom: '2rem',
          textAlign: 'center'
        },
        content: {
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1.5rem',
          width: '100%',
          height: '100%',
          padding: '1rem'
        }
      }
    });

    // Stats Layout
    this.registerLayout({
      id: 'stats',
      name: 'Statistics',
      description: 'Key metrics display',
      category: 'data',
      preview: '📊',
      contentTypes: ['data', 'numbers'],
      responsive: true,
      gridSystem: 'grid',
      breakpoints: {
        mobile: { columns: 2, spacing: 16, titleSize: 'text-2xl', bodySize: 'text-base', imageSize: 'medium' },
        tablet: { columns: 2, spacing: 24, titleSize: 'text-3xl', bodySize: 'text-lg', imageSize: 'large' },
        desktop: { columns: 2, spacing: 32, titleSize: 'text-4xl', bodySize: 'text-xl', imageSize: 'large' }
      },
      constraints: {
        minContentItems: 2,
        maxContentItems: 8,
        requiresImage: false,
        requiresChart: false
      },
      positioning: {
        title: {
          position: 'relative',
          display: 'block',
          width: '100%',
          padding: '1rem 0',
          marginBottom: '2rem',
          textAlign: 'center'
        },
        content: {
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '2rem',
          width: '100%',
          height: '100%',
          padding: '1rem'
        }
      }
    });

    // Chart Large Layout
    this.registerLayout({
      id: 'chart-large',
      name: 'Large Chart',
      description: 'Full-width chart with insights',
      category: 'data',
      preview: '📈',
      contentTypes: ['chart', 'insights'],
      responsive: true,
      gridSystem: 'flexbox',
      breakpoints: {
        mobile: { columns: 1, spacing: 16, titleSize: 'text-2xl', bodySize: 'text-base', imageSize: 'medium' },
        tablet: { columns: 1, spacing: 24, titleSize: 'text-3xl', bodySize: 'text-lg', imageSize: 'large' },
        desktop: { columns: 1, spacing: 32, titleSize: 'text-4xl', bodySize: 'text-xl', imageSize: 'large' }
      },
      constraints: {
        minContentItems: 1,
        maxContentItems: 5,
        requiresImage: false,
        requiresChart: true
      },
      positioning: {
        title: {
          position: 'relative',
          display: 'block',
          width: '100%',
          padding: '1rem 0',
          marginBottom: '2rem',
          textAlign: 'center'
        },
        content: {
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          height: '100%',
          padding: '1rem'
        },
        chart: {
          position: 'relative',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          height: '400px',
          padding: '1rem'
        }
      }
    });

    // Process Flow Layout
    this.registerLayout({
      id: 'process',
      name: 'Process Flow',
      description: 'Step-by-step process',
      category: 'text',
      preview: '1→2→3',
      contentTypes: ['steps', 'process'],
      responsive: true,
      gridSystem: 'flexbox',
      breakpoints: {
        mobile: { columns: 1, spacing: 16, titleSize: 'text-2xl', bodySize: 'text-base', imageSize: 'medium' },
        tablet: { columns: 1, spacing: 24, titleSize: 'text-3xl', bodySize: 'text-lg', imageSize: 'large' },
        desktop: { columns: 1, spacing: 32, titleSize: 'text-4xl', bodySize: 'text-xl', imageSize: 'large' }
      },
      constraints: {
        minContentItems: 2,
        maxContentItems: 8,
        requiresImage: false,
        requiresChart: false
      },
      positioning: {
        title: {
          position: 'relative',
          display: 'block',
          width: '100%',
          padding: '1rem 0',
          marginBottom: '2rem',
          textAlign: 'center'
        },
        content: {
          position: 'relative',
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          height: '100%',
          padding: '1rem',
          gap: '2rem',
          overflowX: 'auto'
        }
      }
    });

    // Timeline Layout
    this.registerLayout({
      id: 'timeline',
      name: 'Timeline',
      description: 'Chronological events',
      category: 'text',
      preview: '📅→📅→📅',
      contentTypes: ['events', 'dates'],
      responsive: true,
      gridSystem: 'flexbox',
      breakpoints: {
        mobile: { columns: 1, spacing: 16, titleSize: 'text-2xl', bodySize: 'text-base', imageSize: 'medium' },
        tablet: { columns: 1, spacing: 24, titleSize: 'text-3xl', bodySize: 'text-lg', imageSize: 'large' },
        desktop: { columns: 1, spacing: 32, titleSize: 'text-4xl', bodySize: 'text-xl', imageSize: 'large' }
      },
      constraints: {
        minContentItems: 2,
        maxContentItems: 10,
        requiresImage: false,
        requiresChart: false
      },
      positioning: {
        title: {
          position: 'relative',
          display: 'block',
          width: '100%',
          padding: '1rem 0',
          marginBottom: '2rem',
          textAlign: 'center'
        },
        content: {
          position: 'relative',
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          height: '100%',
          padding: '1rem',
          gap: '2rem',
          overflowX: 'auto'
        }
      }
    });

    // Quote Layout
    this.registerLayout({
      id: 'quote',
      name: 'Quote',
      description: 'Highlighted quote',
      category: 'text',
      preview: '"💬"',
      contentTypes: ['quote', 'attribution'],
      responsive: true,
      gridSystem: 'flexbox',
      breakpoints: {
        mobile: { columns: 1, spacing: 16, titleSize: 'text-2xl', bodySize: 'text-base', imageSize: 'medium' },
        tablet: { columns: 1, spacing: 24, titleSize: 'text-3xl', bodySize: 'text-lg', imageSize: 'large' },
        desktop: { columns: 1, spacing: 32, titleSize: 'text-4xl', bodySize: 'text-xl', imageSize: 'large' }
      },
      constraints: {
        minContentItems: 1,
        maxContentItems: 2,
        requiresImage: false,
        requiresChart: false
      },
      positioning: {
        title: {
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          height: '100%',
          padding: '2rem',
          textAlign: 'center'
        },
        content: {
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          padding: '1rem'
        }
      }
    });

    // Team Layout
    this.registerLayout({
      id: 'team',
      name: 'Team',
      description: 'Team member profiles',
      category: 'text-image',
      preview: '👥',
      contentTypes: ['profiles', 'images'],
      responsive: true,
      gridSystem: 'grid',
      breakpoints: {
        mobile: { columns: 2, spacing: 16, titleSize: 'text-2xl', bodySize: 'text-base', imageSize: 'medium' },
        tablet: { columns: 3, spacing: 20, titleSize: 'text-3xl', bodySize: 'text-lg', imageSize: 'medium' },
        desktop: { columns: 3, spacing: 24, titleSize: 'text-4xl', bodySize: 'text-xl', imageSize: 'medium' }
      },
      constraints: {
        minContentItems: 2,
        maxContentItems: 12,
        requiresImage: false,
        requiresChart: false
      },
      positioning: {
        title: {
          position: 'relative',
          display: 'block',
          width: '100%',
          padding: '1rem 0',
          marginBottom: '2rem',
          textAlign: 'center'
        },
        content: {
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '2rem',
          width: '100%',
          height: '100%',
          padding: '1rem'
        }
      }
    });

    // Contact Layout
    this.registerLayout({
      id: 'contact',
      name: 'Contact',
      description: 'Contact information',
      category: 'text',
      preview: '📧📞📍',
      contentTypes: ['contact', 'info'],
      responsive: true,
      gridSystem: 'grid',
      breakpoints: {
        mobile: { columns: 1, spacing: 16, titleSize: 'text-2xl', bodySize: 'text-base', imageSize: 'medium' },
        tablet: { columns: 3, spacing: 20, titleSize: 'text-3xl', bodySize: 'text-lg', imageSize: 'medium' },
        desktop: { columns: 3, spacing: 24, titleSize: 'text-4xl', bodySize: 'text-xl', imageSize: 'medium' }
      },
      constraints: {
        minContentItems: 2,
        maxContentItems: 6,
        requiresImage: false,
        requiresChart: false
      },
      positioning: {
        title: {
          position: 'relative',
          display: 'block',
          width: '100%',
          padding: '1rem 0',
          marginBottom: '2rem',
          textAlign: 'center'
        },
        content: {
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '2rem',
          width: '100%',
          height: '100%',
          padding: '1rem'
        }
      }
    });
  }

  registerLayout(layout: LayoutConfig): void {
    this.layouts.set(layout.id, layout);
  }

  getLayout(id: string): LayoutConfig | undefined {
    return this.layouts.get(id);
  }

  getAllLayouts(): LayoutConfig[] {
    return Array.from(this.layouts.values());
  }

  getLayoutsByCategory(category: string): LayoutConfig[] {
    return this.getAllLayouts().filter(layout => layout.category === category);
  }

  getResponsiveLayout(slide: Slide, screenWidth: number): LayoutConfig {
    const layout = this.getLayout(slide.layout);
    if (!layout) {
      return this.getLayout('hero')!;
    }

    // Determine breakpoint based on screen width
    let breakpoint: keyof typeof layout.breakpoints = 'desktop';
    if (screenWidth <= this.responsiveBreakpoints.mobile) {
      breakpoint = 'mobile';
    } else if (screenWidth <= this.responsiveBreakpoints.tablet) {
      breakpoint = 'tablet';
    }

    return {
      ...layout,
      breakpoints: {
        mobile: layout.breakpoints[breakpoint],
        tablet: layout.breakpoints[breakpoint],
        desktop: layout.breakpoints[breakpoint]
      }
    };
  }

  generateLayoutStyles(layout: LayoutConfig, slide: Slide, isEditing: boolean = false): any {
    const styles: any = {
      container: {
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        padding: '2rem',
        overflow: 'hidden'
      },
      title: this.generatePositionStyles(layout.positioning.title, slide, isEditing),
      content: this.generatePositionStyles(layout.positioning.content, slide, isEditing),
      image: layout.positioning.image ? this.generatePositionStyles(layout.positioning.image, slide, isEditing) : {},
      chart: layout.positioning.chart ? this.generatePositionStyles(layout.positioning.chart, slide, isEditing) : {}
    };

    // Apply grid system
    if (layout.gridSystem === 'grid') {
      styles.content.display = 'grid';
      const breakpoint = this.getCurrentBreakpoint();
      const columns = layout.breakpoints[breakpoint].columns;
      styles.content.gridTemplateColumns = `repeat(${columns}, 1fr)`;
      styles.content.gap = `${layout.breakpoints[breakpoint].spacing}px`;
    }

    return styles;
  }

  private generatePositionStyles(config: PositionConfig, slide: Slide, isEditing: boolean): any {
    const styles: any = {};

    // Apply position properties
    if (config.position) styles.position = config.position;
    if (config.top !== undefined) styles.top = config.top;
    if (config.left !== undefined) styles.left = config.left;
    if (config.right !== undefined) styles.right = config.right;
    if (config.bottom !== undefined) styles.bottom = config.bottom;
    if (config.width !== undefined) styles.width = config.width;
    if (config.height !== undefined) styles.height = config.height;
    if (config.zIndex !== undefined) styles.zIndex = config.zIndex;
    if (config.transform) styles.transform = config.transform;

    // Apply display properties
    if (config.display) styles.display = config.display;
    if (config.flexDirection) styles.flexDirection = config.flexDirection;
    if (config.justifyContent) styles.justifyContent = config.justifyContent;
    if (config.alignItems) styles.alignItems = config.alignItems;
    if (config.gridTemplateColumns) styles.gridTemplateColumns = config.gridTemplateColumns;
    if (config.gridTemplateRows) styles.gridTemplateRows = config.gridTemplateRows;
    if (config.gridGap) styles.gap = config.gridGap;

    // Apply spacing
    if (config.padding) styles.padding = config.padding;
    if (config.margin) styles.margin = config.margin;

    // Apply visual properties
    if (config.borderRadius) styles.borderRadius = config.borderRadius;
    if (config.backgroundColor) styles.backgroundColor = config.backgroundColor;
    if (config.backdropFilter) styles.backdropFilter = config.backdropFilter;
    if (config.boxShadow) styles.boxShadow = config.boxShadow;
    if (config.border) styles.border = config.border;
    if (config.overflow) styles.overflow = config.overflow;

    // Apply theme-specific styles
    const theme = this.getThemeStyles(slide.theme);
    Object.assign(styles, theme);

    return styles;
  }

  private getThemeStyles(theme: string): any {
    const themeStyles: { [key: string]: any } = {
      modern: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(10px)',
        borderRadius: '12px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        border: '1px solid rgba(255, 255, 255, 0.2)'
      },
      minimal: {
        backgroundColor: 'transparent',
        backdropFilter: 'none',
        borderRadius: '0',
        boxShadow: 'none',
        border: 'none'
      },
      bold: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(10px)',
        borderRadius: '16px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
        border: '2px solid rgba(255, 255, 255, 0.1)'
      },
      gradient: {
        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.7))',
        backdropFilter: 'blur(10px)',
        borderRadius: '20px',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
        border: '1px solid rgba(255, 255, 255, 0.3)'
      },
      dark: {
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        backdropFilter: 'blur(10px)',
        borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
        border: '1px solid rgba(255, 255, 255, 0.1)'
      },
      corporate: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(5px)',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        border: '1px solid rgba(0, 0, 0, 0.1)'
      },
      creative: {
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(15px)',
        borderRadius: '24px',
        boxShadow: '0 12px 48px rgba(0, 0, 0, 0.2)',
        border: '2px solid rgba(255, 255, 255, 0.4)'
      },
      tech: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(10px)',
        borderRadius: '8px',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
        border: '1px solid rgba(0, 255, 255, 0.2)'
      },
      analyst: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(5px)',
        borderRadius: '6px',
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(0, 0, 0, 0.05)'
      },
      strategist: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(8px)',
        borderRadius: '12px',
        boxShadow: '0 6px 24px rgba(0, 0, 0, 0.12)',
        border: '1px solid rgba(0, 0, 0, 0.08)'
      },
      innovator: {
        backgroundColor: 'rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(12px)',
        borderRadius: '16px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
        border: '1px solid rgba(255, 255, 255, 0.3)'
      }
    };

    return themeStyles[theme] || themeStyles.modern;
  }

  private getCurrentBreakpoint(): 'mobile' | 'tablet' | 'desktop' {
    // This would be determined by the current viewport
    // For now, return desktop as default
    return 'desktop';
  }

  validateLayout(slide: Slide): { isValid: boolean; errors: string[] } {
    const layout = this.getLayout(slide.layout);
    if (!layout) {
      return { isValid: false, errors: ['Layout not found'] };
    }

    const errors: string[] = [];

    // Check content constraints
    if (slide.content.length < layout.constraints.minContentItems) {
      errors.push(`Minimum ${layout.constraints.minContentItems} content items required`);
    }

    if (slide.content.length > layout.constraints.maxContentItems) {
      errors.push(`Maximum ${layout.constraints.maxContentItems} content items allowed`);
    }

    // Check image requirements
    if (layout.constraints.requiresImage && !slide.image?.dataUrl) {
      errors.push('Image is required for this layout');
    }

    // Check chart requirements
    if (layout.constraints.requiresChart && !slide.chart?.data) {
      errors.push('Chart data is required for this layout');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  suggestLayout(content: string[], hasImage: boolean = false, hasChart: boolean = false): LayoutConfig[] {
    const suggestions: LayoutConfig[] = [];
    const layouts = this.getAllLayouts();

    for (const layout of layouts) {
      let score = 0;

      // Score based on content length
      if (content.length >= layout.constraints.minContentItems && 
          content.length <= layout.constraints.maxContentItems) {
        score += 10;
      }

      // Score based on image availability
      if (layout.constraints.requiresImage && hasImage) {
        score += 5;
      } else if (!layout.constraints.requiresImage && !hasImage) {
        score += 3;
      }

      // Score based on chart availability
      if (layout.constraints.requiresChart && hasChart) {
        score += 5;
      } else if (!layout.constraints.requiresChart && !hasChart) {
        score += 3;
      }

      // Score based on content type
      if (content.length === 1 && layout.id === 'hero') {
        score += 8;
      } else if (content.length === 2 && layout.id === 'two-column') {
        score += 8;
      } else if (content.length === 3 && layout.id === 'three-column') {
        score += 8;
      }

      if (score > 0) {
        suggestions.push({ ...layout, score });
      }
    }

    return suggestions.sort((a, b) => (b as any).score - (a as any).score);
  }

  generateResponsiveCSS(layout: LayoutConfig): string {
    const css = `
      .layout-${layout.id} {
        position: relative;
        width: 100%;
        height: 100%;
      }

      @media (max-width: ${this.responsiveBreakpoints.mobile}px) {
        .layout-${layout.id} .title {
          font-size: ${layout.breakpoints.mobile.titleSize};
        }
        .layout-${layout.id} .content {
          font-size: ${layout.breakpoints.mobile.bodySize};
          gap: ${layout.breakpoints.mobile.spacing}px;
        }
        .layout-${layout.id} .image {
          max-width: ${this.getImageSize(layout.breakpoints.mobile.imageSize)};
        }
      }

      @media (min-width: ${this.responsiveBreakpoints.mobile + 1}px) and (max-width: ${this.responsiveBreakpoints.tablet}px) {
        .layout-${layout.id} .title {
          font-size: ${layout.breakpoints.tablet.titleSize};
        }
        .layout-${layout.id} .content {
          font-size: ${layout.breakpoints.tablet.bodySize};
          gap: ${layout.breakpoints.tablet.spacing}px;
        }
        .layout-${layout.id} .image {
          max-width: ${this.getImageSize(layout.breakpoints.tablet.imageSize)};
        }
      }

      @media (min-width: ${this.responsiveBreakpoints.tablet + 1}px) {
        .layout-${layout.id} .title {
          font-size: ${layout.breakpoints.desktop.titleSize};
        }
        .layout-${layout.id} .content {
          font-size: ${layout.breakpoints.desktop.bodySize};
          gap: ${layout.breakpoints.desktop.spacing}px;
        }
        .layout-${layout.id} .image {
          max-width: ${this.getImageSize(layout.breakpoints.desktop.imageSize)};
        }
      }
    `;

    return css;
  }

  private getImageSize(size: string): string {
    switch (size) {
      case 'small': return '200px';
      case 'medium': return '300px';
      case 'large': return '400px';
      case 'full': return '100%';
      default: return '300px';
    }
  }
}

// Export singleton instance
export const layoutEngine = new LayoutEngine(); 