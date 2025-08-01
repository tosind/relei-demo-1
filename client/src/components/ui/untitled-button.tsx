import React from 'react';
import { cn } from '@/lib/utils';

interface UntitledButtonProps {
  children: React.ReactNode;
  color?: 'primary' | 'secondary' | 'tertiary' | 'primary-destructive' | 'secondary-destructive' | 'tertiary-destructive' | 'link-gray' | 'link-color' | 'link-destructive';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'solid' | 'outline' | 'ghost';
  disabled?: boolean;
  isLoading?: boolean;
  showTextWhileLoading?: boolean;
  onClick?: () => void;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  iconLeading?: React.ReactNode;
  iconTrailing?: React.ReactNode;
  href?: string;
}

export function UntitledButton({
  children,
  color = 'primary',
  size = 'md',
  variant = 'solid',
  disabled = false,
  isLoading = false,
  showTextWhileLoading = true,
  onClick,
  className,
  type = 'button',
  iconLeading,
  iconTrailing,
  href,
}: UntitledButtonProps) {
  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm gap-2',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-3',
    xl: 'px-8 py-4 text-lg gap-3',
  };
  
  const colorClasses = {
    primary: {
      solid: 'bg-[#7e55d6] text-white hover:bg-[#6b47c4] focus:ring-[#7e55d6]',
              outline: 'border border-[#7e55d6] text-[#7e55d6] hover:bg-[#7e55d6]/10 focus:ring-[#7e55d6]',
        ghost: 'text-[#7e55d6] hover:bg-[#7e55d6]/10 focus:ring-[#7e55d6]',
    },
    secondary: {
      solid: 'bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500',
      outline: 'border border-gray-200/50 text-gray-600 hover:bg-gray-50 focus:ring-gray-500',
      ghost: 'text-gray-600 hover:bg-gray-50 focus:ring-gray-500',
    },
    tertiary: {
      solid: 'bg-white text-gray-900 border border-gray-200/50 hover:bg-gray-50 focus:ring-gray-500',
      outline: 'border border-gray-200/50 text-gray-700 hover:bg-gray-50 focus:ring-gray-500',
      ghost: 'text-gray-700 hover:bg-gray-50 focus:ring-gray-500',
    },
    'primary-destructive': {
      solid: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
      outline: 'border border-red-600 text-red-600 hover:bg-red-50 focus:ring-red-500',
      ghost: 'text-red-600 hover:bg-red-50 focus:ring-red-500',
    },
    'secondary-destructive': {
      solid: 'bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500',
      outline: 'border border-red-600 text-red-600 hover:bg-red-50 focus:ring-red-500',
      ghost: 'text-red-600 hover:bg-red-50 focus:ring-red-500',
    },
    'tertiary-destructive': {
      solid: 'bg-white text-red-600 border border-red-300 hover:bg-red-50 focus:ring-red-500',
      outline: 'border border-red-300 text-red-600 hover:bg-red-50 focus:ring-red-500',
      ghost: 'text-red-600 hover:bg-red-50 focus:ring-red-500',
    },
    'link-gray': {
      solid: 'bg-transparent text-gray-600 hover:text-gray-900 focus:ring-gray-500',
      outline: 'border border-transparent text-gray-600 hover:text-gray-900 focus:ring-gray-500',
      ghost: 'text-gray-600 hover:text-gray-900 focus:ring-gray-500',
    },
    'link-color': {
      solid: 'bg-transparent text-purple-600 hover:text-purple-700 focus:ring-purple-500',
      outline: 'border border-transparent text-purple-600 hover:text-purple-700 focus:ring-purple-500',
      ghost: 'text-purple-600 hover:text-purple-700 focus:ring-purple-500',
    },
    'link-destructive': {
      solid: 'bg-transparent text-red-600 hover:text-red-700 focus:ring-red-500',
      outline: 'border border-transparent text-red-600 hover:text-red-700 focus:ring-red-500',
      ghost: 'text-red-600 hover:text-red-700 focus:ring-red-500',
    },
  };

  const classes = cn(
    baseClasses,
    sizeClasses[size],
    colorClasses[color][variant],
    className
  );

  // Loading spinner component
  const LoadingSpinner = () => (
    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  );

  const content = (
    <>
      {isLoading && <LoadingSpinner />}
      {!isLoading && iconLeading && (
        <span className="flex-shrink-0" data-icon>
          {iconLeading}
        </span>
      )}
      {(showTextWhileLoading || !isLoading) && children}
      {!isLoading && iconTrailing && (
        <span className="flex-shrink-0" data-icon>
          {iconTrailing}
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        className={classes}
        onClick={onClick}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || isLoading}
      onClick={onClick}
    >
      {content}
    </button>
  );
} 