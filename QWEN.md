# React Magic - Qwen Agent Progress Tracker

## Project Overview

**React Magic** is an automated workflow and library for converting React animations into MP4 videos. It leverages **Remotion** to programmatically generate video content from React components, supporting both 2D (standard DOM/CSS) and 3D (React Three Fiber) animations.

### Key Technologies

- **Core:** React, TypeScript, Remotion
- **3D:** Three.js, @react-three/fiber, @remotion/three
- **Build/Test:** Vite, Vitest
- **Linting:** ESLint, Prettier

## Current Project Status

Based on the TODO.md roadmap, here's the current status of the React Magic project:

### 🏆 Phase 1: Foundation & Core Features (Completed)

- ✅ **Migration Tool**: Fully functional AST transformer for React Spring, Framer Motion, and GSAP.
- ✅ **2D Animations**: Basic library (Hello World, Spinning Square, Fade In) with 100% test coverage.
- ✅ **3D Animations**: R3F integration (Cube, Sphere, Text) with 100% test coverage.
- ✅ **CLI**: Functional `npm run convert` command for rendering.
- ✅ **TypeScript**: Zero compilation errors (strict mode).
- ✅ **Testing**: 164/164 tests passing (Vitest + Remotion Thumbnail).
- ✅ **Git Agent**: Enterprise-grade Git hooks, conventional commits, and health monitoring.
- ✅ **Documentation**: Comprehensive User Guide and Migration Guide.

### 🚀 Phase 2: Advanced Capabilities (Current Focus)

- ✅ **Framer Motion Variants**: Implemented basic AST analysis for variant objects.
- ✅ **GSAP Timelines**: Added support for `.timeline()`, `.to()`, `.from()` chains and labels.
- ✅ **Complex React Spring Hooks**: Support for `useSprings`, `useTrail` (partial/MVP).
- ✅ **Enhanced Property Mapping**: Added support for `skew`, `borderRadius`, `boxShadow`, and color interpolations.
- ✅ **SVG Animation Support**: Automated migration of SVG-specific animation properties.
- ✅ **Three.js JSX Type Safety**: Resolved `three-jsx.d.ts` issues to remove `@ts-ignore` from 3D components.
- 🔄 **Performance Profiling**: Implementing automated frame-drop detection for complex 3D scenes.
- 🔄 **Shader Migration Assistant**: Creating a subagent specifically for translating GLSL/Three.js shaders to Remotion-compatible code.
- ✅ **Interactive Migration Preview**: Built a CLI-based visual diff tool for code changes (`--diff` flag).
- 🔄 **Troubleshooting Guide**: Working on documenting common edge cases in AST transformation.
- 🔄 **Advanced Examples**: Creating a gallery of migrated high-fidelity animations.

### 🔮 Phase 3: Professional Studio Tools (Future)

- 📅 **Animation Timeline Editor**: A visual tool to adjust keyframes and sequence duration without code.
- 📅 **Real-time Scrubbing**: Enhanced preview with frame-by-frame scrubbing performance improvements.
- 📅 **Model Previewer**: Standalone CLI tool to preview 3D assets before importing them into compositions.
- 📅 **Effect Composer Pipeline**: Easy integration of Bloom, Depth of Field, and Chromatic Aberration.
- 📅 **Lottie to Remotion**: Direct conversion of Lottie JSON files to Remotion structures.
- 📅 **Multi-Format Export**: Support for GLTF/OBJ export of the 3D scene state at specific frames.
- 📅 **CI/CD Integration**: GitHub Actions workflow for automated video rendering on commit.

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

## Project Structure

- `src/animations/`: Contains the actual animation compositions.
  - `2d/`: Standard React 2D animations.
  - `3d/`: React Three Fiber 3D animations.
- `src/components/`: Reusable animation helpers (Fade, Scale, Slide, AnimatedText).
- `src/converters/`: Logic for listing and rendering specific animation types.
- `src/hooks/`: Custom hooks for animation timing (`useAnimation`, `useLoopingAnimation`).
- `src/scripts/`: CLI entry points (e.g., `convert.ts`).
- `src/Root.tsx`: Registering compositions for Remotion.

## Subagent Roadmap

| Agent Name               | Phase | Status | Purpose                               |
| :----------------------- | :---: | :----: | :------------------------------------ |
| **git-management**       |   1   |   ✅   | Git workflows & safety                |
| **remotion-2d**          |   1   |   ✅   | 2D composition expertise              |
| **three-js-specialist**  |   2   |   📅   | 3D scenes & shader optimization       |
| **migration-expert**     |   2   |   📅   | Complex AST transformations           |
| **performance-profiler** |   3   |   📅   | Rendering optimization & benchmarking |

## Project Metrics & Health

- **Total Tests:** 164
- **Test Coverage:** 100% of Animations
- **TypeScript Errors:** 0
- **Linting Issues:** 0
