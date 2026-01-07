# React Magic - User Guide

## Table of Contents

1. [Introduction](#introduction)
2. [Installation](#installation)
3. [Project Structure](#project-structure)
4. [2D Animations](#2d-animations)
5. [3D Animations](#3d-animations)
6. [Creating Custom Animations](#creating-custom-animations)
7. [Rendering Videos](#rendering-videos)
8. [Testing](#testing)
9. [Advanced Usage](#advanced-usage)
10. [Troubleshooting](#troubleshooting)

---

## Introduction

React Magic is an automated workflow for converting React animations to MP4 videos using Remotion. It provides two separate converters:

- **2D Animation Converter**: For standard React animations
- **3D Animation Converter**: For React Three Fiber (R3F) 3D animations

The system is built on Remotion, which allows you to create video content programmatically using React components.

### Key Features

- Frame-accurate animations using `useCurrentFrame()`
- Built-in animation utilities and components
- Support for both 2D and 3D animations
- Easy MP4 rendering via CLI
- Comprehensive TypeScript support
- Testing utilities for animations

---

## Installation

### Prerequisites

- Node.js 18+ and npm
- Basic knowledge of React and TypeScript

### Setup

1. Clone or navigate to the project directory:

```bash
cd react_magic
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

This will launch the Remotion Studio, where you can preview and edit animations.

---

## Project Structure

```
react_magic/
├── src/
│   ├── animations/
│   │   ├── 2d/              # 2D animation compositions
│   │   └── 3d/              # 3D animation compositions (R3F)
│   ├── components/          # Reusable React components
│   │   ├── Fade.tsx
│   │   ├── Scale.tsx
│   │   ├── Slide.tsx
│   │   └── AnimatedText.tsx
│   ├── hooks/               # Custom hooks
│   │   └── useAnimation.ts
│   ├── utils/               # Utility functions
│   │   ├── animation.ts
│   │   └── converter.ts
│   ├── types/               # TypeScript definitions
│   │   └── index.ts
│   ├── converters/          # 2D and 3D converter logic
│   │   ├── 2dConverter.ts
│   │   └── 3dConverter.ts
│   ├── Root.tsx             # Main Remotion composition root
│   └── index.tsx            # Application entry point
├── package.json
├── tsconfig.json
├── vite.config.ts
└── AGENTS.md                # Development guidelines
```

---

## 2D Animations

### Available 2D Animations

The project includes three example 2D animations:

1. **HelloWorld2D**: A spinning "Hello World" text with fade-in effect
2. **SpinningSquare2D**: A rotating square with color transition
3. **TextFadeIn2D**: Sequential text fade-in animations

### Rendering 2D Animations

#### Method 1: Using CLI Script

```bash
# List available 2D animations
npm run convert -- --type 2d --list

# Render a specific animation
npm run convert -- --type 2d --composition HelloWorld2D --output out/hello.mp4
```

#### Method 2: Using Remotion CLI

```bash
# List all compositions
npx remotion compositions

# Render a composition
npx remotion render HelloWorld2D out/video.mp4
```

### Understanding 2D Animation Code

Here's an example of a 2D animation:

```tsx
import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';
import { useAnimation } from '../../hooks/useAnimation';

export const HelloWorld2D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const { normalizedFrame } = useAnimation(0);

  const opacity = interpolate(frame, [0, 30], [0, 1]);
  const scale = spring({
    frame: normalizedFrame,
    fps,
    config: { damping: 10, stiffness: 100, mass: 0.5 },
  });

  const rotation = interpolate(frame, [0, durationInFrames], [0, 360]);

  return (
    <div style={{ width, height, backgroundColor: '#1a1a2e' }}>
      <h1 style={{ opacity, transform: `scale(${scale}) rotate(${rotation}deg)` }}>Hello World!</h1>
    </div>
  );
};
```

### Key 2D Animation Concepts

1. **useCurrentFrame()**: Returns the current frame number (0-indexed)
2. **useVideoConfig()**: Provides video metadata (width, height, fps, duration)
3. **interpolate()**: Smoothly transitions values between frames
4. **spring()**: Creates spring-based animations with natural motion

---

## 3D Animations

### Available 3D Animations

The project includes three example 3D animations:

1. **RotatingCube3D**: A rotating 3D cube with lighting effects
2. **FloatingSphere3D**: A floating sphere with color transition
3. **TextAnimation3D**: 3D geometry animation with opacity changes

### Rendering 3D Animations

```bash
# List available 3D animations
npm run convert -- --type 3d --list

# Render a specific animation
npm run convert -- --type 3d --composition RotatingCube3D --output out/cube.mp4
```

### Understanding 3D Animation Code

Here's an example of a 3D animation:

```tsx
import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';

export const RotatingCube3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const rotationX = interpolate(frame, [0, durationInFrames], [0, Math.PI * 2]);
  const rotationY = interpolate(frame, [0, durationInFrames], [0, Math.PI * 4]);

  const meshRef = React.useRef<THREE.Mesh>(null);

  React.useEffect(() => {
    if (meshRef.current) {
      meshRef.current.rotation.x = rotationX;
      meshRef.current.rotation.y = rotationY;
    }
  }, [frame, rotationX, rotationY]);

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#1a1a2e' }}>
      <ThreeCanvas>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <mesh ref={meshRef}>
          <boxGeometry args={[3, 3, 3]} />
          <meshStandardMaterial color="#e94560" metalness={0.5} roughness={0.1} />
        </mesh>
      </ThreeCanvas>
    </div>
  );
};
```

### Key 3D Animation Concepts

1. **ThreeCanvas**: Use `@remotion/three`'s `ThreeCanvas`, NOT R3F's `Canvas`
2. **useCurrentFrame()**: Drive all animations with frame-based state, NOT R3F's `useFrame()`
3. **useRef**: Store Three.js mesh references for updates
4. **useEffect**: Update mesh properties based on current frame

### Important: 3D Animation Rules

- **ALWAYS** use `useCurrentFrame()` for animations
- **NEVER** use R3F's `useFrame()` hook
- **ALWAYS** import `ThreeCanvas` from `@remotion/three`
- Update 3D objects via `useEffect` with frame dependencies

---

## Creating Custom Animations

### Creating a 2D Animation

1. Create a new file in `src/animations/2d/`:

```bash
src/animations/2d/MyAnimation2D.tsx
```

2. Implement your animation:

```tsx
import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

export const MyAnimation2D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();

  // Your animation logic here
  const x = interpolate(frame, [0, durationInFrames], [0, width]);

  return (
    <div style={{ width, height, backgroundColor: '#000' }}>
      <div style={{ transform: `translateX(${x}px)` }}>My 2D Animation</div>
    </div>
  );
};
```

3. Register the composition in `src/Root.tsx`:

```tsx
import { MyAnimation2D } from './animations/2d/MyAnimation2D';

// In RemotionRoot component:
<Composition
  id="MyAnimation2D"
  component={MyAnimation2D}
  durationInFrames={150}
  fps={30}
  width={1920}
  height={1080}
/>;
```

4. Render the animation:

```bash
npm run convert -- --type 2d --composition MyAnimation2D
```

### Creating a 3D Animation

1. Create a new file in `src/animations/3d/`:

```bash
src/animations/3d/MyAnimation3D.tsx
```

2. Implement your animation:

```tsx
import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';

export const MyAnimation3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const rotation = interpolate(frame, [0, durationInFrames], [0, Math.PI * 2]);

  const meshRef = React.useRef<THREE.Mesh>(null);

  React.useEffect(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y = rotation;
    }
  }, [frame, rotation]);

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#000' }}>
      <ThreeCanvas>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        <mesh ref={meshRef}>
          <torusGeometry args={[2, 0.5, 16, 100]} />
          <meshStandardMaterial color="#00ff00" />
        </mesh>
      </ThreeCanvas>
    </div>
  );
};
```

3. Register the composition in `src/Root.tsx`:

```tsx
import { MyAnimation3D } from './animations/3d/MyAnimation3D';

// In RemotionRoot component:
<Composition
  id="MyAnimation3D"
  component={MyAnimation3D}
  durationInFrames={180}
  fps={30}
  width={1920}
  height={1080}
/>;
```

4. Render the animation:

```bash
npm run convert -- --type 3d --composition MyAnimation3D
```

---

## Rendering Videos

### Basic Rendering

```bash
# Render with default settings
npm run convert -- --type 2d --composition HelloWorld2D

# Render with custom output path
npm run convert -- --type 2d --composition HelloWorld2D --output videos/hello.mp4
```

### Advanced Rendering Options

You can use the Remotion CLI directly for more control:

```bash
# Render with custom codec
npx remotion render HelloWorld2D out.mp4 --codec h264

# Render with custom quality
npx remotion render HelloWorld2D out.mp4 --quality 90

# Render specific frame range
npx remotion render HelloWorld2D out.mp4 --frames 0-100

# Render image sequence
npx remotion render HelloWorld2D out/frame-%04d.png --image-sequence

# Render with custom frame rate
npx remotion render HelloWorld2D out.mp4 --fps 60

# Overwrite existing file
npx remotion render HelloWorld2D out.mp4 --overwrite
```

### Rendering in Preview Mode

To preview animations before rendering:

```bash
# Start Remotion Studio
npm run dev

# Navigate to http://localhost:3000
# Select your composition and preview
```

---

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- src/animations/2d/HelloWorld2D.test.tsx

# Run with coverage
npm run test:coverage
```

### Writing Tests

Test animations using the `<Thumbnail />` component:

```tsx
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Thumbnail } from '@remotion/thumbnail';
import { MyAnimation2D } from './MyAnimation2D';

describe('MyAnimation2D', () => {
  it('renders at frame 0', () => {
    const { container } = render(
      <Thumbnail
        component={MyAnimation2D}
        frameToDisplay={0}
        compositionWidth={1920}
        compositionHeight={1080}
        noSuspense
      />
    );
    expect(container.firstChild).toBeDefined();
  });

  it('renders at frame 50', () => {
    const { container } = render(
      <Thumbnail
        component={MyAnimation2D}
        frameToDisplay={50}
        compositionWidth={1920}
        compositionHeight={1080}
        noSuspense
      />
    );
    expect(container.firstChild).toBeDefined();
  });
});
```

---

## Advanced Usage

### Using Built-in Components

The project includes reusable animation components:

#### Fade Component

```tsx
import { Fade } from '../components/Fade';

<Fade inFrame={0} duration={30} outFrame={120}>
  <div>Fade in/out content</div>
</Fade>;
```

#### Scale Component

```tsx
import { Scale } from '../components/Scale';

<Scale inFrame={0} duration={30} fromScale={0} toScale={1}>
  <div>Scale in content</div>
</Scale>;
```

#### Slide Component

```tsx
import { Slide } from '../components/Slide';

<Slide inFrame={0} duration={30} fromX={100} fromY={0}>
  <div>Slide in content</div>
</Slide>;
```

#### AnimatedText Component

```tsx
import { AnimatedText } from '../components/AnimatedText';

<AnimatedText text="Hello World" fontSize={60} color="#fff" inFrame={0} duration={30} />;
```

### Using Custom Hooks

#### useAnimation Hook

```tsx
import { useAnimation } from '../../hooks/useAnimation';

const { frame, fps, durationInFrames, normalizedFrame, progress, isComplete } = useAnimation(0);
```

#### useLoopingAnimation Hook

```tsx
import { useLoopingAnimation } from '../../hooks/useAnimation';

const { frame, loopFrame, loopProgress } = useLoopingAnimation(loopDuration, startFrame);
```

#### useBounce Hook

```tsx
import { useBounce } from '../../hooks/useAnimation';

const { frame, progress, bounce } = useBounce(duration, amplitude, startFrame);
```

### Using Utility Functions

```tsx
import { fadeIn, fadeOut, scaleIn, scaleOut, slideIn, slideOut } from '../../utils/animation';

const opacity = fadeIn(frame, startFrame, duration);
const scale = scaleOut(frame, startFrame, duration, maxScale);
const x = slideIn(frame, startFrame, duration, fromX);
```

### Using Sequence Component

Time multiple animations using `Sequence`:

```tsx
import { Sequence } from 'remotion';

<Sequence from={0} durationInFrames={30}>
  <div>First animation</div>
</Sequence>

<Sequence from={30} durationInFrames={30}>
  <div>Second animation</div>
</Sequence>

<Sequence from={60} durationInFrames={30}>
  <div>Third animation</div>
</Sequence>
```

---

## Troubleshooting

### Common Issues

#### Issue: Animation renders black screen

**Solution**: Ensure you're using `useCurrentFrame()` and not R3F's `useFrame()` in 3D animations.

#### Issue: 3D objects don't animate

**Solution**: Make sure to update mesh properties in a `useEffect` hook with `[frame]` as a dependency.

#### Issue: TypeScript errors

**Solution**: Run `npm run typecheck` to identify type issues and fix them.

#### Issue: Linting errors

**Solution**: Run `npm run lint:fix` to auto-fix most linting issues.

#### Issue: Preview won't load

**Solution**: Ensure all dependencies are installed with `npm install` and try restarting the dev server.

#### Issue: Rendering takes too long

**Solution**: Try reducing video quality, using image sequence, or optimizing 3D models.

### Getting Help

- Check the [Remotion Documentation](https://www.remotion.dev/docs)
- Review the [AGENTS.md](./AGENTS.md) file for development guidelines
- Look at example animations in `src/animations/` for reference

---

## Summary

React Magic provides a powerful system for converting React animations to MP4 videos. Key takeaways:

1. **Always** use `useCurrentFrame()` for animations (never R3F's `useFrame()`)
2. **Always** use `ThreeCanvas` from `@remotion/three` for 3D animations
3. Use the provided utility components and hooks for common animations
4. Test animations at specific frames using `<Thumbnail />`
5. Render videos using the CLI script or Remotion CLI directly
6. Follow the TypeScript and code style guidelines in AGENTS.md

Happy animating! 🎬
