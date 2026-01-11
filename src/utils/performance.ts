/**
 * Performance Profiling Utilities for React Magic
 * 
 * This module provides tools for detecting frame drops and measuring
 * performance in complex 3D scenes during video rendering.
 */

export interface PerformanceMetrics {
  frameNumber: number;
  renderTime: number; // Time in milliseconds to render this frame
  estimatedFps: number; // Estimated FPS based on recent frames
  memoryUsage?: number; // Memory usage in MB (when available)
  droppedFrames: number; // Number of frames that exceeded the target render time
  totalFrames: number; // Total frames processed
}

export interface PerformanceThresholds {
  maxRenderTime: number; // Maximum acceptable render time per frame in ms
  minFps: number; // Minimum acceptable FPS
  sampleSize: number; // Number of frames to average over for FPS calculation
}

const DEFAULT_THRESHOLDS: PerformanceThresholds = {
  maxRenderTime: 33, // ~30fps (1000ms/30fps ≈ 33ms per frame)
  minFps: 25, // Allow some buffer below target FPS
  sampleSize: 10, // Average FPS over 10 frames
};

// Store performance history for FPS calculations
const performanceHistory: PerformanceMetrics[] = [];

/**
 * Measures the performance of a single frame rendering operation
 * @param frameNumber The current frame number
 * @param renderOperation A function that performs the frame rendering
 * @param thresholds Performance thresholds to compare against
 * @returns Performance metrics for this frame
 */
export const measureFramePerformance = async (
  frameNumber: number,
  renderOperation: () => Promise<void> | void,
  thresholds: PerformanceThresholds = DEFAULT_THRESHOLDS
): Promise<PerformanceMetrics> => {
  const startTime = performance.now();
  
  // Execute the rendering operation
  const renderResult = renderOperation();
  if (renderResult instanceof Promise) {
    await renderResult;
  }
  
  const renderTime = performance.now() - startTime;
  
  // Get memory usage if available (not supported in all environments)
  let memoryUsage: number | undefined;
  if ('memory' in performance) {
    memoryUsage = (performance as any).memory.usedJSHeapSize / (1024 * 1024); // Convert to MB
  }
  
  // Calculate estimated FPS based on recent frames
  const estimatedFps = calculateEstimatedFps(renderTime, thresholds.sampleSize);
  
  // Determine if this frame caused a drop based on thresholds
  const droppedFrame = renderTime > thresholds.maxRenderTime;
  
  // Create and store metrics
  const metrics: PerformanceMetrics = {
    frameNumber,
    renderTime,
    estimatedFps,
    memoryUsage,
    droppedFrames: droppedFrame ? 1 : 0,
    totalFrames: performanceHistory.length + 1,
  };
  
  performanceHistory.push(metrics);
  
  // Keep history to a reasonable size
  if (performanceHistory.length > thresholds.sampleSize * 2) {
    performanceHistory.shift();
  }
  
  return metrics;
};

/**
 * Calculates estimated FPS based on recent frame render times
 * @param currentRenderTime The render time of the current frame
 * @param sampleSize Number of frames to average over
 * @returns Estimated FPS
 */
const calculateEstimatedFps = (currentRenderTime: number, sampleSize: number): number => {
  // If we don't have enough history, use the current frame's implied FPS
  if (performanceHistory.length === 0) {
    return 1000 / currentRenderTime;
  }
  
  // Take the most recent frames up to sampleSize
  const recentFrames = performanceHistory.slice(-sampleSize);
  
  // Calculate average render time
  const avgRenderTime = recentFrames.reduce(
    (sum, metric) => sum + metric.renderTime, 
    0
  ) / recentFrames.length;
  
  return 1000 / avgRenderTime;
};

/**
 * Checks if performance thresholds are being met
 * @param metrics Performance metrics to evaluate
 * @param thresholds Performance thresholds to compare against
 * @returns True if performance is within acceptable limits
 */
export const isPerformanceAcceptable = (
  metrics: PerformanceMetrics,
  thresholds: PerformanceThresholds = DEFAULT_THRESHOLDS
): boolean => {
  return (
    metrics.renderTime <= thresholds.maxRenderTime &&
    metrics.estimatedFps >= thresholds.minFps
  );
};

/**
 * Gets a summary of performance over a range of frames
 * @param startFrame Starting frame number (inclusive)
 * @param endFrame Ending frame number (inclusive)
 * @returns Summary of performance metrics for the frame range
 */
export const getPerformanceSummary = (
  startFrame?: number,
  endFrame?: number
): {
  avgRenderTime: number;
  minRenderTime: number;
  maxRenderTime: number;
  avgFps: number;
  droppedFrameCount: number;
  totalFrames: number;
  percentageDropped: number;
} => {
  const relevantMetrics = performanceHistory.filter(metric => {
    if (startFrame !== undefined && metric.frameNumber < startFrame) return false;
    if (endFrame !== undefined && metric.frameNumber > endFrame) return false;
    return true;
  });
  
  if (relevantMetrics.length === 0) {
    return {
      avgRenderTime: 0,
      minRenderTime: 0,
      maxRenderTime: 0,
      avgFps: 0,
      droppedFrameCount: 0,
      totalFrames: 0,
      percentageDropped: 0,
    };
  }
  
  const renderTimes = relevantMetrics.map(m => m.renderTime);
  const droppedFrames = relevantMetrics.filter(m => m.renderTime > DEFAULT_THRESHOLDS.maxRenderTime);
  
  return {
    avgRenderTime: renderTimes.reduce((sum, t) => sum + t, 0) / renderTimes.length,
    minRenderTime: Math.min(...renderTimes),
    maxRenderTime: Math.max(...renderTimes),
    avgFps: 1000 / (renderTimes.reduce((sum, t) => sum + t, 0) / renderTimes.length),
    droppedFrameCount: droppedFrames.length,
    totalFrames: relevantMetrics.length,
    percentageDropped: (droppedFrames.length / relevantMetrics.length) * 100,
  };
};

/**
 * Resets the performance history
 */
export const resetPerformanceHistory = (): void => {
  performanceHistory.length = 0;
};

/**
 * Logs performance warnings when thresholds are exceeded
 * @param metrics Performance metrics to evaluate
 * @param thresholds Performance thresholds to compare against
 */
export const logPerformanceWarnings = (
  metrics: PerformanceMetrics,
  thresholds: PerformanceThresholds = DEFAULT_THRESHOLDS
): void => {
  if (metrics.renderTime > thresholds.maxRenderTime) {
    console.warn(
      `⚠️  Frame ${metrics.frameNumber} exceeded render time threshold: ` +
      `${metrics.renderTime.toFixed(2)}ms > ${thresholds.maxRenderTime}ms`
    );
  }
  
  if (metrics.estimatedFps < thresholds.minFps) {
    console.warn(
      `⚠️  Estimated FPS below threshold at frame ${metrics.frameNumber}: ` +
      `${metrics.estimatedFps.toFixed(2)} FPS < ${thresholds.minFps} FPS`
    );
  }
};