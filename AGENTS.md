# Agent Guidelines for React Magic

## Project Overview

This is a Remotion-based automated workflow for converting React animations (both 2D and 3D) to MP4 videos. The project provides two separate converters - one for 2D animations and one for 3D animations (using React Three Fiber). Users should be able to follow a documented guide to generate videos.

## Build, Test, and Lint Commands

### Package Management

- `npm install` - Install all dependencies
- `npm install <package> --save-dev` - Install dev dependency

### Development

- `npm run dev` - Start Remotion Studio development server
- `npm run build` - Build the project for production

### Linting & Formatting

- `npm run lint` - Run ESLint to check code quality
- `npm run lint:fix` - Auto-fix linting issues
- `npm run format` - Run Prettier to format code
- `npm run format:check` - Check if code is formatted

### Type Checking

- `npm run typecheck` - Run TypeScript compiler to check types without emitting files
- `npx tsc --noEmit` - Alternative typecheck command

### Testing

- `npm test` - Run all tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage report
- `npm test -- path/to/test.test.tsx` - Run a specific test file
- `npx vitest run path/to/test.test.tsx` - Alternative single test command

### Remotion Specific Commands

- `npx remotion render <composition> out.mp4` - Render a composition to MP4
- `npx remotion compositions` - List all available compositions
- `npx remotion preview` - Open the Remotion Studio preview

## Code Style Guidelines

### File Naming Conventions

- Use PascalCase for React components: `MyComponent.tsx`
- Use camelCase for utilities and hooks: `useAnimation.ts`, `calculateFrame.ts`
- Use kebab-case for test files: `my-component.test.tsx`
- Store 2D animations in `src/animations/2d/`
- Store 3D animations in `src/animations/3d/`

### Import Organization

1. React and Remotion imports first
2. Third-party libraries
3. Internal imports (relative paths)
4. Type imports at the top with `import type { ... }`

Example:

```tsx
import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { MyComponent } from './MyComponent';
import type { AnimationConfig } from './types';
```

### Component Structure

- Functional components only (no class components)
- Extract reusable logic into custom hooks starting with `use`
- Use `useCurrentFrame()` hook for all animations to ensure frame accuracy
- In 3D animations, use `<ThreeCanvas />` from `@remotion/three`, not `<Canvas />` from R3F

### Type Safety

- All components must have TypeScript interfaces for props
- Use `React.FC<PropType>` or explicit function signatures
- Prefer `interface` over `type` for object shapes, `type` for unions/primitives
- Use strict mode in tsconfig.json

### Formatting

- Use Prettier for code formatting (2-space indentation)
- Use single quotes for strings
- Trailing commas for multi-line objects/arrays
- Semicolons at end of statements
- Avoid @ts-ignore comments unless absolutely necessary
- Use proper Three.js JSX types from @types/three

### Error Handling

- Use try-catch for async operations
- Provide meaningful error messages
- Log errors with context, not just message
- Use error boundaries for React component error handling

### Animation Best Practices

- Always drive animations with `useCurrentFrame()`, never `useFrame()` from R3F
- Use `interpolate()` and `spring()` helpers for smooth animations
- Define composition metadata (width, height, fps, duration) clearly
- Keep compositions modular and reusable
- Use `Sequence` component for timing complex animations
- Preload 3D models (.gltf/.glb) before rendering

### 3D Specific Guidelines

- Install `@remotion/three` and `three` packages
- Import models as static assets
- Animate position, rotation, and materials using React state + Remotion hooks
- Avoid heavy computations in the render loop
- Consider using Remotion Lambda for complex 3D renders

### Testing Guidelines

- Wrap Remotion components in `<Thumbnail />` with `noSuspense` prop for testing
- Test at specific frames using `frameToDisplay` prop
- Use React Testing Library for component tests
- Test both 2D and 3D animation compositions
- Validate frame-by-frame behavior for critical animations

### Documentation

- Add JSDoc comments for utility functions
- Document composition parameters (width, height, fps, duration)
- Create user-facing guides for the conversion workflow
- Include examples for both 2D and 3D workflows

## Project Structure Recommendations

```
src/
├── animations/
│   ├── 2d/           # 2D animation compositions
│   └── 3d/           # 3D animation compositions (R3F)
├── components/       # Reusable React components
├── hooks/            # Custom hooks
├── utils/            # Utility functions
├── types/            # TypeScript type definitions
└── converters/       # 2D and 3D converter logic
```

## Key Dependencies

- `remotion` - Core Remotion framework
- `@remotion/three` - Three.js integration for 3D
- `@remotion/renderer` - Video rendering APIs
- `three` - 3D graphics library
- `react-three-fiber` - React renderer for Three.js

## Common Patterns

### Basic Composition

```tsx
import { useCurrentFrame, useVideoConfig } from 'remotion';

export const MyAnimation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  // Animation logic here
  return <div>Animated content</div>;
};
```

### 3D Composition

```tsx
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame } from 'remotion';

export const My3DAnimation: React.FC = () => {
  const frame = useCurrentFrame();
  return <ThreeCanvas>{/* 3D content */}</ThreeCanvas>;
};
```

### Running a Single Test

```bash
npm test -- path/to/test.test.tsx
```

or

```bash
npx vitest run path/to/test.test.tsx
```

## Performance Considerations

- Optimize 3D models (reduce polygon count, compress textures)
- Use lazy loading for heavy assets
- Test rendering performance before final export
- Consider using Remotion Lambda for long/complex renders
- Preview at lower resolution during development

## Security Notes

- Never commit API keys or credentials
- Use environment variables for sensitive data
- Sanitize user inputs in converters
- Validate file uploads (for custom assets)
