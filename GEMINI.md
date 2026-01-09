# React Magic

## Project Overview

**React Magic** is an automated workflow and library for converting React animations into MP4 videos. It leverages **Remotion** to programmatically generate video content from React components, supporting both 2D (standard DOM/CSS) and 3D (React Three Fiber) animations.

### Key Technologies

- **Core:** React, TypeScript, Remotion
- **3D:** Three.js, @react-three/fiber, @remotion/three
- **Build/Test:** Vite, Vitest
- **Linting:** ESLint, Prettier

## Building and Running

### Installation

```bash
npm install
```

### Development (Remotion Studio)

Start the visual editor to preview and debug animations:

```bash
npm run dev
# Opens http://localhost:3000
```

### Rendering Videos

Use the custom CLI script to render animations to MP4:

```bash
# List available animations
npm run convert -- --type 2d --list

# Render a specific composition
npm run convert -- --type 2d --composition HelloWorld2D --output out/hello.mp4
npm run convert -- --type 3d --composition RotatingCube3D --output out/cube.mp4
```

### Testing

Run the test suite (Vitest):

```bash
npm test
npm run typecheck
```

## Project Structure

- `src/animations/`: Contains the actual animation compositions.
  - `2d/`: Standard React 2D animations.
  - `3d/`: React Three Fiber 3D animations.
- `src/components/`: Reusable animation helpers (Fade, Scale, Slide, AnimatedText).
- `src/converters/`: Logic for listing and rendering specific animation types.
- `src/hooks/`: Custom hooks for animation timing (`useAnimation`, `useLoopingAnimation`).
- `src/scripts/`: CLI entry points (e.g., `convert.ts`).
- `src/Root.tsx`: Registering compositions for Remotion.

## Development Conventions

### General

- **Strict Types:** The project uses TypeScript. Ensure `npm run typecheck` passes.
- **Linting:** Follow the established ESLint and Prettier rules.

### Animation Rules (Critical)

1.  **Frame-Based Timing:** Always use `useCurrentFrame()` from Remotion to drive animations.
2.  **3D Specifics:**
    - **Canvas:** Use `ThreeCanvas` from `@remotion/three`, _not_ the standard R3F `Canvas`.
    - **No `useFrame`:** Do _not_ use R3F's `useFrame` loop. Logic must be deterministic based on the current frame index.
    - **Refs & Effects:** Update 3D object properties (rotation, position) inside `useEffect` hooks dependent on `frame`.

### Testing Strategy

- Use the `Thumbnail` component from `@remotion/player` to render specific frames in tests.
- Verify component existence and style properties at key frames (start, middle, end).
