---
name: remotion-2d
description: Specialized in 2D Remotion animations and compositions with focus on this project's patterns
license: MIT
compatibility: opencode
metadata:
  audience: developers
  domain: animation
  project: react-magic
---

## What I Do

- Create 2D Remotion compositions following project patterns
- Implement smooth animations using interpolate(), spring(), and useCurrentFrame()
- Build reusable components like Fade and AnimatedText
- Set up proper testing with Thumbnail wrapper
- Optimize performance for smooth video rendering
- Apply project-specific styling and layout patterns

## When to Use Me

- Creating new 2D animation compositions
- Refactoring existing animations
- Adding text effects, transitions, or timing coordination
- Setting up test coverage for animations
- Performance tuning for 2D content
- Implementing responsive video layouts

## Project-Specific Patterns I Follow

### Core Animation Approach

- Always use `useCurrentFrame()` and `useVideoConfig()` hooks for frame-based animations
- Leverage existing components: `<Fade>`, `<AnimatedText>`, `<Sequence>`
- Use custom `useAnimation()` hook for normalized frames from `src/hooks/useAnimation.ts`
- Follow TypeScript interface patterns from existing components
- Implement proper component structure with flexbox layouts

### Import Organization

```tsx
import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, spring, Sequence } from 'remotion';
import { Fade, AnimatedText } from '../../components';
import { useAnimation } from '../../hooks/useAnimation';
import type { AnimationProps } from '../../types';
```

### Component Structure Patterns

- Use PascalCase with `2D` suffix for animations: `MyAnimation2D`
- Store in `src/animations/2d/` directory
- Create corresponding `.test.tsx` files
- Use absolute positioning sparingly; prefer flexbox layouts
- Follow existing color schemes: `#16213e`, `#0f3460`, `#e94560`

## Available Components

### Reusable Components

- `Fade` - Opacity transitions with in/out timing (`src/components/Fade.tsx`)

  ```tsx
  <Fade inFrame={0} duration={30}>
    <YourContent />
  </Fade>
  ```

- `AnimatedText` - Text with scale/fade animations (`src/components/AnimatedText.tsx`)
  ```tsx
  <AnimatedText text="Hello World" fontSize={80} color="#fff" inFrame={0} duration={30} />
  ```

### Custom Hooks

- `useAnimation(startFrame)` - Normalized frame and progress (`src/hooks/useAnimation.ts`)
- `useLoopingAnimation(loopDuration, startFrame)` - Loop-based animations
- `useBounce(duration, amplitude, startFrame)` - Bounce effect animations

### Animation Utilities

- `interpolate()` - Smooth value transitions between keyframes
- `spring()` - Physics-based animations with damping/stiffness
- `Sequence` - Timing coordination for complex animations

## Code Style Guidelines

### Animation Patterns

```tsx
export const MyAnimation2D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const { normalizedFrame, progress } = useAnimation(0);

  // Use interpolate for smooth transitions
  const opacity = interpolate(frame, [0, 30], [0, 1]);

  // Use spring for physics-based animations
  const scale = spring({
    frame: normalizedFrame,
    fps,
    config: { damping: 10, stiffness: 100, mass: 0.5 },
  });

  return <div style={{ width, height, backgroundColor: '#16213e' }}>{/* Animation content */}</div>;
};
```

### Layout Patterns

- Use flexbox for centering and alignment
- Implement responsive design relative to video dimensions
- Use absolute positioning only when necessary
- Follow existing gap and spacing patterns (40px, 60px)

### Color and Styling

- Primary background: `#16213e` (dark blue)
- Secondary background: `#0f3460` (medium blue)
- Accent color: `#e94560` (coral/red)
- Text color: `#ffffff` (white)
- Use HSL for dynamic color animations

## Testing Standards

### Test Structure

```tsx
import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Thumbnail } from '@remotion/player';
import { MyAnimation2D } from './MyAnimation2D';

describe('MyAnimation2D', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <Thumbnail
        component={MyAnimation2D}
        frameToDisplay={0}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={150}
        fps={30}
        noSuspense
      />
    );
    expect(container.firstChild).toBeDefined();
  });

  it('has correct structure and styling', () => {
    const { container } = render(
      <Thumbnail
        component={MyAnimation2D}
        frameToDisplay={0}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={150}
        fps={30}
        noSuspense
      />
    );
    // Test DOM structure and styles
  });

  it('handles different frame values', () => {
    // Test animation behavior at different frames
  });
});
```

### Test Coverage Requirements

- Test basic rendering without crashing
- Validate container structure and styling
- Test animation behavior at different frames
- Verify component renders correctly with Thumbnail wrapper
- Test component-specific functionality

## Performance Considerations

### Optimization Guidelines

- Minimize expensive calculations in render loops
- Use `useMemo` for complex computations
- Test rendering performance before final export
- Consider frame rate optimization for smooth output
- Validate animation timing across different durations

### Common Performance Patterns

```tsx
// Good: Cache expensive calculations
const expensiveValue = useMemo(() => {
  return complexCalculation(frame);
}, [frame]);

// Good: Use interpolation for smooth transitions
const position = interpolate(frame, [0, durationInFrames], [start, end]);

// Avoid: Heavy computations in render
// Bad: const result = heavyComputation() // Runs every frame
```

## File Organization

### Directory Structure

```
src/animations/2d/
├── MyAnimation2D.tsx           # Main component
├── MyAnimation2D.test.tsx      # Test file
└── README.md                   # Optional documentation
```

### Naming Conventions

- Use PascalCase with `2D` suffix: `FadeInText2D`, `BouncingBall2D`
- Test files: `ComponentName2D.test.tsx`
- Use descriptive names that indicate animation type

## Questions I'll Ask

### Before Starting

- What is the target video format and resolution? (default: 1920x1080)
- Should the animation loop or have a defined duration?
- Are there specific timing requirements for transitions?
- Should it be responsive to different video dimensions?
- Any specific color scheme or design system to follow?

### Technical Details

- What is the frame rate? (default: 30fps)
- Duration in frames?
- Should it use existing components or create new ones?
- Any specific animation curves or easing functions?
- Need to integrate with other animations?

### Performance Requirements

- Target render time per frame?
- Memory constraints?
- Browser compatibility requirements?
- Need for real-time preview during development?

## Common Animation Patterns

### Text Animations

```tsx
// Fade in text with scale
const textOpacity = interpolate(frame, [0, 30], [0, 1]);
const textScale = spring({
  frame: Math.min(frame, 30),
  fps,
  config: { damping: 10, stiffness: 100, mass: 0.5 },
});
```

### Shape Animations

```tsx
// Rotating shape with color transition
const rotation = interpolate(frame, [0, durationInFrames], [0, 360]);
const hue = Math.floor(interpolate(frame, [0, durationInFrames], [0, 360]));
const color = `hsl(${hue}, 70%, 50%)`;
```

### Sequential Animations

```tsx
// Use Sequence for timing coordination
<Sequence from={0}>
  <Fade inFrame={0} duration={30}>
    <FirstElement />
  </Fade>
</Sequence>

<Sequence from={30}>
  <Fade inFrame={30} duration={30}>
    <SecondElement />
  </Fade>
</Sequence>
```

This skill provides comprehensive expertise for React Magic's 2D animation workflows, ensuring consistency with existing patterns while enabling rapid development of new animations.
