import { useEffect, useRef } from 'react';
import { useCurrentFrame } from 'remotion';
import {
  measureFramePerformance,
  isPerformanceAcceptable,
  logPerformanceWarnings,
  PerformanceMetrics,
  PerformanceThresholds,
  DEFAULT_THRESHOLDS,
} from '../utils/performance';

/**
 * Custom hook for monitoring performance in Remotion animations
 * 
 * This hook measures rendering performance per frame and alerts when
 * performance thresholds are exceeded, helping identify frame drops
 * in complex 3D scenes.
 * 
 * @param thresholds Performance thresholds to monitor against
 * @returns Current frame performance metrics
 */
export const usePerformanceMonitor = (
  thresholds: PerformanceThresholds = DEFAULT_THRESHOLDS
): PerformanceMetrics | null => {
  const frame = useCurrentFrame();
  const metricsRef = useRef<PerformanceMetrics | null>(null);
  
  useEffect(() => {
    // Create a mock render operation to measure performance
    // In a real scenario, this would wrap the actual rendering logic
    const renderOperation = () => {
      // This is where the actual frame rendering would happen
      // For now, we're just measuring the overhead of the animation logic
    };
    
    const measureAndStore = async () => {
      try {
        const metrics = await measureFramePerformance(frame, renderOperation, thresholds);
        metricsRef.current = metrics;
        
        // Check if performance is acceptable
        if (!isPerformanceAcceptable(metrics, thresholds)) {
          logPerformanceWarnings(metrics, thresholds);
        }
      } catch (error) {
        console.error('Error measuring performance:', error);
        metricsRef.current = null;
      }
    };
    
    // Measure performance for this frame
    measureAndStore();
  }, [frame, thresholds]);
  
  return metricsRef.current;
};

/**
 * Higher-order component that wraps a 3D animation component with performance monitoring
 * 
 * @param Component The 3D animation component to wrap
 * @param thresholds Performance thresholds to monitor against
 * @returns Wrapped component with performance monitoring
 */
export const withPerformanceMonitoring = <T extends Record<string, unknown>>(
  Component: React.ComponentType<T>,
  thresholds: PerformanceThresholds = DEFAULT_THRESHOLDS
): React.FC<T> => {
  return (props: T) => {
    usePerformanceMonitor(thresholds);
    return <Component {...props} />;
  };
};

/**
 * Custom hook for monitoring performance of expensive 3D operations
 * 
 * This hook is specifically designed to measure the performance of
 * expensive operations like updating particle systems, complex geometries,
 * or material changes in 3D scenes.
 * 
 * @param operationName Name of the operation being measured
 * @param operation The expensive operation to measure
 * @param thresholds Performance thresholds to monitor against
 * @returns Performance metrics for the operation
 */
export const useExpensiveOperationMonitor = (
  operationName: string,
  operation: () => void,
  thresholds: PerformanceThresholds = DEFAULT_THRESHOLDS
): PerformanceMetrics | null => {
  const frame = useCurrentFrame();
  const metricsRef = useRef<PerformanceMetrics | null>(null);
  
  useEffect(() => {
    const wrappedOperation = () => {
      operation();
    };
    
    const measureAndStore = async () => {
      try {
        const metrics = await measureFramePerformance(frame, wrappedOperation, thresholds);
        metricsRef.current = metrics;
        
        // Log specific operation performance
        if (metrics.renderTime > thresholds.maxRenderTime) {
          console.warn(
            `⚠️  Expensive operation "${operationName}" exceeded threshold at frame ${frame}: ` +
            `${metrics.renderTime.toFixed(2)}ms > ${thresholds.maxRenderTime}ms`
          );
        }
      } catch (error) {
        console.error(`Error measuring performance for operation "${operationName}":`, error);
        metricsRef.current = null;
      }
    };
    
    measureAndStore();
  }, [frame, operation, operationName, thresholds]);
  
  return metricsRef.current;
};