# 3D Animation Workflow Guide

This guide will help you create, customize, and render 3D animations using Remotion and React Three Fiber (R3F) in the React Magic project.

## Table of Contents

1. [Getting Started](#getting-started)
2. [Creating 3D Compositions](#creating-3d-compositions)
3. [Loading and Animating 3D Models](#loading-and-animating-3d-models)
4. [Particle Systems](#particle-systems)
5. [Camera Animations](#camera-animations)
6. [Material Animations](#material-animations)
7. [Best Practices](#best-practices)
8. [Common Pitfalls](#common-pitfalls)
9. [Examples](#examples)

---

## Getting Started

### Prerequisites

Ensure you have the required packages installed:

```bash
npm install @remotion/three three
```

### Basic 3D Composition Structure

Every 3D composition should follow this structure:

```tsx
import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';

export const My3DAnimation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#1a1a2e' }}>
      <ThreeCanvas>
        {/* 3D scene content */}
      </ThreeCanvas>
    </div>
  );
};
```

### Adding to Root

Add your composition to `src/Root.tsx`:

```tsx
<Composition
  id="My3DAnimation"
  component={My3DAnimation}
  durationInFrames={180}
  fps={30}
  width={1920}
  height={1080}
/>
```

---

## Creating 3D Compositions

### Available 3D Animations

The project includes 7 pre-built 3D animations:

1. **RotatingCube3D** - Rotating cube with spring animation
2. **FloatingSphere3D** - Floating sphere with color transition
3. **TextAnimation3D** - Text box with fade and rotation
4. **ModelLoader3D** - 3D model loading and animation
5. **ParticleEffect3D** - Particle system effects
6. **CameraAnimation3D** - Animated camera movements
7. **MaterialAnimation3D** - Dynamic material changes

### Custom 3D Composition Example

```tsx
import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';

export const Custom3DAnimation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const rotation = interpolate(frame, [0, durationInFrames], [0, Math.PI * 2]);
  const scale = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#0d1b2a' }}>
      <ThreeCanvas>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 10]} intensity={1} />
        <mesh rotation={[rotation, 0, 0]} scale={scale}>
          <boxGeometry args={[2, 2, 2]} />
          <meshStandardMaterial color="#e94560" />
        </mesh>
      </ThreeCanvas>
    </div>
  );
};
```

---

## Loading and Animating 3D Models

### Using the ModelLoader3D Composition

The `ModelLoader3D` composition demonstrates how to animate 3D objects:

```tsx
import { animateTransform } from '../../utils/3d';

const transform = animateTransform({
  frame,
  durationInFrames,
  fps,
  startPosition: [0, -5, 0],
  endPosition: [0, 0, 0],
  startRotation: [-Math.PI / 2, 0, 0],
  endRotation: [0, Math.PI * 2, 0],
  startScale: 0,
  endScale: 1.5,
});
```

### Loading External .gltf/.glb Models

```tsx
import { useModelAnimation } from '../../hooks/useModelAnimation';

const { model, isLoading, error, animateModel, getSpringScale } = useModelAnimation({
  path: './models/my-model.glb',
  position: [0, 0, 0],
  rotation: [0, 0, 0],
  scale: 1,
});

if (isLoading) {
  return <div>Loading model...</div>;
}

if (error) {
  return <div>Error loading model: {error.message}</div>;
}

const scale = getSpringScale({ damping: 10, stiffness: 100, mass: 0.5 });

return (
  <primitive object={model} scale={scale} />
);
```

### animateTransform Utility

```tsx
import { animateTransform } from '../../utils/3d';

const transform = animateTransform({
  frame,
  durationInFrames,
  fps,
  startPosition: [0, 0, 0],    // [x, y, z]
  endPosition: [5, 2, -3],
  startRotation: [0, 0, 0],     // [x, y, z] in radians
  endRotation: [Math.PI, Math.PI / 2, 0],
  startScale: 1,
  endScale: 2,
});

meshRef.current.position.set(...transform.position);
meshRef.current.rotation.set(...transform.rotation);
meshRef.current.scale.set(transform.scale, transform.scale, transform.scale);
```

---

## Particle Systems

### Using the ParticleEffect3D Composition

The `ParticleEffect3D` composition showcases two types of particle systems:

1. **Random particles** - 2000 particles with random positions and velocities
2. **Sphere particles** - Particles arranged in a sphere pattern with pulsing animation

### Creating Custom Particle Systems

```tsx
import { createParticleSystem, updateParticles } from '../../utils/3d';

const particlesRef = useRef<THREE.Points>(null);

useEffect(() => {
  if (particlesRef.current) {
    updateParticles(particlesRef.current, frame);
  }
}, [frame]);

return (
  <points ref={particlesRef}>
    <bufferGeometry>
      <bufferAttribute
        attach="attributes-position"
        count={1000}
        array={new Float32Array(3000).map((_, i) => (Math.random() - 0.5) * 10)}
        itemSize={3}
      />
    </bufferGeometry>
    <pointsMaterial size={0.05} color="#ff006e" />
  </points>
);
```

### Sphere Particle System

```tsx
import { createSphereParticles } from '../../utils/3d';

const sphereParticles = createSphereParticles({
  count: 500,
  radius: 3,
  color: '#4cc9f0',
  size: 0.05,
});

return <primitive object={sphereParticles} />;
```

---

## Camera Animations

### Using the CameraAnimation3D Composition

The `CameraAnimation3D` composition demonstrates three camera animation types:

1. **Path animation** - Camera follows a predefined path
2. **Orbit animation** - Camera orbits around a center point
3. **Zoom animation** - Camera zooms in/out

### Path Animation

```tsx
import { createCameraPath } from '../../utils/3d';

const cameraPath = createCameraPath({
  frame,
  durationInFrames,
  controlPoints: [
    [0, 2, 10],
    [5, 4, 8],
    [-5, 3, 6],
    [0, 1, 4],
  ],
  lookAtTarget: [0, 0, 0],
});
```

### Orbit Animation

```tsx
import { orbitCamera } from '../../utils/3d';

const orbit = orbitCamera({
  frame,
  center: [0, 0, 0],
  radius: 8,
  speed: 0.02,
  height: 2,
});
```

### Zoom Animation

```tsx
import { zoomCamera } from '../../utils/3d';

const zoom = zoomCamera({
  frame,
  durationInFrames,
  startDistance: 10,
  endDistance: 2,
  target: [0, 0, 0],
});
```

### Using the useCameraPath Hook

```tsx
import { useCameraPath } from '../../hooks/useCameraPath';

const { getCameraPosition } = useCameraPath('orbit', {
  center: [0, 0, 0],
  radius: 10,
  speed: 0.02,
  height: 2,
});

const camera = getCameraPosition();
```

---

## Material Animations

### Using the MaterialAnimation3D Composition

The `MaterialAnimation3D` composition shows how to animate material properties:

```tsx
import { animateMaterial } from '../../utils/3d';

const material = animateMaterial({
  frame,
  durationInFrames,
  startColor: '#ff006e',
  endColor: '#8338ec',
  startRoughness: 0.1,
  endRoughness: 0.9,
  startMetalness: 0.9,
  endMetalness: 0.1,
});

const mat = meshRef.current.material as THREE.MeshStandardMaterial;
mat.color.set(material.color);
mat.roughness = material.roughness;
mat.metalness = material.metalness;
```

### Lighting Setup

```tsx
import { createLightingSetup } from '../../utils/3d';

const lights = createLightingSetup({
  ambientIntensity: 0.5,
  directionalIntensity: 1,
  pointLights: [
    { position: [10, 10, 10], intensity: 1, color: '#ffffff' },
    { position: [-10, -10, -10], intensity: 0.5, color: '#e94560' },
  ],
});

return (
  <>
    {lights.map((light, index) => (
      <primitive key={index} object={light} />
    ))}
  </>
);
```

---

## Best Practices

### 1. ALWAYS use ThreeCanvas, not Canvas

❌ **Incorrect:**
```tsx
import { Canvas } from '@react-three/fiber';

<Canvas>
  {/* 3D content */}
</Canvas>
```

✅ **Correct:**
```tsx
import { ThreeCanvas } from '@remotion/three';

<ThreeCanvas>
  {/* 3D content */}
</ThreeCanvas>
```

### 2. ALWAYS use useCurrentFrame() for animations

❌ **Incorrect:**
```tsx
import { useFrame } from '@react-three/fiber';

useFrame((state) => {
  mesh.current.rotation.y += 0.01;
});
```

✅ **Correct:**
```tsx
import { useCurrentFrame } from 'remotion';

const frame = useCurrentFrame();
const rotation = frame * 0.01;
```

### 3. Optimize Performance

- Use fewer polygons in 3D models
- Compress textures before using them
- Limit the number of lights in a scene
- Use `Points` instead of individual meshes for particles
- Consider using Remotion Lambda for complex renders

### 4. Test Your Compositions

```tsx
import { Thumbnail } from '@remotion/three';

<Thumbnail
  component={My3DAnimation}
  compositionWidth={1920}
  compositionHeight={1080}
  frameToDisplay={60}
  noSuspense
/>
```

### 5. Use TypeScript

Always type your props and refs:

```tsx
const meshRef = useRef<THREE.Mesh>(null);
```

---

## Common Pitfalls

### Issue: Animation not working

**Cause:** Using `useFrame()` from R3F instead of `useCurrentFrame()` from Remotion.

**Solution:** Always use `useCurrentFrame()` for frame-based animations.

### Issue: Canvas not rendering

**Cause:** Using `Canvas` from `@react-three/fiber` instead of `ThreeCanvas` from `@remotion/three`.

**Solution:** Import and use `ThreeCanvas` from `@remotion/three`.

### Issue: Performance issues during rendering

**Cause:** Heavy computations in the render loop or too many lights/polygons.

**Solution:**
- Optimize 3D models (reduce polygon count)
- Reduce the number of lights
- Pre-calculate values outside the render loop
- Use lower resolution during development

### Issue: Model loading errors

**Cause:** Incorrect path or unsupported format.

**Solution:**
- Ensure models are in `.gltf` or `.glb` format
- Use correct relative paths
- Check browser console for specific errors
- Verify model files are included in the build

### Issue: Materials not updating

**Cause:** Not setting material properties correctly.

**Solution:**
```tsx
const mat = meshRef.current.material as THREE.MeshStandardMaterial;
mat.color.set(material.color);
mat.roughness = material.roughness;
mat.metalness = material.metalness;
mat.needsUpdate = true;
```

---

## Examples

### Example 1: Simple Rotating Cube

```tsx
import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';

export const RotatingCube: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const rotation = interpolate(frame, [0, durationInFrames], [0, Math.PI * 2]);

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#1a1a2e' }}>
      <ThreeCanvas>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <mesh rotation={[0, rotation, 0]}>
          <boxGeometry args={[3, 3, 3]} />
          <meshStandardMaterial color="#e94560" />
        </mesh>
      </ThreeCanvas>
    </div>
  );
};
```

### Example 2: Floating Animated Sphere

```tsx
import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { waveMotion } from '../../utils/3d';

export const FloatingSphere: React.FC = () => {
  const frame = useCurrentFrame();
  const meshRef = useRef<THREE.Mesh>(null);

  const yPosition = waveMotion({
    frame,
    amplitude: 2,
    frequency: 0.05,
    offset: 0,
  });

  useEffect(() => {
    if (meshRef.current) {
      meshRef.current.position.y = yPosition;
    }
  }, [yPosition]);

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#0f3460' }}>
      <ThreeCanvas>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <mesh ref={meshRef}>
          <sphereGeometry args={[2, 64, 64]} />
          <meshStandardMaterial color="#4cc9f0" metalness={0.7} roughness={0.2} />
        </mesh>
      </ThreeCanvas>
    </div>
  );
};
```

### Example 3: Material Animation

```tsx
import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { animateMaterial } from '../../utils/3d';

export const MaterialAnim: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const meshRef = useRef<THREE.Mesh>(null);

  const material = animateMaterial({
    frame,
    durationInFrames,
    startColor: '#ff006e',
    endColor: '#4cc9f0',
    startRoughness: 0.1,
    endRoughness: 0.9,
    startMetalness: 0.9,
    endMetalness: 0.1,
  });

  useEffect(() => {
    if (meshRef.current) {
      const mat = meshRef.current.material as THREE.MeshStandardMaterial;
      mat.color.set(material.color);
      mat.roughness = material.roughness;
      mat.metalness = material.metalness;
    }
  }, [material]);

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#1a1a2e' }}>
      <ThreeCanvas>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <mesh ref={meshRef}>
          <torusGeometry args={[2, 0.8, 16, 100]} />
          <meshStandardMaterial />
        </mesh>
      </ThreeCanvas>
    </div>
  );
};
```

---

## Rendering 3D Animations

### Using the 3D Converter

```bash
npm run convert
```

Then select a 3D animation and provide an output path.

### Direct Rendering

```bash
npx remotion render ModelLoader3D output.mp4
```

### Using the Converter Programmatically

```typescript
import { render3DAnimation } from './src/converters/3dConverter';

await render3DAnimation(
  'ModelLoader3D',
  './output/model-animation.mp4',
  {
    name: 'ModelLoader3D',
    width: 1920,
    height: 1080,
    fps: 30,
    durationInFrames: 180,
  }
);
```

### Listing Available 3D Animations

```typescript
import { list3DAnimations } from './src/converters/3dConverter';

const animations = list3DAnimations();
console.log(animations);
// ['RotatingCube3D', 'FloatingSphere3D', 'TextAnimation3D', 'ModelLoader3D', 'ParticleEffect3D', 'CameraAnimation3D', 'MaterialAnimation3D']
```

---

## Testing

### Running Tests

```bash
npm test
```

### Running Tests for a Specific Component

```bash
npm test -- src/animations/3d/ModelLoader3D.test.tsx
```

### Test Structure

```tsx
import { Thumbnail } from '@remotion/three';

describe('ModelLoader3D', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <Thumbnail
        component={ModelLoader3D}
        compositionWidth={1920}
        compositionHeight={1080}
        frameToDisplay={0}
        noSuspense
      />
    );
    expect(container.firstChild).toBeDefined();
  });
});
```

---

## Advanced Topics

### Using Custom Shaders

```tsx
import { shaderMaterial } from '@react-three/drei';

const CustomShader = shaderMaterial(
  { time: 0, color: new THREE.Color(0.0, 0.0, 0.0) },
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  `
    uniform float time;
    uniform vec3 color;
    varying vec2 vUv;
    void main() {
      gl_FragColor = vec4(color + 0.5 * sin(time + vUv.xyx), 1.0);
    }
  `
);

// Usage in component
const materialRef = useRef<THREE.ShaderMaterial>(null);
const frame = useCurrentFrame();

useEffect(() => {
  if (materialRef.current) {
    materialRef.current.uniforms.time.value = frame * 0.1;
  }
}, [frame]);
```

### Post-Processing

```tsx
import { EffectComposer, Bloom, DepthOfField } from '@react-three/postprocessing';

<ThreeCanvas>
  <EffectComposer>
    <Bloom luminanceThreshold={0} luminanceSmoothing={0.9} height={300} />
    <DepthOfField focusDistance={0} focalLength={0.02} bokehScale={2} height={480} />
  </EffectComposer>
  {/* Your 3D scene */}
</ThreeCanvas>
```

---

## Troubleshooting

### Build Errors

If you encounter build errors with `@remotion/three`:

1. Clear node_modules and reinstall:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

2. Ensure TypeScript version is compatible:
   ```bash
   npm install --save-dev typescript@latest
   ```

3. Check three.js version compatibility:
   ```bash
   npm install three@0.160.0
   ```

### Runtime Errors

If animations don't render correctly:

1. Check browser console for errors
2. Verify you're using `ThreeCanvas`, not `Canvas`
3. Ensure all imports are correct
4. Test with a simple composition first

### Performance Issues

If rendering is too slow:

1. Reduce resolution during development
2. Simplify 3D models
3. Reduce the number of lights
4. Use simpler materials
5. Consider using Remotion Lambda for complex renders

---

## Conclusion

This guide covers the essential aspects of creating 3D animations with Remotion and R3F. For more information:

- [Remotion Documentation](https://www.remotion.dev/docs/)
- [Three.js Documentation](https://threejs.org/docs/)
- [React Three Fiber Documentation](https://docs.pmnd.rs/react-three-fiber)

Happy animating! 🚀
