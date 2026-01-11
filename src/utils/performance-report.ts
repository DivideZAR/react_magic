import {
  getPerformanceSummary,
  resetPerformanceHistory,
  PerformanceMetrics,
} from './performance';

export interface PerformanceReport {
  title: string;
  startTime: Date;
  endTime?: Date;
  durationMs?: number;
  summary: {
    avgRenderTime: number;
    minRenderTime: number;
    maxRenderTime: number;
    avgFps: number;
    droppedFrameCount: number;
    totalFrames: number;
    percentageDropped: number;
  };
  recommendations: string[];
  warnings: string[];
}

/**
 * Performance Report Generator for React Magic
 * 
 * This utility generates comprehensive reports about the performance
 * of animations, highlighting areas where optimizations may be needed.
 */
export class PerformanceReporter {
  private report: PerformanceReport;
  
  constructor(title: string) {
    this.report = {
      title,
      startTime: new Date(),
      summary: {
        avgRenderTime: 0,
        minRenderTime: 0,
        maxRenderTime: 0,
        avgFps: 0,
        droppedFrameCount: 0,
        totalFrames: 0,
        percentageDropped: 0,
      },
      recommendations: [],
      warnings: [],
    };
  }
  
  /**
   * Generate the final performance report
   * @param startFrame Starting frame for the analysis (optional)
   * @param endFrame Ending frame for the analysis (optional)
   * @returns The performance report
   */
  generateReport(startFrame?: number, endFrame?: number): PerformanceReport {
    this.report.summary = getPerformanceSummary(startFrame, endFrame);
    this.report.endTime = new Date();
    this.report.durationMs = 
      this.report.endTime.getTime() - this.report.startTime.getTime();
    
    this.generateRecommendations();
    this.generateWarnings();
    
    return this.report;
  }
  
  /**
   * Generate recommendations based on performance data
   */
  private generateRecommendations(): void {
    const { avgRenderTime, avgFps, percentageDropped, maxRenderTime } = this.report.summary;
    
    // Reset recommendations array
    this.report.recommendations = [];
    
    if (percentageDropped > 10) {
      this.report.recommendations.push(
        'High frame drop percentage detected (>10%). Consider simplifying geometries or reducing particle counts.'
      );
    }
    
    if (avgRenderTime > 30) {
      this.report.recommendations.push(
        'Average render time is high (>30ms). Consider optimizing materials, reducing draw calls, or using level-of-detail techniques.'
      );
    }
    
    if (maxRenderTime > 100) {
      this.report.recommendations.push(
        'Some frames have very high render times (>100ms). Investigate specific frames for expensive operations.'
      );
    }
    
    if (avgFps < 25) {
      this.report.recommendations.push(
        'Average FPS is low (<25). Consider reducing animation complexity or using performance optimizations.'
      );
    }
    
    if (this.report.recommendations.length === 0) {
      this.report.recommendations.push(
        'Performance looks good! No major optimizations needed at this time.'
      );
    }
  }
  
  /**
   * Generate warnings based on performance data
   */
  private generateWarnings(): void {
    const { avgRenderTime, avgFps, percentageDropped } = this.report.summary;
    
    // Reset warnings array
    this.report.warnings = [];
    
    if (percentageDropped > 20) {
      this.report.warnings.push(
        'CRITICAL: Very high frame drop percentage (>20%). Video quality will be significantly impacted.'
      );
    } else if (percentageDropped > 5) {
      this.report.warnings.push(
        'MODERATE: Frame drop percentage is elevated (>5%). Consider reviewing performance.'
      );
    }
    
    if (avgRenderTime > 50) {
      this.report.warnings.push(
        'CRITICAL: Average render time is very high (>50ms). Performance will be poor.'
      );
    } else if (avgRenderTime > 40) {
      this.report.warnings.push(
        'MODERATE: Average render time is high (>40ms). May cause frame drops.'
      );
    }
    
    if (avgFps < 20) {
      this.report.warnings.push(
        'CRITICAL: Average FPS is very low (<20). Video rendering will be slow and choppy.'
      );
    }
  }
  
  /**
   * Print the performance report to console
   */
  printReport(): void {
    console.log('\n========== PERFORMANCE REPORT ==========');
    console.log(`Title: ${this.report.title}`);
    console.log(`Duration: ${this.report.durationMs}ms`);
    console.log(`Start Time: ${this.report.startTime.toISOString()}`);
    if (this.report.endTime) {
      console.log(`End Time: ${this.report.endTime.toISOString()}`);
    }
    
    console.log('\n--- SUMMARY ---');
    console.log(`Average Render Time: ${this.report.summary.avgRenderTime.toFixed(2)}ms`);
    console.log(`Min Render Time: ${this.report.summary.minRenderTime.toFixed(2)}ms`);
    console.log(`Max Render Time: ${this.report.summary.maxRenderTime.toFixed(2)}ms`);
    console.log(`Average FPS: ${this.report.summary.avgFps.toFixed(2)}`);
    console.log(`Dropped Frames: ${this.report.summary.droppedFrameCount}/${this.report.summary.totalFrames} (${this.report.summary.percentageDropped.toFixed(2)}%)`);
    
    if (this.report.warnings.length > 0) {
      console.log('\n--- WARNINGS ---');
      this.report.warnings.forEach(warning => console.log(`⚠️  ${warning}`));
    }
    
    console.log('\n--- RECOMMENDATIONS ---');
    this.report.recommendations.forEach(rec => console.log(`💡 ${rec}`));
    
    console.log('=====================================\n');
  }
  
  /**
   * Export the performance report as JSON
   */
  exportJson(): string {
    return JSON.stringify(this.report, null, 2);
  }
  
  /**
   * Reset the performance history and start a new report
   */
  reset(): void {
    resetPerformanceHistory();
    this.report = {
      title: this.report.title,
      startTime: new Date(),
      summary: {
        avgRenderTime: 0,
        minRenderTime: 0,
        maxRenderTime: 0,
        avgFps: 0,
        droppedFrameCount: 0,
        totalFrames: 0,
        percentageDropped: 0,
      },
      recommendations: [],
      warnings: [],
    };
  }
}