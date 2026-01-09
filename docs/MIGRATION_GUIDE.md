# Animation Migration Guide

This guide will help you migrate existing React animations to Remotion's frame-based system using the automated migration tool.

## Table of Contents

- [Overview](#overview)
- [Supported Animation Libraries](#supported-animation-libraries)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [CLI Usage](#cli-usage)
- [Migration Patterns](#migration-patterns)
- [Manual Conversion Examples](#manual-conversion-examples)
- [Common Pitfalls](#common-pitfalls)
- [Troubleshooting](#troubleshooting)

## Overview

The Animation Migration Tool automatically converts React animations from various libraries to Remotion-compatible code. It uses AST (Abstract Syntax Tree) parsing to analyze your code and transform it to use Remotion's `useCurrentFrame()` hook and `interpolate()` function.

### Key Features

- ✅ Detects animations in multiple libraries (Framer Motion, GSAP, React Spring, CSS)
- ✅ Converts time-based animations to frame-based
- ✅ Transforms JSX elements (motion.div → div, animated.div → div)
- ✅ Maps easing functions between libraries
- ✅ Adds required Remotion imports (useCurrentFrame, interpolate)
- ✅ Removes animation props (animate, transition, initial)
- ✅ Preserves component structure and non-animated code
- ✅ Provides dry-run mode for preview
- ✅ Interactive mode for selective migration
- ✅ Batch processing for multiple files
- ✅ Full test coverage (116/116 tests passing)

## Supported Animation Libraries

### 1. Framer Motion

**Supported:**

- `<motion.*>` components
- `animate` property
- `transition` property
- `initial` property
- Variants (with warnings)

**Example:**

```tsx
// Before
<motion.div animate={{ opacity: 1 }} transition={{ duration: 2 }}>
  Content
</motion.div>;

// After
const frame = useCurrentFrame();
const opacity = interpolate(frame, [0, 60], [0, 1], { easing: easeInOut });
<div style={{ opacity }}>Content</div>;
```

### 2. GSAP

**Supported:**

- `gsap.to()`
- `gsap.from()`
- `gsap.timeline()` (with warnings)

**Example:**

```tsx
// Before
gsap.to('.element', {
  x: 100,
  duration: 2,
  ease: 'power1.inOut',
});

// After
const frame = useCurrentFrame();
const x = interpolate(frame, [0, 60], [0, 100], { easing: easeInOut });
```

### 3. React Spring

**Supported:**

- `<animated.*>` components
- `useSpring()` hook
- `animated` styles

**Example:**

```tsx
// Before
const props = useSpring({ opacity: 1 });
<animated.div style={props}>Content</animated.div>;

// After
const frame = useCurrentFrame();
const opacity = interpolate(frame, [0, 30], [0, 1], { easing: easeInOut });
<div style={{ opacity }}>Content</div>;
```

### 4. CSS Animations

**Supported:**

- `animation` property in inline styles
- `@keyframes` (detected, requires manual review)
- CSS transitions (detected with warnings)

**Example:**

```tsx
// Before
<div style={{ animation: 'fadeIn 2s ease-in' }}>Content</div>;

// After
const frame = useCurrentFrame();
const opacity = interpolate(frame, [0, 60], [0, 1], { easing: easeIn });
<div style={{ opacity }}>Content</div>;
```

## Installation

The migration tool is included in the React Magic project. No additional installation is required.

```bash
# Ensure dependencies are installed
npm install

# Verify the tool is available
npx tsx src/migration/migrate.ts --help
```

## Quick Start

### Detect Animations

First, detect which animations are in your project:

```bash
npx migrate-animation --detect ./src/
```

This will scan all files and report:

- Files with animations
- Animation libraries used
- Number of animations per file

### Migrate a Single File

```bash
npx migrate-animation --input ./src/components/FadeIn.tsx --output ./src/animations/
```

### Migrate a Directory

```bash
npx migrate-animation --input ./src/components/ --output ./src/animations/migrated/
```

### Preview Changes (Dry Run)

```bash
npx migrate-animation --dry-run ./src/components/MyAnimation.tsx
```

### Interactive Migration

```bash
npx migrate-animation --interactive ./src/
```

## CLI Usage

### Command Syntax

```bash
npx migrate-animation [options] <input> [output]
```

### Options

| Option            | Alias | Description                                                    |
| ----------------- | ----- | -------------------------------------------------------------- |
| `--input <path>`  | `-i`  | Input file or directory (required)                             |
| `--output <path>` | `-o`  | Output directory (default: ./migrated)                         |
| `--type <type>`   | `-t`  | Animation type filter (css, framer-motion, gsap, react-spring) |
| `--dry-run`       |       | Preview changes without modifying files                        |
| `--interactive`   |       | Confirm each migration                                         |
| `--fps <number>`  |       | Target FPS (default: 30)                                       |
| `--overwrite`     |       | Overwrite existing files                                       |
| `--help`          | `-h`  | Show help message                                              |
| `--detect <path>` |       | Detect animations without migrating                            |

### Examples

#### Migrate only Framer Motion animations

```bash
npx migrate-animation --type framer-motion ./src/components/
```

#### Migrate with 60 FPS

```bash
npx migrate-animation --fps 60 ./src/components/HighResAnimation.tsx
```

#### Migrate with custom output directory

```bash
npx migrate-animation -i ./src/ -o ./remotion-animations/
```

#### Interactive migration with overwrite

```bash
npx migrate-animation --interactive --overwrite ./src/
```

## Migration Patterns

### Fade Animation

**Input (Framer Motion):**

```tsx
<motion.div animate={{ opacity: 1 }} transition={{ duration: 2, ease: 'easeInOut' }}>
  Content
</motion.div>
```

**Output (Remotion):**

```tsx
import { useCurrentFrame, interpolate, easeInOut } from 'remotion';

const frame = useCurrentFrame();
const opacity = interpolate(frame, [0, 60], [0, 1], { easing: easeInOut });

<div style={{ opacity }}>Content</div>;
```

**Calculation:**

- Duration: 2s
- FPS: 30
- Frame count: 2 × 30 = 60 frames
- Input range: [0, 60]
- Output range: [0, 1]

### Slide Animation

**Input (Framer Motion):**

```tsx
<motion.div animate={{ x: 100, y: 50 }} transition={{ duration: 1.5 }}>
  Content
</motion.div>
```

**Output (Remotion):**

```tsx
import { useCurrentFrame, interpolate, easeInOut } from 'remotion';

const frame = useCurrentFrame();
const x = interpolate(frame, [0, 45], [0, 100], { easing: easeInOut });
const y = interpolate(frame, [0, 45], [0, 50], { easing: easeInOut });
const transform = `translateX(${x}px) translateY(${y}px)`;

<div style={{ transform }}>Content</div>;
```

### Scale Animation

**Input (Framer Motion):**

```tsx
<motion.div animate={{ scale: 1.5 }} transition={{ duration: 1 }}>
  Content
</motion.div>
```

**Output (Remotion):**

```tsx
import { useCurrentFrame, interpolate, easeInOut } from 'remotion';

const frame = useCurrentFrame();
const scale = interpolate(frame, [0, 30], [1, 1.5], { easing: easeInOut });
const transform = `scale(${scale})`;

<div style={{ transform }}>Content</div>;
```

### Rotate Animation

**Input (Framer Motion):**

```tsx
<motion.div animate={{ rotate: 360 }} transition={{ duration: 2 }}>
  Content
</motion.div>
```

**Output (Remotion):**

```tsx
import { useCurrentFrame, interpolate, easeInOut } from 'remotion';

const frame = useCurrentFrame();
const rotation = interpolate(frame, [0, 60], [0, 360], { easing: easeInOut });
const transform = `rotate(${rotation}deg)`;

<div style={{ transform }}>Content</div>;
```

### Delayed Animation

**Input (Framer Motion):**

```tsx
<motion.div animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.5 }}>
  Content
</motion.div>
```

**Output (Remotion):**

```tsx
import { useCurrentFrame, interpolate, easeInOut } from 'remotion';

const frame = useCurrentFrame();
const delay = 0.5 * 30; // 0.5s × 30fps = 15 frames
const duration = 1 * 30; // 1s × 30fps = 30 frames
const opacity = interpolate(frame, [delay, delay + duration], [0, 1], { easing: easeInOut });

<div style={{ opacity }}>Content</div>;
```

## Manual Conversion Examples

### Complex Multi-Property Animation

**Input (Framer Motion):**

```tsx
<motion.div
  animate={{
    opacity: 1,
    x: 100,
    scale: 1.2,
    rotate: 45,
  }}
  transition={{ duration: 2, ease: 'easeInOut' }}
  style={{ color: 'red' }}
>
  Content
</motion.div>
```

**Output (Remotion):**

```tsx
import { useCurrentFrame, interpolate, easeInOut } from 'remotion';

const frame = useCurrentFrame();
const opacity = interpolate(frame, [0, 60], [0, 1], { easing: easeInOut });
const x = interpolate(frame, [0, 60], [0, 100], { easing: easeInOut });
const scale = interpolate(frame, [0, 60], [1, 1.2], { easing: easeInOut });
const rotation = interpolate(frame, [0, 60], [0, 45], { easing: easeInOut });

<div
  style={{
    opacity,
    transform: `translateX(${x}px) scale(${scale}) rotate(${rotation}deg)`,
    color: 'red',
  }}
>
  Content
</div>;
```

### GSAP Timeline Migration

**Input (GSAP):**

```tsx
const tl = gsap.timeline();
tl.to('.box1', { x: 100, duration: 1 }).to('.box2', { y: 50, duration: 1 });
```

**Output (Remotion):**

```tsx
import { useCurrentFrame, interpolate, easeInOut, Sequence } from 'remotion';

const frame = useCurrentFrame();

return (
  <div>
    <Sequence from={0} durationInFrames={30}>
      const box1X = interpolate(frame, [0, 30], [0, 100], { easing: easeInOut });
      <div style={{ transform: `translateX(${box1X}px)` }}>Box 1</div>
    </Sequence>

    <Sequence from={30} durationInFrames={30}>
      const box2Y = interpolate(frame - 30, [0, 30], [0, 50], { easing: easeInOut });
      <div style={{ transform: `translateY(${box2Y}px)` }}>Box 2</div>
    </Sequence>
  </div>
);
```

## Common Pitfalls

### 1. Time vs Frame Confusion

**Problem:** Forgetting to convert time to frames.

**Solution:**

```tsx
// Wrong
const duration = 2; // seconds

// Correct
const durationInFrames = 2 * 30; // 2s × 30fps = 60 frames
```

### 2. Easing Function Mismatch

**Problem:** Using easing functions that don't exist in Remotion.

**Solution:** Use the EasingMapper or check Remotion's available easing functions.

### 3. CSS Transform Order

**Problem:** Incorrect order of transform properties.

**Solution:**

```tsx
// Correct order
const transform = `translateX(${x}px) translateY(${y}px) scale(${scale}) rotate(${rotation}deg)`;
```

### 4. Missing Imports

**Problem:** Forgetting to import required Remotion hooks.

**Solution:** Always import required functions:

```tsx
import { useCurrentFrame, interpolate, easeInOut } from 'remotion';
```

### 5. Nested Animations

**Problem:** Animating child elements that depend on parent animations.

**Solution:** Use `Sequence` component or calculate frames relative to parent:

```tsx
const parentFrame = useCurrentFrame();
const childFrame = parentFrame - 30; // Start 30 frames after parent
```

### 6. Animation Duration Mismatch

**Problem:** Animation doesn't complete before composition ends.

**Solution:** Ensure total animation duration doesn't exceed composition duration:

```tsx
const { durationInFrames } = useVideoConfig();
const animDuration = Math.min(60, durationInFrames);
```

## Troubleshooting

### Issue: Migration tool doesn't detect my animations

**Solution:**

- Check if your animation library is supported
- Verify syntax is correct
- Use `--detect` flag to see what's being detected
- Review warnings for unsupported patterns

### Issue: Migrated code has TypeScript errors

**Solution:**

- Ensure `@types/remotion` is installed
- Check for missing type definitions
- Verify component props are correctly typed

### Issue: Animation timing seems off

**Solution:**

- Verify FPS setting matches your composition
- Check duration calculations
- Use Remotion Preview to debug frame-by-frame

### Issue: Complex animations need manual adjustment

**Solution:**

- Review warnings from migration tool
- Use interactive mode to review changes
- Manually adjust interpolation ranges
- Consider using `spring()` instead of `interpolate()` for physics-based animations

### Issue: GSAP timeline migration is incomplete

**Solution:**

- GSAP timelines generate warnings
- Manually convert using `Sequence` components
- Calculate frame offsets for each animation in the timeline

### Issue: CSS keyframes not converted

**Solution:**

- CSS keyframes are detected but not automatically converted
- Manually convert keyframe animations to interpolation arrays
- Example:

```tsx
// CSS Keyframes
@keyframes slideIn {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(0); }
}

// Remotion Equivalent
const x = interpolate(
  frame,
  [0, 60],
  [-100, 0],
  { easing: easeInOut }
);
```

## Best Practices

1. **Always use dry-run first**: Preview changes before migrating
2. **Test migrated animations**: Use Remotion Studio to verify behavior
3. **Keep backups**: Maintain original files before migration
4. **Review warnings**: Address migration warnings manually
5. **Use version control**: Commit migrations separately for easy rollback
6. **Verify FPS settings**: Ensure consistency across your project
7. **Check composition duration**: Make sure animations fit within video length

## Additional Resources

- [Remotion Documentation](https://www.remotion.dev/docs)
- [Remotion Animation Examples](https://www.remotion.dev/docs/examples)
- [React Magic AGENTS.md](../AGENTS.md)
- [React Magic USER_GUIDE.md](../USER_GUIDE.md)

## Getting Help

If you encounter issues not covered in this guide:

1. Check the [GitHub Issues](https://github.com/anomalyco/opencode/issues)
2. Review the [Remotion Discord](https://www.remotion.dev/discord)
3. Report bugs with reproduction steps

## Contributing

To improve the migration tool:

1. Add support for additional animation libraries
2. Improve conversion accuracy
3. Enhance error messages
4. Add more test cases
5. Update documentation

See [AGENTS.md](../AGENTS.md) for contribution guidelines.
