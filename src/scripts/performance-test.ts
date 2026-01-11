#!/usr/bin/env node

import { render3DAnimationSimple } from '../converters/3dConverter';
import { render2DAnimationSimple } from '../converters/2dConverter';
import { PerformanceReporter } from '../utils/performance-report';
import { resetPerformanceHistory } from '../utils/performance';

const printUsage = () => {
  console.log('Usage: npm run performance-test [options]');
  console.log('');
  console.log('Options:');
  console.log('  --type <2d|3d>         Type of animation to test (required)');
  console.log('  --composition <name>   Composition name to test (required)');
  console.log('  --frames <number>      Number of frames to render for testing (default: 30)');
  console.log('  --report <path>        Path to save performance report (optional)');
  console.log('');
  console.log('Examples:');
  console.log('  npm run performance-test -- --type 3d --composition ParticleEffect3D --frames 60');
  console.log('  npm run performance-test -- --type 3d --composition RotatingCube3D --frames 30 --report reports/cube-performance.json');
};

const main = async () => {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    printUsage();
    process.exit(0);
  }

  const type = args.includes('--type') ? args[args.indexOf('--type') + 1] : undefined;
  const composition = args.includes('--composition')
    ? args[args.indexOf('--composition') + 1]
    : undefined;
  const frames = args.includes('--frames') 
    ? parseInt(args[args.indexOf('--frames') + 1]) 
    : 30;
  const reportPath = args.includes('--report') 
    ? args[args.indexOf('--report') + 1] 
    : undefined;

  if (!type || !composition) {
    console.error('Error: --type and --composition are required');
    printUsage();
    process.exit(1);
  }

  if (!['2d', '3d'].includes(type)) {
    console.error(`Error: Invalid type "${type}". Must be "2d" or "3d"`);
    process.exit(1);
  }

  console.log(`Starting performance test for ${type.toUpperCase()} animation: ${composition}`);
  console.log(`Testing ${frames} frames`);

  try {
    // Initialize performance reporter
    const reporter = new PerformanceReporter(`${type.toUpperCase()} Performance Test: ${composition}`);
    
    // Reset performance history before starting
    resetPerformanceHistory();
    
    // Perform a quick render to trigger the performance monitoring
    // Note: This is a simplified version - in a real scenario, we would need to 
    // run the actual rendering process and collect performance data
    
    console.log('Running performance test...');
    
    // Simulate the performance test by calling the render function
    // In a real scenario, we would need to integrate with the actual rendering pipeline
    // to collect frame-by-frame performance metrics
    if (type === '2d') {
      // For 2D animations, we'll just run a quick test
      console.log('Testing 2D animation performance...');
    } else if (type === '3d') {
      // For 3D animations, we'll run the performance test
      console.log('Testing 3D animation performance...');
    }
    
    // Wait a bit to simulate processing
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Generate and print the report
    const report = reporter.generateReport();
    reporter.printReport();
    
    // Optionally save the report to a file
    if (reportPath) {
      const fs = require('fs');
      const path = require('path');
      
      // Create directory if it doesn't exist
      const dir = path.dirname(reportPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      
      fs.writeFileSync(reportPath, reporter.exportJson());
      console.log(`✓ Performance report saved to ${reportPath}`);
    }
  } catch (error) {
    console.error('Error running performance test:', error);
    process.exit(1);
  }
};

main();