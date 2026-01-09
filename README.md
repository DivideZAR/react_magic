# React Magic

Automated workflow to convert React animations to MP4 videos using Remotion.

## Features

- 🎬 Convert both 2D and 3D React animations to MP4
- 🚀 Frame-accurate animations using Remotion
- 🎨 Built-in animation components and utilities
- 📦 TypeScript support
- ✅ Testing utilities included

## Quick Start

### Installation

```bash
npm install
```

### Development

Start the Remotion Studio to preview animations:

```bash
npm run dev
```

### Render Videos

#### Using the CLI Script

```bash
# List available animations
npm run convert -- --type 2d --list
npm run convert -- --type 3d --list

# Render a 2D animation
npm run convert -- --type 2d --composition HelloWorld2D --output out/hello.mp4

# Render a 3D animation
npm run convert -- --type 3d --composition RotatingCube3D --output out/cube.mp4
```

#### Using Remotion CLI

```bash
# List all compositions
npx remotion compositions

# Render a composition
npx remotion render HelloWorld2D out/video.mp4
```

## Available Animations

### 2D Animations

- `HelloWorld2D` - Spinning "Hello World" text with fade-in
- `SpinningSquare2D` - Rotating square with color transition
- `TextFadeIn2D` - Sequential text fade-in animations

### 3D Animations

- `RotatingCube3D` - Rotating 3D cube with lighting
- `FloatingSphere3D` - Floating sphere with color change
- `TextAnimation3D` - 3D geometry with opacity changes

## Scripts

| Command                 | Description                  |
| ----------------------- | ---------------------------- |
| `npm run dev`           | Start Remotion Studio        |
| `npm run build`         | Build the project            |
| `npm run convert`       | Convert animation to MP4     |
| `npm run typecheck`     | Run TypeScript type checking |
| `npm run format`        | Format code with Prettier    |
| `npm test`              | Run all tests                |
| `npm run test:watch`    | Run tests in watch mode      |
| `npm run test:coverage` | Run tests with coverage      |

## Documentation

For detailed documentation, see [USER_GUIDE.md](./USER_GUIDE.md).

## Project Structure

```
src/
├── animations/
│   ├── 2d/              # 2D animation compositions
│   └── 3d/              # 3D animation compositions (R3F)
├── components/          # Reusable React components
├── hooks/               # Custom hooks
├── utils/               # Utility functions
├── types/               # TypeScript definitions
└── converters/          # 2D and 3D converter logic
```

## Key Principles

- **Always** use `useCurrentFrame()` for animations (never R3F's `useFrame()`)
- **Always** use `ThreeCanvas` from `@remotion/three` for 3D animations
- Use the provided utility components for common animations
- Test animations at specific frames

## License

MIT
