import { ProgressUpdate, ProgressStage, ProgressTrackerConfig } from './types';

export class ProgressTracker {
  private stages: Map<string, ProgressStage> = new Map();
  private currentStage: string | null = null;
  private startTime: number = 0;
  private endTime: number = 0;
  private onProgressCallback?: (progress: ProgressUpdate) => void;
  private config: ProgressTrackerConfig;
  private metrics: {
    totalTime: number;
    stageTimes: Record<string, number>;
    errors: string[];
    retries: Record<string, number>;
  };

  constructor(config: ProgressTrackerConfig = {}) {
    this.config = {
      enableLogging: true,
      enableMetrics: true,
      maxRetries: 3,
      retryDelay: 1000,
      ...config
    };

    this.metrics = {
      totalTime: 0,
      stageTimes: {},
      errors: [],
      retries: {}
    };
  }

  /**
   * Start tracking progress
   */
  start(
    initialMessage: string = 'Starting operation...',
    onProgress?: (progress: ProgressUpdate) => void
  ): void {
    this.startTime = Date.now();
    this.currentStage = 'initialization';
    this.onProgressCallback = onProgress;
    this.stages.clear();
    this.metrics = {
      totalTime: 0,
      stageTimes: {},
      errors: [],
      retries: {}
    };

    // Add initial stage
    this.addStage('initialization', 5, initialMessage);
    this.updateStage('initialization', 0, initialMessage);

    if (this.config.enableLogging) {
      console.log(`[ProgressTracker] Started: ${initialMessage}`);
    }
  }

  /**
   * Add a new stage to track
   */
  addStage(
    name: string, 
    weight: number, 
    message: string = ''
  ): void {
    const stage: ProgressStage = {
      name,
      weight,
      status: 'pending',
      progress: 0,
      message
    };

    this.stages.set(name, stage);

    if (this.config.enableLogging) {
      console.log(`[ProgressTracker] Added stage: ${name} (weight: ${weight})`);
    }
  }

  /**
   * Update current stage progress
   */
  update(
    percentage: number, 
    message?: string
  ): void {
    if (!this.currentStage) {
      throw new Error('ProgressTracker not started');
    }

    this.updateStage(this.currentStage, percentage, message);
  }

  /**
   * Update specific stage progress
   */
  updateStage(
    stageName: string, 
    percentage: number, 
    message?: string
  ): void {
    const stage = this.stages.get(stageName);
    if (!stage) {
      throw new Error(`Stage '${stageName}' not found`);
    }

    // Update stage
    stage.status = 'running';
    stage.progress = Math.max(0, Math.min(100, percentage));
    if (message) {
      stage.message = message;
    }

    if (stage.status === 'running' && !stage.startTime) {
      stage.startTime = Date.now();
    }

    // Calculate overall progress
    const overallProgress = this.calculateOverallProgress();
    const overallMessage = this.getOverallMessage();

    // Emit progress update
    const progressUpdate: ProgressUpdate = {
      percentage: overallProgress,
      message: overallMessage,
      stage: this.getCurrentStageType(),
      details: {
        currentStage: stageName,
        stageProgress: percentage,
        stageMessage: message,
        totalStages: this.stages.size,
        completedStages: this.getCompletedStages().length
      },
      timestamp: Date.now()
    };

    this.emitProgress(progressUpdate);

    if (this.config.enableLogging) {
      console.log(`[ProgressTracker] ${stageName}: ${percentage}% - ${message || stage.message}`);
    }
  }

  /**
   * Complete current stage
   */
  completeStage(stageName: string, message?: string): void {
    const stage = this.stages.get(stageName);
    if (!stage) {
      throw new Error(`Stage '${stageName}' not found`);
    }

    stage.status = 'completed';
    stage.progress = 100;
    stage.endTime = Date.now();
    if (message) {
      stage.message = message;
    }

    // Calculate stage time
    if (stage.startTime && stage.endTime) {
      this.metrics.stageTimes[stageName] = stage.endTime - stage.startTime;
    }

    if (this.config.enableLogging) {
      console.log(`[ProgressTracker] Completed stage: ${stageName}`);
    }
  }

  /**
   * Mark stage as error
   */
  errorStage(stageName: string, error: string): void {
    const stage = this.stages.get(stageName);
    if (!stage) {
      throw new Error(`Stage '${stageName}' not found`);
    }

    stage.status = 'error';
    stage.message = `Error: ${error}`;
    stage.endTime = Date.now();

    this.metrics.errors.push(`${stageName}: ${error}`);

    if (this.config.enableLogging) {
      console.error(`[ProgressTracker] Error in stage ${stageName}: ${error}`);
    }
  }

  /**
   * Complete all tracking
   */
  complete(message: string = 'Operation completed'): void {
    this.endTime = Date.now();
    this.metrics.totalTime = this.endTime - this.startTime;

    // Complete all pending stages
    for (const [stageName, stage] of this.stages) {
      if (stage.status === 'pending' || stage.status === 'running') {
        this.completeStage(stageName);
      }
    }

    const finalProgress: ProgressUpdate = {
      percentage: 100,
      message,
      stage: 'complete',
      details: {
        totalTime: this.metrics.totalTime,
        stageTimes: this.metrics.stageTimes,
        errors: this.metrics.errors,
        totalStages: this.stages.size,
        completedStages: this.getCompletedStages().length
      },
      timestamp: Date.now()
    };

    this.emitProgress(finalProgress);

    if (this.config.enableLogging) {
      console.log(`[ProgressTracker] Completed in ${this.metrics.totalTime}ms`);
    }
  }

  /**
   * Handle error
   */
  error(errorMessage: string): void {
    this.endTime = Date.now();
    this.metrics.totalTime = this.endTime - this.startTime;

    const errorProgress: ProgressUpdate = {
      percentage: this.calculateOverallProgress(),
      message: `Error: ${errorMessage}`,
      stage: 'error',
      details: {
        error: errorMessage,
        totalTime: this.metrics.totalTime,
        stageTimes: this.metrics.stageTimes,
        errors: [...this.metrics.errors, errorMessage],
        currentStage: this.currentStage
      },
      timestamp: Date.now()
    };

    this.emitProgress(errorProgress);

    if (this.config.enableLogging) {
      console.error(`[ProgressTracker] Error: ${errorMessage}`);
    }
  }

  /**
   * Set current stage
   */
  setCurrentStage(stageName: string): void {
    if (!this.stages.has(stageName)) {
      throw new Error(`Stage '${stageName}' not found`);
    }

    this.currentStage = stageName;

    if (this.config.enableLogging) {
      console.log(`[ProgressTracker] Current stage: ${stageName}`);
    }
  }

  /**
   * Get current stage
   */
  getCurrentStage(): string | null {
    return this.currentStage;
  }

  /**
   * Get all stages
   */
  getStages(): ProgressStage[] {
    return Array.from(this.stages.values());
  }

  /**
   * Get completed stages
   */
  getCompletedStages(): ProgressStage[] {
    return Array.from(this.stages.values()).filter(stage => stage.status === 'completed');
  }

  /**
   * Get stage by name
   */
  getStage(stageName: string): ProgressStage | undefined {
    return this.stages.get(stageName);
  }

  /**
   * Get generation time
   */
  getGenerationTime(): number {
    if (this.endTime && this.startTime) {
      return this.endTime - this.startTime;
    }
    return Date.now() - this.startTime;
  }

  /**
   * Get metrics
   */
  getMetrics(): any {
    return {
      ...this.metrics,
      stages: this.getStages(),
      currentStage: this.currentStage,
      isComplete: this.endTime > 0
    };
  }

  /**
   * Reset tracker
   */
  reset(): void {
    this.stages.clear();
    this.currentStage = null;
    this.startTime = 0;
    this.endTime = 0;
    this.onProgressCallback = undefined;
    this.metrics = {
      totalTime: 0,
      stageTimes: {},
      errors: [],
      retries: {}
    };
  }

  /**
   * Calculate overall progress across all stages
   */
  private calculateOverallProgress(): number {
    let totalWeight = 0;
    let weightedProgress = 0;

    for (const stage of this.stages.values()) {
      totalWeight += stage.weight;
      
      if (stage.status === 'completed') {
        weightedProgress += stage.weight;
      } else if (stage.status === 'running') {
        weightedProgress += (stage.weight * stage.progress) / 100;
      }
    }

    return totalWeight > 0 ? Math.round((weightedProgress / totalWeight) * 100) : 0;
  }

  /**
   * Get overall message
   */
  private getOverallMessage(): string {
    if (this.currentStage) {
      const stage = this.stages.get(this.currentStage);
      if (stage) {
        return stage.message;
      }
    }

    const completedStages = this.getCompletedStages();
    if (completedStages.length === this.stages.size) {
      return 'Operation completed';
    }

    return 'Processing...';
  }

  /**
   * Get current stage type
   */
  private getCurrentStageType(): ProgressUpdate['stage'] {
    if (this.endTime > 0) {
      return this.metrics.errors.length > 0 ? 'error' : 'complete';
    }

    if (!this.currentStage) {
      return 'theme';
    }

    // Map stage names to types
    const stageTypeMap: Record<string, ProgressUpdate['stage']> = {
      'theme': 'theme',
      'layout': 'layout',
      'visuals': 'visuals',
      'compilation': 'compilation'
    };

    return stageTypeMap[this.currentStage] || 'theme';
  }

  /**
   * Emit progress update
   */
  private emitProgress(progress: ProgressUpdate): void {
    if (this.onProgressCallback) {
      try {
        this.onProgressCallback(progress);
      } catch (error) {
        console.error('[ProgressTracker] Error in progress callback:', error);
      }
    }
  }

  /**
   * Retry stage with exponential backoff
   */
  async retryStage(
    stageName: string, 
    operation: () => Promise<any>,
    maxRetries: number = this.config.maxRetries || 3
  ): Promise<any> {
    const retryCount = this.metrics.retries[stageName] || 0;
    
    if (retryCount >= maxRetries) {
      throw new Error(`Max retries (${maxRetries}) exceeded for stage '${stageName}'`);
    }

    try {
      this.metrics.retries[stageName] = retryCount + 1;
      this.updateStage(stageName, 0, `Retrying... (attempt ${retryCount + 1})`);
      
      const result = await operation();
      
      this.completeStage(stageName, 'Retry successful');
      return result;
      
    } catch (error) {
      const delay = this.config.retryDelay! * Math.pow(2, retryCount);
      
      this.updateStage(stageName, 0, `Retry failed, waiting ${delay}ms...`);
      
      await new Promise(resolve => setTimeout(resolve, delay));
      
      return this.retryStage(stageName, operation, maxRetries);
    }
  }

  /**
   * Create a sub-tracker for nested operations
   */
  createSubTracker(
    parentStage: string,
    subStages: Array<{ name: string; weight: number; message: string }>
  ): ProgressTracker {
    const subTracker = new ProgressTracker(this.config);
    
    // Add sub-stages
    subStages.forEach(({ name, weight, message }) => {
      subTracker.addStage(name, weight, message);
    });

    // Hook into sub-tracker progress
    subTracker.onProgressCallback = (progress) => {
      // Update parent stage based on sub-progress
      const parentProgress = (progress.percentage / 100) * 100;
      this.updateStage(parentStage, parentProgress, progress.message);
    };

    return subTracker;
  }
} 