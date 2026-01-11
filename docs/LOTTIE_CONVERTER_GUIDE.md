# Lottie to Remotion Converter

The Lottie to Remotion Converter provides direct conversion of Lottie JSON files to Remotion-compatible code. This tool allows creators to easily import Lottie animations into their Remotion projects with minimal manual work.

## Features

- **Direct JSON Conversion**: Converts Lottie JSON files directly to Remotion code
- **Layer Support**: Handles multiple layers including shapes, images, solids, and null objects
- **Animation Preservation**: Maintains keyframe animations for position, scale, rotation, and opacity
- **CLI Tool**: Command-line interface for batch processing
- **Optimization Options**: Advanced options to optimize converted animations
- **Validation**: Built-in validation for Lottie JSON files
- **Customizable Output**: Options to set FPS, dimensions, and other parameters

## Installation

The Lottie to Remotion Converter is included in the React Magic package. No additional dependencies are required.

## CLI Usage

### Converting a Single File

```bash
npm run lottie-converter convert /path/to/animation.json
```

With custom options:

```bash
npm run lottie-converter convert /path/to/animation.json -- \
  --output ./remotion/animation.tsx \
  --fps 60 \
  --width 1280 \
  --height 720
```

### Getting File Information

```bash
npm run lottie-converter info /path/to/animation.json
```

To get information in JSON format:

```bash
npm run lottie-converter info /path/to/animation.json -- --format json
```

### Batch Conversion

```bash
npm run lottie-converter batch-convert ./lottie-animations/
```

With custom options:

```bash
npm run lottie-converter batch-convert ./lottie-animations/ -- \
  --output-dir ./remotion-animations/ \
  --fps 30 \
  --width 1920 \
  --height 1080
```

## Programmatic Usage

### Basic Conversion

```typescript
import { LottieToRemotionConverter } from '../utils/lottie-converter';

// Load your Lottie JSON
const lottieJson = await fetch('/path/to/animation.json').then((r) => r.json());

// Convert to Remotion
const converted = LottieToRemotionConverter.convert(lottieJson, {
  fps: 30,
  width: 1920,
  height: 1080,
});

// Generate Remotion code
const remotionCode = LottieToRemotionConverter.generateRemotionCode(converted);
console.log(remotionCode);
```

### Advanced Conversion

```typescript
import { AdvancedLottieConverter } from '../utils/lottie-converter';

const result = await AdvancedLottieConverter.convert(lottieJson, {
  fps: 60,
  width: 1280,
  height: 720,
  optimizeAnimations: true,
  preserveOriginalTiming: true,
  generateComments: true,
});

if (result.success) {
  console.log('Conversion successful!');
  console.log('Remotion code:', result.remotionCode);
} else {
  console.error('Conversion failed:', result.errors);
}
```

### Validation

```typescript
import { AdvancedLottieConverter } from '../utils/lottie-converter';

const validation = AdvancedLottieConverter.validateLottieJson(lottieJson);
if (!validation.valid) {
  console.error('Invalid Lottie JSON:', validation.errors);
} else {
  console.log('Lottie JSON is valid');
}
```

## Supported Lottie Features

### Layer Types

- Shape layers (type 0)
- Image layers (type 1)
- Solid layers (type 3)
- Null layers (type 4)
- Text layers (type 5)

### Transform Properties

- Position (x, y coordinates)
- Scale (x, y scaling)
- Rotation (in degrees)
- Opacity (0-100%)
- Skew and skew axis (basic support)

### Animation Features

- Keyframe animations
- Bezier interpolation (simplified)
- Hold keyframes
- Start time offsets

## Generated Code Structure

The converter generates React components with:

1. **Frame-based interpolation**: Uses Remotion's `interpolate` function
2. **Layer management**: Each Lottie layer becomes a separate element
3. **Property mapping**: Lottie properties mapped to CSS properties
4. **Optimized rendering**: Efficient interpolation functions

## API Reference

### LottieToRemotionConverter

#### convert(lottieJson, options)

Converts a Lottie JSON animation to Remotion-compatible data.

**Parameters:**

- `lottieJson`: Parsed Lottie JSON object
- `options`: Conversion options (fps, width, height, etc.)

**Returns:**

- `RemotionAnimation[]`: Array of converted animations

#### generateRemotionCode(animations)

Generates Remotion code from converted animation data.

**Parameters:**

- `animations`: Array of converted animations

**Returns:**

- `string`: Remotion component code

### AdvancedLottieConverter

#### convert(lottieJson, options)

Advanced conversion with optimization options.

**Parameters:**

- `lottieJson`: Parsed Lottie JSON object
- `options`: Advanced conversion options

**Returns:**

- `Promise<LottieConversionResult>`: Conversion result with code and metadata

#### validateLottieJson(json)

Validates a Lottie JSON object.

**Parameters:**

- `json`: Lottie JSON object to validate

**Returns:**

- `{ valid: boolean; errors: string[] }`: Validation result

## Conversion Process

1. **Parse Lottie JSON**: Extract layers, keyframes, and properties
2. **Map Properties**: Convert Lottie properties to CSS/Remotion equivalents
3. **Generate Keyframes**: Create frame-based animation data
4. **Optimize**: Reduce keyframe density if requested
5. **Generate Code**: Create Remotion component with interpolation functions

## Limitations

- Complex shape animations may not convert perfectly
- Some Lottie-specific features may not be supported
- Text layer styling may require manual adjustment
- Image assets need to be separately imported into Remotion
- Advanced effects (like masks, mattes) are not supported

## Best Practices

1. **Simplify Animations**: Complex Lottie animations may result in large Remotion code
2. **Validate First**: Always validate Lottie JSON before conversion
3. **Check Output**: Review generated code for accuracy
4. **Optimize**: Use optimization options for better performance
5. **Test Performance**: Complex conversions may impact rendering performance

## Troubleshooting

### Common Issues

1. **Invalid JSON**: Ensure the Lottie file is valid JSON
2. **Unsupported Features**: Some Lottie features may not be supported
3. **Large File Size**: Complex animations generate large code files
4. **Performance**: Complex conversions may impact playback performance

### Solutions

1. Simplify the Lottie animation in the original design tool
2. Use the optimization options to reduce keyframe density
3. Manually adjust the generated code for unsupported features
4. Break complex animations into smaller components
