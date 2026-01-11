# Model Previewer for React Magic

The Model Previewer is a standalone CLI tool that allows users to preview 3D assets before importing them into Remotion compositions. This tool helps validate models, check their properties, and generate previews to ensure they're suitable for use in animations.

## Features

- **Model Validation**: Check if 3D models are valid and can be loaded
- **Property Analysis**: Extract detailed information about model properties (vertices, faces, materials, etc.)
- **Preview Generation**: Create visual previews of 3D models
- **Batch Processing**: Process multiple models in a directory
- **Format Support**: Support for common 3D model formats (GLTF, GLB, OBJ, FBX, etc.)
- **Integration Utilities**: Helper functions to import models into Remotion workflows

## Supported Formats

The Model Previewer supports the following 3D model formats:

- `.gltf` - GL Transmission Format
- `.glb` - GL Binary Format
- `.obj` - Wavefront Object
- `.fbx` - Filmbox
- `.dae` - Collada
- `.3ds` - 3D Studio
- `.ply` - Polygon File Format

## CLI Usage

### Getting Model Information

```bash
npm run model-previewer info /path/to/model.gltf
```

To get information in JSON format:

```bash
npm run model-previewer info /path/to/model.gltf -- --format json
```

### Generating Previews

```bash
npm run model-previewer preview /path/to/model.gltf
```

With custom options:

```bash
npm run model-previewer preview /path/to/model.gltf -- \
  --output ./previews/model_preview.png \
  --width 800 \
  --height 600
```

### Validating Models

```bash
npm run model-previewer validate /path/to/model.gltf
```

### Batch Preview Generation

```bash
npm run model-previewer batch-preview ./models/
```

With custom options:

```bash
npm run model-previewer batch-preview ./models/ -- \
  --output-dir ./model-previews/ \
  --width 400 \
  --height 300
```

## Programmatic Usage

### Basic Model Analysis

```typescript
import { ModelPreviewer } from '../utils/model-previewer';

const previewer = new ModelPreviewer();

try {
  const modelInfo = await previewer.analyzeModel('./path/to/model.gltf');
  console.log('Model name:', modelInfo.name);
  console.log('Vertices:', modelInfo.vertices);
  console.log('Faces:', modelInfo.faces);
  console.log('Valid:', modelInfo.isValid);
} finally {
  previewer.dispose(); // Important: dispose to free resources
}
```

### Importing Models into Remotion

```typescript
import { importModelForRemotion } from '../utils/model-previewer';

const result = await importModelForRemotion({
  modelPath: './path/to/model.gltf',
  scale: 1.5,
  position: { x: 0, y: 0, z: 0 },
  rotation: { x: 0, y: 0, z: 0 },
  generatePreview: true,
  previewPath: './previews/model.png',
});

if (result.success) {
  console.log('Model imported successfully');
  console.log('Model info:', result.modelInfo);
  console.log('Preview generated at:', result.previewPath);
  console.log('Remotion code:', result.remotionCode);
} else {
  console.error('Model import failed:', result.errors);
}
```

### Validating Multiple Models

```typescript
import { validateModels } from '../utils/model-previewer';

const modelPaths = ['./model1.gltf', './model2.glb', './model3.obj'];

const results = await validateModels(modelPaths);
results.forEach((result) => {
  console.log(`${result.path}: ${result.valid ? 'Valid' : 'Invalid'}`);
});
```

## API Reference

### ModelPreviewer Class

#### analyzeModel(modelPath)

Analyzes a 3D model file and extracts metadata.

**Parameters:**

- `modelPath` (string): Path to the 3D model file

**Returns:**

- `Promise<ModelInfo>`: Information about the model

#### generateThumbnail(modelPath, outputPath, options)

Generates a thumbnail preview of the 3D model.

**Parameters:**

- `modelPath` (string): Path to the 3D model file
- `outputPath` (string): Path to save the thumbnail
- `options` (Partial<ModelPreviewOptions>): Thumbnail generation options

**Returns:**

- `Promise<string>`: Path to the generated thumbnail

#### validateModel(modelPath)

Validates a model file without generating a preview.

**Parameters:**

- `modelPath` (string): Path to the 3D model file

**Returns:**

- `Promise<boolean>`: Whether the model is valid

#### getSupportedFormats()

Gets a list of supported model formats.

**Returns:**

- `string[]`: List of supported formats

#### dispose()

Disposes of resources to prevent memory leaks.

### Model Information

The `ModelInfo` interface contains the following properties:

- `name`: Name of the model
- `path`: Full path to the model file
- `format`: File extension (e.g., ".gltf")
- `size`: File size in bytes
- `vertices`: Number of vertices (if available)
- `faces`: Number of faces (if available)
- `textures`: Number of textures (if available)
- `materials`: Number of materials (if available)
- `boundingBox`: Bounding box information (min, max, center, size)
- `isValid`: Whether the model is valid
- `errors`: Array of error messages (if any)

## Integration with Remotion

The Model Previewer provides utilities to seamlessly integrate 3D models into Remotion workflows:

1. **Validation**: Ensure models are valid before importing
2. **Preview Generation**: Create previews to verify models visually
3. **Code Generation**: Generate Remotion-compatible code for models
4. **Property Analysis**: Understand model properties for optimization

## Performance Considerations

- The tool uses efficient loaders to minimize memory usage
- For large models, consider using compressed formats (like GLB with Draco compression)
- Always call `dispose()` on the ModelPreviewer instance to free resources
- For batch operations, process models sequentially to avoid memory issues

## Troubleshooting

### Common Issues

1. **Unsupported Format**: Ensure your model is in a supported format
2. **Invalid Model**: Check that the model file isn't corrupted
3. **Memory Issues**: For large models, ensure sufficient system memory
4. **Missing Textures**: Verify that texture paths are correct relative to the model

### Best Practices

1. Use GLB format for better performance and smaller file sizes
2. Optimize models before importing (reduce polygon count where possible)
3. Use compressed textures (e.g., KTX2 format) for better loading performance
4. Validate models before using them in production animations
