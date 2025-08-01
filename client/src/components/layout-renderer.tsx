import React, { useState, useEffect, useRef } from 'react';
import { Slide } from './slide-deck-editor';
import { layoutEngine, LayoutConfig, PositionConfig } from '@/lib/layout-engine';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Trash2, Plus, Image as ImageIcon, BarChart3, Settings } from 'lucide-react';
import {
  BarChart as RechartsBarChart,
  Bar,
  LineChart as RechartsLineChart,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

interface LayoutRendererProps {
  slide: Slide;
  isEditing?: boolean;
  isPreview?: boolean;
  onUpdate?: (field: string, value: any) => void;
  onUpdateBulletPoint?: (index: number, value: string) => void;
  onAddBulletPoint?: () => void;
  onDeleteBulletPoint?: (index: number) => void;
  onSelectImage?: (imageData: any) => void;
  onRemoveImage?: () => void;
  className?: string;
}

export function LayoutRenderer({
  slide,
  isEditing = false,
  isPreview = false,
  onUpdate,
  onUpdateBulletPoint,
  onAddBulletPoint,
  onDeleteBulletPoint,
  onSelectImage,
  onRemoveImage,
  className = ''
}: LayoutRendererProps) {
  const [screenWidth, setScreenWidth] = useState(1440);
  const [layoutConfig, setLayoutConfig] = useState<LayoutConfig | null>(null);
  const [layoutStyles, setLayoutStyles] = useState<any>({});
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateScreenWidth = () => {
      if (containerRef.current) {
        setScreenWidth(containerRef.current.offsetWidth);
      }
    };

    updateScreenWidth();
    window.addEventListener('resize', updateScreenWidth);
    return () => window.removeEventListener('resize', updateScreenWidth);
  }, []);

  useEffect(() => {
    const responsiveLayout = layoutEngine.getResponsiveLayout(slide, screenWidth);
    setLayoutConfig(responsiveLayout);
    setLayoutStyles(layoutEngine.generateLayoutStyles(responsiveLayout, slide, isEditing));
  }, [slide, screenWidth, isEditing]);

  if (!layoutConfig) {
    return <div>Loading layout...</div>;
  }

  const renderTitle = () => {
    const titleStyle = layoutStyles.title;
    
    return (
      <div className="title" style={titleStyle}>
        {isEditing && !isPreview ? (
          <Input
            value={slide.title}
            onChange={(e) => onUpdate?.('title', e.target.value)}
            className="w-full text-center border-none p-0 h-auto bg-transparent"
            style={{
              fontSize: layoutConfig.breakpoints.desktop.titleSize,
              fontWeight: 'bold'
            }}
          />
        ) : (
          <h1 
            className="font-bold leading-tight"
            style={{
              fontSize: layoutConfig.breakpoints.desktop.titleSize
            }}
          >
            {slide.title}
          </h1>
        )}
      </div>
    );
  };

  const renderContent = () => {
    const contentStyle = layoutStyles.content;
    
    const renderContentItem = (item: string, index: number) => {
      const isEditingMode = isEditing && !isPreview;
      
      return (
        <div key={index} className="content-item">
          {isEditingMode ? (
            <div className="flex items-center gap-2">
              <Input
                value={item}
                onChange={(e) => onUpdateBulletPoint?.(index, e.target.value)}
                className="flex-1"
                style={{
                  fontSize: layoutConfig.breakpoints.desktop.bodySize
                }}
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDeleteBulletPoint?.(index)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <p 
              className="font-medium leading-relaxed"
              style={{
                fontSize: layoutConfig.breakpoints.desktop.bodySize
              }}
            >
              {item}
            </p>
          )}
        </div>
      );
    };

    return (
      <div className="content" style={contentStyle}>
        {slide.content.map(renderContentItem)}
        
        {isEditing && !isPreview && onAddBulletPoint && (
          <Button
            variant="outline"
            onClick={onAddBulletPoint}
            className="mt-4"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Content
          </Button>
        )}
      </div>
    );
  };

  const renderImage = () => {
    if (!slide.image?.dataUrl) return null;
    
    const imageStyle = layoutStyles.image;
    
    return (
      <div className="image" style={imageStyle}>
        <img 
          src={slide.image.dataUrl} 
          alt={slide.image.caption || 'Slide image'}
          className="w-full h-full object-cover"
          style={{
            borderRadius: slide.image.style === 'rounded' ? '12px' : 
                         slide.image.style === 'circle' ? '50%' : '0',
            boxShadow: slide.image.style === 'shadow' ? '0 10px 25px rgba(0, 0, 0, 0.15)' : 'none',
            border: slide.image.style === 'border' ? '3px solid #e5e7eb' : 'none'
          }}
        />
        {isEditing && !isPreview && onRemoveImage && (
          <Button
            variant="destructive"
            size="sm"
            onClick={onRemoveImage}
            className="absolute top-2 right-2"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </div>
    );
  };

  const renderChart = () => {
    if (!slide.chart?.data || slide.chart.data.length === 0) return null;
    
    const chartStyle = layoutStyles.chart;
    
    const renderChartComponent = () => {
      switch (slide.chart?.type) {
        case 'bar':
          return (
            <ResponsiveContainer width="100%" height={400}>
              <RechartsBarChart data={slide.chart.data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#3b82f6" />
              </RechartsBarChart>
            </ResponsiveContainer>
          );
        
        case 'line':
          return (
            <ResponsiveContainer width="100%" height={400}>
              <RechartsLineChart data={slide.chart.data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="value" stroke="#3b82f6" />
              </RechartsLineChart>
            </ResponsiveContainer>
          );
        
        case 'pie':
          return (
            <ResponsiveContainer width="100%" height={400}>
              <RechartsPieChart>
                <Pie
                  data={slide.chart.data}
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  outerRadius={200}
                  fill="#3b82f6"
                  label
                />
                <Tooltip />
                <Legend />
              </RechartsPieChart>
            </ResponsiveContainer>
          );
        
        case 'donut':
          return (
            <ResponsiveContainer width="100%" height={400}>
              <RechartsPieChart>
                <Pie
                  data={slide.chart.data}
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  innerRadius={100}
                  outerRadius={200}
                  fill="#3b82f6"
                  label
                />
                <Tooltip />
                <Legend />
              </RechartsPieChart>
            </ResponsiveContainer>
          );
        
        case 'area':
          return (
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={slide.chart.data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="value" stroke="#3b82f6" fill="#93c5fd" />
              </AreaChart>
            </ResponsiveContainer>
          );
        
        default:
          return null;
      }
    };

    return (
      <div className="chart" style={chartStyle}>
        {renderChartComponent()}
      </div>
    );
  };

  const renderLayoutSpecific = () => {
    switch (layoutConfig.id) {
      case 'hero':
        return (
          <div className="flex-1 flex items-center justify-center text-center">
            <div className="max-w-4xl">
              {renderTitle()}
              {renderContent()}
            </div>
          </div>
        );

      case 'text-left-image-right':
        return (
          <div className="flex-1 flex items-stretch gap-8">
            <div className="flex-1 space-y-6">
              {renderTitle()}
              {renderContent()}
            </div>
            {renderImage()}
          </div>
        );

      case 'image-left-text-right':
        return (
          <div className="flex-1 flex items-stretch gap-8">
            {renderImage()}
            <div className="flex-1 space-y-6">
              {renderTitle()}
              {renderContent()}
            </div>
          </div>
        );

      case 'two-column':
        return (
          <>
            {renderTitle()}
            <div className="flex-1 grid grid-cols-2 gap-8">
              {[0, 1].map((columnIndex) => (
                <div key={columnIndex} className="space-y-4">
                  {slide.content
                    .filter((_, index) => index % 2 === columnIndex)
                    .map((item, index) => (
                      <div key={index} className="p-4 rounded-xl bg-white/80 backdrop-blur-sm hover:bg-white/90 transition-all duration-300 shadow-sm">
                        {isEditing && !isPreview ? (
                          <div className="flex items-center gap-2">
                            <Input
                              value={item}
                              onChange={(e) => onUpdateBulletPoint?.(index * 2 + columnIndex, e.target.value)}
                              className="flex-1"
                            />
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onDeleteBulletPoint?.(index * 2 + columnIndex)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        ) : (
                          <p className="font-medium leading-relaxed">{item}</p>
                        )}
                      </div>
                    ))}
                </div>
              ))}
            </div>
          </>
        );

      case 'three-column':
        return (
          <>
            {renderTitle()}
            <div className="flex-1 grid grid-cols-3 gap-6">
              {[0, 1, 2].map((columnIndex) => (
                <div key={columnIndex} className="space-y-4">
                  {slide.content
                    .filter((_, index) => index % 3 === columnIndex)
                    .map((item, index) => (
                      <div key={index} className="p-4 rounded-xl bg-white/80 backdrop-blur-sm hover:bg-white/90 transition-all duration-300 shadow-sm">
                        {isEditing && !isPreview ? (
                          <div className="flex items-center gap-2">
                            <Input
                              value={item}
                              onChange={(e) => onUpdateBulletPoint?.(index * 3 + columnIndex, e.target.value)}
                              className="flex-1"
                            />
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onDeleteBulletPoint?.(index * 3 + columnIndex)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        ) : (
                          <p className="font-medium leading-relaxed">{item}</p>
                        )}
                      </div>
                    ))}
                </div>
              ))}
            </div>
          </>
        );

      case 'stats':
        return (
          <>
            {renderTitle()}
            <div className="grid grid-cols-2 gap-8 flex-1">
              {slide.content.map((stat, index) => {
                const [number, ...rest] = stat.split(' ');
                const description = rest.join(' ');
                return (
                  <div key={index} className="text-center p-8 rounded-2xl bg-white/90 backdrop-blur-sm border border-white/20 hover:bg-white/95 transition-all duration-300 shadow-lg">
                    <div className="text-5xl font-bold text-blue-600 mb-3">{number}</div>
                    <div className="text-lg text-gray-700 font-medium leading-relaxed">{description}</div>
                  </div>
                );
              })}
            </div>
          </>
        );

      case 'chart-large':
        return (
          <>
            {renderTitle()}
            <div className="flex-1 flex items-center justify-center">
              {renderChart()}
            </div>
          </>
        );

      case 'chart-sidebar':
        return (
          <>
            {renderTitle()}
            <div className="flex-1 flex gap-8">
              <div className="flex-1 flex flex-col items-center justify-center">
                {renderChart()}
              </div>
              <div className="flex-1 space-y-6">
                {renderContent()}
              </div>
            </div>
          </>
        );

      case 'process':
        return (
          <>
            {renderTitle()}
            <div className="flex-1 flex items-center justify-center">
              <div className="flex items-center gap-8 overflow-x-auto pb-4">
                {slide.content.map((step, index) => (
                  <div key={index} className="flex items-center min-w-max">
                    <div className="flex flex-col items-center">
                      <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                        {index + 1}
                      </div>
                      <div className="mt-4 max-w-[250px] text-center">
                        <p className="font-semibold text-lg leading-relaxed">{step}</p>
                      </div>
                    </div>
                    {index < slide.content.length - 1 && (
                      <div className="w-16 h-1 bg-blue-600 mx-4 rounded-full" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        );

      case 'timeline':
        return (
          <>
            {renderTitle()}
            <div className="flex-1 flex items-center justify-center">
              <ResponsiveContainer width="100%" height={400}>
                <RechartsLineChart data={slide.content.map((item, index) => ({ name: item, date: index }))}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" type="number" domain={[0, slide.content.length]} />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="date" stroke="#3b82f6" />
                </RechartsLineChart>
              </ResponsiveContainer>
            </div>
          </>
        );

      case 'quote':
        return (
          <div className="flex-1 flex items-center justify-center text-center">
            <div className="max-w-4xl">
              <div className="text-6xl text-blue-400 mb-8 opacity-50">"</div>
              <blockquote className="text-4xl font-light italic text-gray-700 mb-8 leading-relaxed">
                "{slide.content[0]}"
              </blockquote>
              <div className="text-2xl font-semibold text-blue-600">
                {slide.content[1] || slide.title}
              </div>
            </div>
          </div>
        );

      case 'team':
        return (
          <>
            {renderTitle()}
            <div className="grid grid-cols-3 gap-8">
              {slide.content.map((member, index) => (
                <div key={index} className="text-center p-6 rounded-2xl bg-white/90 backdrop-blur-sm border border-white/20 hover:bg-white/95 transition-all duration-300 shadow-lg">
                  <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                    <div className="w-10 h-10 bg-blue-600 rounded-full" />
                  </div>
                  <div className="font-semibold text-lg text-gray-900">{member}</div>
                  <div className="text-sm text-gray-600">Role</div>
                </div>
              ))}
            </div>
          </>
        );

      case 'contact':
        return (
          <>
            {renderTitle()}
            <div className="grid grid-cols-3 gap-8">
              {slide.content.map((item, index) => {
                const [icon, text] = item.split(' ');
                return (
                  <div key={index} className="text-center p-6 rounded-2xl bg-white/90 backdrop-blur-sm border border-white/20 hover:bg-white/95 transition-all duration-300 shadow-lg">
                    <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                      <div className="w-10 h-10 bg-blue-600 rounded-full" />
                    </div>
                    <div className="font-semibold text-lg text-gray-900">{text}</div>
                    <div className="text-sm text-gray-600">{item.split(' ')[1]}</div>
                  </div>
                );
              })}
            </div>
          </>
        );

      default:
        return (
          <>
            {renderTitle()}
            <div className="flex-1 space-y-4">
              {slide.content.map((point, index) => (
                <div key={index} className="flex items-start gap-4 p-4 rounded-lg bg-white/50 backdrop-blur-sm hover:bg-white/70 transition-all duration-300">
                  <div className="w-3 h-3 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
                  {isEditing && !isPreview ? (
                    <div className="flex-1 flex items-center gap-2">
                      <Input
                        value={point}
                        onChange={(e) => onUpdateBulletPoint?.(index, e.target.value)}
                        className="flex-1"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDeleteBulletPoint?.(index)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <p className="flex-1 font-medium">{point}</p>
                  )}
                </div>
              ))}
            </div>
          </>
        );
    }
  };

  const getBackgroundStyle = () => {
    if (!slide.background) return {};
    
    if (slide.background.type === 'gradient' && slide.background.gradient) {
      const { from, to, direction } = slide.background.gradient;
      return {
        background: `linear-gradient(${direction}, ${from}, ${to})`
      };
    }
    
    if (slide.background.type === 'solid') {
      return { backgroundColor: slide.background.color };
    }
    
    if (slide.background.type === 'image' && slide.image?.dataUrl) {
      return {
        backgroundImage: `url(${slide.image.dataUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      };
    }
    
    return {};
  };

  return (
    <div 
      ref={containerRef}
      className={`layout-renderer ${className}`}
      style={{
        ...layoutStyles.container,
        ...getBackgroundStyle()
      }}
    >
      {renderLayoutSpecific()}
    </div>
  );
} 