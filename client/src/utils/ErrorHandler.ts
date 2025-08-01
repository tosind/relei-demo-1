import { ErrorInfo, ErrorContext, ErrorHandlerConfig } from '../core/types';

export class ErrorHandler {
  private config: ErrorHandlerConfig;
  private errorLog: ErrorInfo[] = [];
  private retryCounts: Map<string, number> = new Map();

  constructor(config: ErrorHandlerConfig = {}) {
    this.config = {
      enableLogging: true,
      enableReporting: false,
      maxRetries: 3,
      retryDelay: 1000,
      fallbackStrategies: ['simplify', 'useDefaults', 'skip'],
      ...config
    };
  }

  /**
   * Handle error with context
   */
  handleError(
    error: any, 
    context?: ErrorContext
  ): ErrorInfo {
    const errorInfo = this.analyzeError(error, context);
    
    // Log error
    if (this.config.enableLogging) {
      this.logError(errorInfo);
    }

    // Report error if enabled
    if (this.config.enableReporting) {
      this.reportError(errorInfo);
    }

    // Add to error log
    this.errorLog.push(errorInfo);

    return errorInfo;
  }

  /**
   * Analyze error and create structured error info
   */
  private analyzeError(error: any, context?: ErrorContext): ErrorInfo {
    const errorType = this.categorizeError(error);
    const message = this.extractErrorMessage(error);
    const code = this.generateErrorCode(error, errorType);
    const retryable = this.isRetryableError(error, errorType);

    return {
      type: errorType,
      message: this.makeUserFriendly(message),
      code,
      details: {
        originalError: error,
        context,
        stack: error.stack,
        timestamp: Date.now()
      },
      timestamp: Date.now(),
      retryable
    };
  }

  /**
   * Categorize error type
   */
  private categorizeError(error: any): ErrorInfo['type'] {
    if (error.name === 'NetworkError' || error.message?.includes('network')) {
      return 'network';
    }
    
    if (error.name === 'OpenAIError' || error.message?.includes('openai')) {
      return 'theme';
    }
    
    if (error.name === 'LayoutError' || error.message?.includes('layout')) {
      return 'layout';
    }
    
    if (error.name === 'VisualError' || error.message?.includes('visual')) {
      return 'visual';
    }
    
    if (error.name === 'CompilationError' || error.message?.includes('compilation')) {
      return 'compilation';
    }
    
    return 'unknown';
  }

  /**
   * Extract error message
   */
  private extractErrorMessage(error: any): string {
    if (typeof error === 'string') {
      return error;
    }
    
    if (error.message) {
      return error.message;
    }
    
    if (error.error?.message) {
      return error.error.message;
    }
    
    return 'An unexpected error occurred';
  }

  /**
   * Generate error code
   */
  private generateErrorCode(error: any, type: ErrorInfo['type']): string {
    const prefix = type.toUpperCase();
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 6);
    
    return `${prefix}_${timestamp}_${random}`;
  }

  /**
   * Check if error is retryable
   */
  private isRetryableError(error: any, type: ErrorInfo['type']): boolean {
    // Network errors are usually retryable
    if (type === 'network') {
      return true;
    }
    
    // Rate limit errors are retryable
    if (error.status === 429 || error.message?.includes('rate limit')) {
      return true;
    }
    
    // Timeout errors are retryable
    if (error.name === 'TimeoutError' || error.message?.includes('timeout')) {
      return true;
    }
    
    // API errors with 5xx status codes are retryable
    if (error.status >= 500 && error.status < 600) {
      return true;
    }
    
    return false;
  }

  /**
   * Make error message user-friendly
   */
  private makeUserFriendly(message: string): string {
    // Remove technical details
    let friendlyMessage = message
      .replace(/Error: /g, '')
      .replace(/\[.*?\]/g, '')
      .replace(/at .*?:\d+:\d+/g, '')
      .trim();

    // Map common technical errors to user-friendly messages
    const errorMappings: Record<string, string> = {
      'network': 'Connection issue. Please check your internet connection and try again.',
      'timeout': 'The operation took too long. Please try again.',
      'rate limit': 'Too many requests. Please wait a moment and try again.',
      'unauthorized': 'Authentication failed. Please check your API key.',
      'not found': 'The requested resource was not found.',
      'validation': 'Invalid input provided. Please check your data and try again.',
      'server error': 'Server error occurred. Please try again later.',
      'openai': 'AI service temporarily unavailable. Using fallback options.',
      'layout': 'Layout generation failed. Using simple layout.',
      'visual': 'Visual enhancement failed. Continuing without enhancements.',
      'compilation': 'Compilation failed. Using basic presentation.'
    };

    // Check for specific error patterns
    for (const [pattern, friendly] of Object.entries(errorMappings)) {
      if (friendlyMessage.toLowerCase().includes(pattern)) {
        return friendly;
      }
    }

    // Default user-friendly message
    return friendlyMessage || 'Something went wrong. Please try again.';
  }

  /**
   * Log error
   */
  private logError(errorInfo: ErrorInfo): void {
    const logEntry = {
      timestamp: new Date().toISOString(),
      type: errorInfo.type,
      code: errorInfo.code,
      message: errorInfo.message,
      retryable: errorInfo.retryable,
      context: errorInfo.details?.context
    };

    if (errorInfo.type === 'error') {
      console.error('[ErrorHandler]', logEntry);
    } else {
      console.warn('[ErrorHandler]', logEntry);
    }
  }

  /**
   * Report error to external service
   */
  private reportError(errorInfo: ErrorInfo): void {
    // In a real implementation, you would send this to an error reporting service
    // like Sentry, LogRocket, or a custom endpoint
    try {
      // Example: send to error reporting service
      // await fetch('/api/errors', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(errorInfo)
      // });
    } catch (reportingError) {
      console.error('[ErrorHandler] Failed to report error:', reportingError);
    }
  }

  /**
   * Get fallback strategy for error type
   */
  getFallbackStrategy(errorType: ErrorInfo['type']): string {
    const strategyMap: Record<ErrorInfo['type'], string> = {
      'theme': 'useDefaults',
      'layout': 'simplify',
      'visual': 'skip',
      'compilation': 'simplify',
      'network': 'retry',
      'unknown': 'useDefaults'
    };

    return strategyMap[errorType] || 'useDefaults';
  }

  /**
   * Apply fallback strategy
   */
  applyFallbackStrategy(
    strategy: string, 
    context: any, 
    errorInfo: ErrorInfo
  ): any {
    switch (strategy) {
      case 'simplify':
        return this.simplifyOperation(context);
      
      case 'useDefaults':
        return this.useDefaultValues(context);
      
      case 'skip':
        return this.skipOperation(context);
      
      case 'retry':
        return this.retryOperation(context, errorInfo);
      
      default:
        return this.useDefaultValues(context);
    }
  }

  /**
   * Simplify operation
   */
  private simplifyOperation(context: any): any {
    // Return simplified version of the operation
    return {
      ...context,
      simplified: true,
      complexity: 'simple'
    };
  }

  /**
   * Use default values
   */
  private useDefaultValues(context: any): any {
    // Return default values for the operation
    return {
      ...context,
      useDefaults: true,
      fallback: true
    };
  }

  /**
   * Skip operation
   */
  private skipOperation(context: any): any {
    // Return context indicating operation was skipped
    return {
      ...context,
      skipped: true,
      reason: 'error_fallback'
    };
  }

  /**
   * Retry operation
   */
  private async retryOperation(
    context: any, 
    errorInfo: ErrorInfo
  ): Promise<any> {
    const operationKey = `${errorInfo.type}_${context.operation || 'unknown'}`;
    const currentRetries = this.retryCounts.get(operationKey) || 0;
    
    if (currentRetries >= (this.config.maxRetries || 3)) {
      throw new Error(`Max retries exceeded for ${operationKey}`);
    }

    this.retryCounts.set(operationKey, currentRetries + 1);
    
    // Wait before retrying
    const delay = (this.config.retryDelay || 1000) * Math.pow(2, currentRetries);
    await new Promise(resolve => setTimeout(resolve, delay));
    
    return context;
  }

  /**
   * Get error statistics
   */
  getErrorStats(): {
    total: number;
    byType: Record<string, number>;
    retryable: number;
    recent: ErrorInfo[];
  } {
    const byType: Record<string, number> = {};
    let retryable = 0;

    this.errorLog.forEach(error => {
      byType[error.type] = (byType[error.type] || 0) + 1;
      if (error.retryable) retryable++;
    });

    const recent = this.errorLog
      .filter(error => Date.now() - error.timestamp < 24 * 60 * 60 * 1000) // Last 24 hours
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 10);

    return {
      total: this.errorLog.length,
      byType,
      retryable,
      recent
    };
  }

  /**
   * Clear error log
   */
  clearErrorLog(): void {
    this.errorLog = [];
    this.retryCounts.clear();
  }

  /**
   * Get error by code
   */
  getErrorByCode(code: string): ErrorInfo | undefined {
    return this.errorLog.find(error => error.code === code);
  }

  /**
   * Get errors by type
   */
  getErrorsByType(type: ErrorInfo['type']): ErrorInfo[] {
    return this.errorLog.filter(error => error.type === type);
  }

  /**
   * Get recent errors
   */
  getRecentErrors(hours: number = 24): ErrorInfo[] {
    const cutoff = Date.now() - (hours * 60 * 60 * 1000);
    return this.errorLog
      .filter(error => error.timestamp > cutoff)
      .sort((a, b) => b.timestamp - a.timestamp);
  }

  /**
   * Validate error handling configuration
   */
  validateConfig(): {
    isValid: boolean;
    issues: string[];
  } {
    const issues: string[] = [];

    if (this.config.maxRetries && this.config.maxRetries < 0) {
      issues.push('maxRetries must be non-negative');
    }

    if (this.config.retryDelay && this.config.retryDelay < 0) {
      issues.push('retryDelay must be non-negative');
    }

    if (this.config.fallbackStrategies && this.config.fallbackStrategies.length === 0) {
      issues.push('fallbackStrategies cannot be empty');
    }

    return {
      isValid: issues.length === 0,
      issues
    };
  }

  /**
   * Create error context
   */
  createErrorContext(
    operation: string,
    stage: string,
    data?: any,
    options?: any
  ): ErrorContext {
    return {
      operation,
      stage,
      data,
      options,
      timestamp: Date.now()
    };
  }

  /**
   * Handle async operation with error handling
   */
  async handleAsyncOperation<T>(
    operation: () => Promise<T>,
    context: ErrorContext,
    fallback?: () => T
  ): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      const errorInfo = this.handleError(error, context);
      
      if (fallback) {
        return fallback();
      }
      
      throw new Error(errorInfo.message);
    }
  }

  /**
   * Handle sync operation with error handling
   */
  handleSyncOperation<T>(
    operation: () => T,
    context: ErrorContext,
    fallback?: () => T
  ): T {
    try {
      return operation();
    } catch (error) {
      const errorInfo = this.handleError(error, context);
      
      if (fallback) {
        return fallback();
      }
      
      throw new Error(errorInfo.message);
    }
  }
} 