# Effect Composer Pipeline for React Magic

The Effect Composer Pipeline provides easy integration of advanced visual effects like Bloom, Depth of Field, and Chromatic Aberration into Remotion animations. This system allows creators to add professional-grade post-processing effects to their videos with minimal setup.

## Features

- **Bloom Effect**: Adds glowing highlights to bright areas
- **Depth of Field**: Simulates camera focus with selective blurring
- **Chromatic Aberration**: Creates color fringing effects for stylized looks
- **Preset System**: Pre-configured effect combinations for common use cases
- **Animation Support**: Effects that change over time
- **Performance Optimized**: Efficient rendering with Three.js postprocessing
- **Easy Integration**: Simple API to apply effects to any scene

## Installation

The Effect Composer Pipeline requires additional dependencies:

```bash
npm install @react-three/postprocessing postprocessing
```

## Components

### EffectComposerPipeline
The main component that combines all effects. Use this to apply multiple effects simultaneously.

### SceneEffectManager
A high-level component that manages effects for entire scenes with preset options.

### Individual Effect Components
- `BloomEffect` - Just the bloom effect
- `DepthOfFieldEffect` - Just the depth of field effect
- `ChromaticAberrationEffect` - Just the chromatic aberration effect

### Animated Effect Components
- `AnimatedBloomEffect` - Bloom effect that changes over time
- `AnimatedDepthOfFieldEffect` - Depth of field that changes over time
- `AnimatedChromaticAberrationEffect` - Chromatic aberration that changes over time

## Usage

### Basic Usage with Presets

```tsx
import { SceneEffectManager, EffectPreset } from '../effects';

const MyScene: React.FC = () => {
  return (
    <SceneEffectManager preset="cinematic">
      {/* Your scene content */}
      <div>Your animated content here</div>
    </SceneEffectManager>
  );
};
```

### Custom Effects

```tsx
import { SceneEffectManager } from '../effects';

const MyScene: React.FC = () => {
  return (
    <SceneEffectManager
      customEffects={{
        bloom: {
          enabled: true,
          intensity: 1.0,
          radius: 0.5,
          threshold: 0.8
        },
        depthOfField: {
          enabled: true,
          focusDistance: 0.5,
          focalLength: 0.02,
          bokehScale: 2.0
        },
        chromaticAberration: {
          enabled: false
        }
      }}
    >
      {/* Your scene content */}
    </SceneEffectManager>
  );
};
```

### Individual Effects

```tsx
import { BloomEffect, DepthOfFieldEffect } from '../effects';

const MyScene: React.FC = () => {
  return (
    <BloomEffect 
      enabled={true} 
      intensity={1.2} 
      radius={0.7} 
      threshold={0.6}
    >
      <DepthOfFieldEffect
        enabled={true}
        focusDistance={0.3}
        focalLength={0.025}
        bokehScale={1.5}
      >
        {/* Your scene content */}
      </DepthOfFieldEffect>
    </BloomEffect>
  );
};
```

### Animated Effects

```tsx
import { AnimatedBloomEffect } from '../effects';

const MyScene: React.FC = () => {
  return (
    <AnimatedBloomEffect
      enabled={true}
      intensity={1.5}
      animate={true}
      animationDuration={3} // 3 seconds animation
    >
      {/* Your scene content */}
    </AnimatedBloomEffect>
  );
};
```

## Presets

The system includes several pre-configured effect presets:

- `cinematic` - Balanced bloom and depth of field for film-like appearance
- `dreamy` - Soft bloom with subtle chromatic aberration
- `vintage` - Warm bloom with chromatic aberration for retro feel
- `neon` - Intense bloom for glowing neon effects
- `depth-focus` - Strong depth of field for focus effects
- `chromatic-pulse` - Pulsing chromatic aberration for dynamic effects
- `subtle-bloom` - Gentle bloom for soft highlights
- `dramatic` - Intense effects for dramatic scenes

## Configuration Options

### EffectConfig Interface
- `enabled` (boolean): Whether the effect is active
- `intensity` (number): Strength of the effect (default: 1.0)
- `radius` (number): Size parameter for bloom (default: 0.5)
- `threshold` (number): Brightness threshold for bloom (default: 0.8)
- `focusDistance` (number): Focus distance for depth of field (default: 0)
- `focalLength` (number): Focal length for depth of field (default: 0.025)
- `bokehScale` (number): Bokeh strength for depth of field (default: 1.5)
- `aberrationOffset` (number): Offset for chromatic aberration (default: 0.01)

### AnimatedEffectConfig Interface
Extends EffectConfig with:
- `animate` (boolean): Whether to animate the effect
- `animationDuration` (number): Duration of the animation in seconds (default: 2)
- `animationStartFrame` (number): Frame to start animation (default: 0)
- `animationEndFrame` (number): Frame to end animation (default: 60)

## Performance Considerations

- Effects are computationally intensive; use judiciously
- Animated effects require more processing power
- Consider effect complexity when targeting lower-end hardware
- Depth of field is typically the most expensive effect
- Use lower intensity values for better performance

## Integration with Three.js

The Effect Composer Pipeline works seamlessly with Three.js scenes through React Three Fiber:

```tsx
import { Canvas } from '@react-three/fiber';
import { EffectComposerPipeline } from '../effects';

const ThreeScene: React.FC = () => {
  return (
    <Canvas>
      {/* Your 3D content */}
      <mesh>
        <boxGeometry />
        <meshStandardMaterial color="hotpink" />
      </mesh>
      
      {/* Effects applied to the entire canvas */}
      <EffectComposerPipeline
        bloom={{ enabled: true, intensity: 0.8 }}
        depthOfField={{ enabled: true, focusDistance: 0.5 }}
      />
    </Canvas>
  );
};
```

## Best Practices

1. **Start Simple**: Begin with presets before customizing
2. **Performance First**: Use effects sparingly to maintain performance
3. **Purposeful Use**: Apply effects to enhance the narrative, not just for visual appeal
4. **Test on Target Hardware**: Effects may perform differently on various systems
5. **Combine Thoughtfully**: Some effects work better together than others

## Troubleshooting

### Effects Not Appearing
- Ensure required dependencies are installed
- Check that the scene has sufficient contrast/brightness for bloom
- Verify the camera is properly configured for depth of field

### Performance Issues
- Reduce effect intensity
- Use fewer simultaneous effects
- Consider lowering resolution for complex effects
- Use static effects instead of animated ones when possible

### Compatibility Issues
- Effects require WebGL 2.0 support
- Some effects may not work in all browsers
- Ensure Three.js and React Three Fiber are properly configured