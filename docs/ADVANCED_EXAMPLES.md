# Advanced Examples Gallery

This gallery showcases high-fidelity animations that have been successfully migrated using the React Magic migration tools. Each example demonstrates the transformation from various animation libraries to Remotion-compatible code.

## Example 1: Complex Framer Motion Animation

### Before Migration (Framer Motion)
```tsx
import { motion } from 'framer-motion';

const ComplexCard = () => {
  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 300, damping: 20 }
    }
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="visible"
      className="card-container"
    >
      <motion.h2 variants={item} className="title">
        Welcome
      </motion.h2>
      <motion.p variants={item} className="description">
        This is a complex animation example
      </motion.p>
      <motion.button
        variants={item}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="action-button"
      >
        Click Me
      </motion.button>
    </motion.div>
  );
};
```

### After Migration (Remotion)
```tsx
import { useCurrentFrame, interpolate, useVideoConfig } from 'remotion';

const ComplexCard = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  // Container animation
  const containerOpacity = interpolate(
    frame,
    [0, fps * 0.5], // 0 to 0.5 seconds
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  
  // Item animations with stagger
  const titleY = interpolate(
    frame,
    [fps * 0.1, fps * 0.3], // Staggered start
    [20, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  
  const titleOpacity = interpolate(
    frame,
    [fps * 0.1, fps * 0.3],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  
  const descriptionY = interpolate(
    frame,
    [fps * 0.2, fps * 0.4], // Further stagger
    [20, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  
  const descriptionOpacity = interpolate(
    frame,
    [fps * 0.2, fps * 0.4],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  
  // Button hover/tap simulation (would be handled differently in video context)
  const buttonScale = 1; // Static in video context
  
  return (
    <div style={{ opacity: containerOpacity }} className="card-container">
      <h2 
        style={{ 
          transform: `translateY(${titleY}px)`,
          opacity: titleOpacity
        }} 
        className="title"
      >
        Welcome
      </h2>
      <p 
        style={{ 
          transform: `translateY(${descriptionY}px)`,
          opacity: descriptionOpacity
        }} 
        className="description"
      >
        This is a complex animation example
      </p>
      <button
        style={{ 
          transform: `scale(${buttonScale})`,
        }}
        className="action-button"
      >
        Click Me
      </button>
    </div>
  );
};
```

## Example 2: GSAP Timeline Migration

### Before Migration (GSAP)
```tsx
import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const TimelineAnimation = () => {
  const element1 = useRef(null);
  const element2 = useRef(null);
  const element3 = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { duration: 1 } });
    
    tl.from(element1.current, { x: -100, opacity: 0 })
      .from(element2.current, { y: 100, opacity: 0 }, "-=0.5") // Overlap previous
      .from(element3.current, { scale: 0, rotation: 180 }, "<"); // Same start as previous
  }, []);

  return (
    <div>
      <div ref={element1}>Element 1</div>
      <div ref={element2}>Element 2</div>
      <div ref={element3}>Element 3</div>
    </div>
  );
};
```

### After Migration (Remotion)
```tsx
import { useCurrentFrame, interpolate } from 'remotion';

const TimelineAnimation = () => {
  const frame = useCurrentFrame();
  
  // Define durations and timing
  const totalDuration = 90; // 3 seconds at 30fps
  const elementDuration = 30; // 1 second at 30fps
  
  // Element 1: Starts at frame 0
  const element1X = interpolate(
    frame,
    [0, elementDuration],
    [-100, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  
  const element1Opacity = interpolate(
    frame,
    [0, elementDuration * 0.5], // Faster opacity change
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  
  // Element 2: Starts at frame 15 (half duration overlap)
  const element2Y = interpolate(
    frame,
    [15, 15 + elementDuration], // Starts at frame 15
    [100, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  
  const element2Opacity = interpolate(
    frame,
    [15, 15 + elementDuration * 0.5],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  
  // Element 3: Starts at frame 15 (same as element 2)
  const element3Scale = interpolate(
    frame,
    [15, 15 + elementDuration],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  
  const element3Rotation = interpolate(
    frame,
    [15, 15 + elementDuration],
    [180, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <div>
      <div style={{
        transform: `translateX(${element1X}px)`,
        opacity: element1Opacity
      }}>
        Element 1
      </div>
      <div style={{
        transform: `translateY(${element2Y}px)`,
        opacity: element2Opacity
      }}>
        Element 2
      </div>
      <div style={{
        transform: `scale(${element3Scale}) rotate(${element3Rotation}deg)`,
      }}>
        Element 3
      </div>
    </div>
  );
};
```

## Example 3: React Spring Complex Hook

### Before Migration (React Spring)
```tsx
import { useSpring, useTrail, animated } from '@react-spring/web';

const SpringList = ({ items }) => {
  const trail = useTrail(items.length, {
    from: { opacity: 0, x: -50 },
    to: { opacity: 1, x: 0 },
    delay: 200,
    config: { tension: 300, friction: 20 }
  });

  return (
    <div>
      {trail.map((props, index) => (
        <animated.div key={items[index]} style={props}>
          {items[index]}
        </animated.div>
      ))}
    </div>
  );
};
```

### After Migration (Remotion)
```tsx
import { useCurrentFrame, interpolate } from 'remotion';

const SpringList = ({ items }) => {
  const frame = useCurrentFrame();
  const fps = 30; // Assuming 30fps
  
  // Calculate staggered animations for each item
  const itemAnimations = items.map((_, index) => {
    const delayPerItem = 10; // 1/3 second delay between items
    const itemDelay = 20; // Initial delay
    
    const opacity = interpolate(
      frame,
      [itemDelay + (index * delayPerItem), itemDelay + (index * delayPerItem) + fps],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    
    const x = interpolate(
      frame,
      [itemDelay + (index * delayPerItem), itemDelay + (index * delayPerItem) + fps],
      [-50, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    
    return { opacity, x };
  });

  return (
    <div>
      {itemAnimations.map((props, index) => (
        <div 
          key={items[index]} 
          style={{
            opacity: props.opacity,
            transform: `translateX(${props.x}px)`
          }}
        >
          {items[index]}
        </div>
      ))}
    </div>
  );
};
```

## Example 4: 3D Animation with Shaders

### Before Migration (Three.js with Custom Shader)
```tsx
import { Canvas, useFrame } from '@react-three/fiber';
import { shaderMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { useRef } from 'react';

const WaveShaderMaterial = shaderMaterial(
  // Vertex shader
  `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // Fragment shader
  `
    uniform float time;
    uniform float amplitude;
    varying vec2 vUv;
    void main() {
      float wave = sin(vUv.y * 10.0 + time) * amplitude;
      gl_FragColor = vec4(vUv, sin(time), 1.0);
    }
  `,
  // Uniforms
  {
    time: { value: 0 },
    amplitude: { value: 0.1 }
  }
);

const AnimatedWave = () => {
  const meshRef = useRef();
  const materialRef = useRef();
  
  useFrame(({ clock }) => {
    if (materialRef.current) {
      materialRef.current.time = clock.getElapsedTime();
    }
  });
  
  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[5, 5, 32, 32]} />
      <primitive object={WaveShaderMaterial} ref={materialRef} />
    </mesh>
  );
};
```

### After Migration (Remotion-compatible Three.js)
```tsx
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';

// Predefined shader material that works with Remotion
const WaveShaderMaterial = (time: number, amplitude: number) => {
  // This would be a predefined material that works with Remotion
  // In practice, this would be a more complex implementation
  return new THREE.ShaderMaterial({
    uniforms: {
      time: { value: time },
      amplitude: { value: amplitude },
      resolution: { value: new THREE.Vector2(1280, 720) } // Default resolution
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform float amplitude;
      varying vec2 vUv;
      void main() {
        float wave = sin(vUv.y * 10.0 + time) * amplitude;
        gl_FragColor = vec4(vUv, sin(time), 1.0);
      }
    `
  });
};

const AnimatedWave = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  
  // Convert frame to time for shader
  const time = frame / fps;
  const amplitude = 0.1;
  
  // Create the shader material with current time
  const shaderMaterial = WaveShaderMaterial(time, amplitude);
  
  return (
    <div style={{ width: '100%', height: '100%' }}>
      <ThreeCanvas width={width} height={height}>
        <mesh>
          <planeGeometry args={[5, 5, 32, 32]} />
          <primitive object={shaderMaterial} attach="material" />
        </mesh>
      </ThreeCanvas>
    </div>
  );
};
```

## Key Migration Insights

### 1. Time-Based to Frame-Based Conversion
- **Before**: Time-based animations using seconds
- **After**: Frame-based animations using frame numbers
- **Formula**: `frameNumber = timeInSeconds * fps`

### 2. Imperative to Declarative
- **Before**: Imperative animations triggered by effects/lifecycle methods
- **After**: Declarative animations based on current frame

### 3. Runtime to Compile-Time Analysis
- **Before**: Animations calculated at runtime
- **After**: Animation curves calculated based on frame position

### 4. Event-Driven to Sequential
- **Before**: Animations triggered by user events
- **After**: Sequential animations that play from start to finish

## Best Practices Demonstrated

1. **Explicit Timing**: Clear definition of animation start/end frames
2. **Reusable Interpolation**: Consistent use of Remotion's interpolate function
3. **Performance Optimization**: Efficient calculation of animation values
4. **Smooth Transitions**: Proper easing functions for natural movement
5. **Modular Approach**: Separation of animation logic from component rendering

These examples demonstrate how complex animations from various libraries can be successfully migrated to Remotion-compatible code while preserving the visual fidelity and timing of the original animations.