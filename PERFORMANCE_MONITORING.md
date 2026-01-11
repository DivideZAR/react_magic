# Performance Monitoring in React Magic

React Magic includes a comprehensive performance monitoring system to detect frame drops and measure performance in complex 3D scenes. This system helps identify bottlenecks and optimize animations for smooth rendering.

## Features

- **Frame-by-frame performance measurement**: Tracks render time for each frame
- **Automatic frame drop detection**: Identifies frames that exceed performance thresholds
- **Performance warnings**: Alerts when performance thresholds are exceeded
- **Performance reports**: Generates detailed reports with recommendations
- **Hook-based monitoring**: Easy integration with existing animations

## Usage

### Using the Performance Hook

For monitoring individual animations, use the `usePerformanceMonitor` hook:

```tsx
import { usePerformanceMonitor } from '../hooks/usePerformanceMonitor';

const MyAnimation: React.FC = () => {
  // Monitor performance for this animation
  usePerformanceMonitor();
  
  // Your animation code here
  return <div>...</div>;
};
```

### Monitoring Expensive Operations

For monitoring specific expensive operations (like particle updates), use the `useExpensiveOperationMonitor` hook:

```tsx
import { useExpensiveOperationMonitor } from '../hooks/usePerformanceMonitor';

const MyComplexAnimation: React.FC = () => {
  const frame = useCurrentFrame();
  
  // Monitor performance of expensive operations
  useExpensiveOperationMonitor(
    'Particle Updates',
    () => {
      // Expensive operation code here
    }
  );
  
  // Your animation code here
  return <div>...</div>;
};
```

### Running Performance Tests

To run performance tests on your animations:

```bash
npm run performance-test -- --type 3d --composition ParticleEffect3D --frames 60
```

This will generate a performance report showing metrics like average render time, dropped frames, and recommendations for optimization.

### Performance Thresholds

By default, the system uses these performance thresholds:
- Maximum render time per frame: 33ms (~30fps)
- Minimum acceptable FPS: 25fps
- Sample size for FPS calculation: 10 frames

You can customize these thresholds when calling the hooks:

```tsx
usePerformanceMonitor({
  maxRenderTime: 25, // 25ms per frame
  minFps: 30,        // Minimum 30fps
  sampleSize: 20     // Average over 20 frames
});
```

## Reports

Performance reports include:

- Average, minimum, and maximum render times
- Estimated FPS
- Number and percentage of dropped frames
- Warnings for performance issues
- Recommendations for optimization

You can save reports to JSON files:

```bash
npm run performance-test -- --type 3d --composition RotatingCube3D --report reports/cube-performance.json
```

## Integration with Complex Animations

The system has been integrated into the `ParticleEffect3D` animation as an example of how to monitor expensive operations in 3D scenes. This helps identify when particle updates are causing performance issues.