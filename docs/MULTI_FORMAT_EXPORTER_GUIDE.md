# Multi-Format Export for React Magic

The Multi-Format Export feature provides support for exporting 3D scene state to various formats (GLTF, GLB, OBJ) at specific frames. This allows creators to capture snapshots of their 3D animations and export them for use in other applications or for archival purposes.

## Features

- **Multi-Format Support**: Export to GLTF, GLB, and OBJ formats
- **Frame-Specific Export**: Capture 3D scene state at specific frames
- **Batch Export**: Export multiple frames in a sequence
- **Animation Support**: Include animation data in exports (GLTF/GLB)
- **Visibility Control**: Export only visible objects if desired
- **CLI Tool**: Command-line interface for batch processing
- **Programmatic API**: JavaScript/TypeScript API for integration

## Installation

The Multi-Format Exporter requires Three.js and its exporters:

```bash
npm install three
```

## CLI Usage

### Exporting a Single Frame

```bash
npm run exporter export-frame /path/to/scene.json -- --frame 30 --format glb
```

With custom options:
```bash
npm run exporter export-frame /path/to/scene.json -- \
  --frame 60 \
  --format gltf \
  --output ./exports/frame60.gltf \
  --animations \
  --visible-only
```

### Batch Export

```bash
npm run exporter batch-export /path/to/scene.json
```

With custom options:
```bash
npm run exporter batch-export /path/to/scene.json -- \
  --start-frame 0 \
  --end-frame 120 \
  --interval 10 \
  --format obj \
  --output-dir ./exports/frames
```

### Format Conversion

```bash
npm run exporter convert /path/to/model.glb -- --format obj
```

### Getting File Information

```bash
npm run exporter info /path/to/model.gltf
```

## Programmatic Usage

### Basic Export

```typescript
import { MultiFormatExporter } from '../utils/exporter';

// In a real implementation, you would have access to the Three.js scene
const scene = new THREE.Scene(); // Your scene
const camera = new THREE.PerspectiveCamera(); // Your camera

const result = await MultiFormatExporter.captureFrameFromScene(
  scene,
  camera,
  30, // frame number
  {
    format: 'glb',
    includeAnimations: true,
    onlyVisible: false
  }
);

if (result.success) {
  // Handle the exported data
  console.log('Export successful!', result.data);
} else {
  console.error('Export failed:', result.errors);
}
```

### Batch Export

```typescript
import { MultiFormatExporter } from '../utils/exporter';

// Provider function that returns scene and camera for a given frame
const sceneProvider = async (frame: number) => {
  // In a real implementation, this would return the scene state for the specific frame
  const scene = new THREE.Scene(); // Scene at frame
  const camera = new THREE.PerspectiveCamera(); // Camera at frame
  
  return { scene, camera };
};

const results = await MultiFormatExporter.batchExport(
  sceneProvider,
  0,   // start frame
  60,  // end frame
  {
    format: 'obj',
    onlyVisible: true
  }
);

console.log(`Exported ${results.length} frames`);
```

### Using the Export Queue

```typescript
import { useExportQueue } from '../utils/exporter';

const ExportComponent = () => {
  const { queue, addToQueue } = useExportQueue();
  
  const handleExport = () => {
    addToQueue(30, { format: 'glb', includeAnimations: true });
  };
  
  return (
    <div>
      <button onClick={handleExport}>Export Frame 30</button>
      <div>Queue: {queue.length} items</div>
    </div>
  );
};
```

## Configuration Options

### ExportOptions Interface
- `format` (ExportFormat): Output format ('gltf', 'glb', 'obj')
- `frame` (number): Specific frame to export (if applicable)
- `includeAnimations` (boolean): Include animation data (GLTF/GLB only)
- `binary` (boolean): Export as binary format (GLTF/GLB only)
- `onlyVisible` (boolean): Only export visible objects
- `truncateDrawRange` (boolean): Truncate draw range (GLTF/GLB only)
- `embedImages` (boolean): Embed images as base64 (GLTF/GLB only)
- `forceIndices` (boolean): Force indices (GLTF/GLB only)
- `forcePowerOfTwoTextures` (boolean): Force power-of-two textures (GLTF/GLB only)

## Supported Formats

### GLTF/GLB
- Full scene export with materials, textures, and animations
- Binary (GLB) or text (GLTF) formats
- Embedded or external resource management
- Animation support

### OBJ
- Geometry export with basic material support
- Suitable for static scene captures
- Compatible with most 3D software

## Integration with Remotion

The Multi-Format Exporter is designed to work with Three.js scenes within Remotion:

```tsx
import { Canvas } from '@react-three/fiber';
import { useFrameExport } from '../utils/exporter';

const AnimatedScene = () => {
  // Trigger export at specific frame
  useFrameExport({
    format: 'glb',
    triggerFrame: 60,
    onExportComplete: (result) => {
      console.log('Frame exported:', result);
    }
  });
  
  return (
    <Canvas>
      {/* Your 3D content */}
      <mesh>
        <boxGeometry />
        <meshStandardMaterial color="hotpink" />
      </mesh>
    </Canvas>
  );
};
```

## Performance Considerations

- Exporting complex scenes can be memory-intensive
- GLTF/GLB exports with animations can result in large files
- OBJ exports are typically smaller but lose animation data
- Batch exports should be processed sequentially to avoid memory issues
- Consider exporting at lower resolutions for large scenes

## Best Practices

1. **Plan Exports**: Decide which frames to export in advance
2. **Optimize Scenes**: Hide unnecessary objects before export
3. **Choose Format Wisely**: Use GLB for animations, OBJ for static geometry
4. **Monitor File Sizes**: Large exports may need optimization
5. **Test Compatibility**: Verify exported files work in target applications

## Troubleshooting

### Common Issues

1. **Missing Dependencies**: Ensure Three.js and exporters are installed
2. **Large File Sizes**: Consider using OBJ for static geometry or GLB for animations
3. **Animation Loss**: Use GLTF/GLB format to preserve animations
4. **Memory Issues**: Process exports sequentially for complex scenes

### Performance Tips

1. **Reduce Complexity**: Hide or simplify complex geometry before export
2. **Use Binary Formats**: GLB is more efficient than GLTF for large scenes
3. **Batch Strategically**: Export fewer frames at higher intervals if possible
4. **Monitor Resources**: Watch memory usage during batch operations