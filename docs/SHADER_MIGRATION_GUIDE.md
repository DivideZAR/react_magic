# Shader Migration Assistant

The Shader Migration Assistant is a specialized subagent for the React Magic project that handles the translation of GLSL/Three.js shaders to Remotion-compatible implementations.

## Overview

The Shader Migration Assistant addresses a critical gap in the animation migration pipeline by providing tools to convert custom GLSL shaders used in Three.js scenes to formats compatible with Remotion's rendering system.

## Features

- **Shader Analysis**: Identifies GLSL code in source files and analyzes its components
- **Compatibility Checking**: Detects potential compatibility issues between WebGL 1.0/2.0 and Remotion
- **Code Migration**: Transforms GLSL code to Remotion-compatible formats
- **Integration**: Seamlessly integrates with the existing migration pipeline
- **Reporting**: Provides detailed analysis of shader components and suggested fixes

## Usage

### Programmatic Usage

```typescript
import { ShaderMigrator, migrateShaders } from '../src/migration/shader-migrator';

// Create a new shader migrator instance
const shaderMigrator = new ShaderMigrator({
  target: 'remotion-three',  // Target platform
  precision: 'medium',       // Precision for floating-point operations
});

// Migrate a single file
const result = await shaderMigrator.migrateFile(
  './src/components/MyShaderComponent.tsx',
  './src/migrated/MyShaderComponent.tsx'
);

// Or use the convenience function
const result = await migrateShaders(
  './src/shaders/',           // Input directory
  './src/migrated-shaders/',  // Output directory
  { target: 'remotion-three' }
);
```

### CLI Usage

The shader migration functionality is integrated into the main migration CLI:

```bash
# Migrate files with shader detection
npx migrate-animation --input ./src/ --output ./migrated/ --type glsl-shaders

# Analyze shaders in a file
npx migrate-animation --analyze-shaders ./src/components/MyShaderComponent.tsx
```

## Architecture

### Core Components

1. **Shader Migration Assistant** (`src/utils/shaders/shader-migration.ts`)
   - Main class for shader analysis and migration
   - Provides methods for analyzing and transforming GLSL code

2. **Shader AST Transformer** (`src/migration/shader-transformer.ts`)
   - Extends the existing AST transformation system
   - Handles extraction and replacement of shader code in source files

3. **Shader Analyzer** (`src/migration/shader-analyzer.ts`)
   - Detects shader code in source files
   - Integrates with the existing analysis pipeline

4. **Shader Migrator** (`src/migration/shader-migrator.ts`)
   - Top-level API for shader migration
   - Orchestrates the migration process

### Integration Points

The shader migration system integrates with the existing migration pipeline:

- **Analyzer**: Extended to detect shader code alongside other animation types
- **Transformer**: Extended to handle shader code transformations
- **CLI**: Extended with shader-specific options and commands

## Supported Targets

The system supports migration to multiple targets:

- **remotion-three**: For Three.js scenes in Remotion
- **remotion-canvas**: For 2D canvas implementations (experimental)
- **custom**: For custom implementations requiring manual work

## Shader Detection

The system identifies shader code through:

- Object properties named `vertexShader`, `fragmentShader`, or `shader`
- Template literals containing GLSL keywords
- Variable assignments with shader-like content
- Three.js shader material definitions

## Compatibility Analysis

The system checks for common compatibility issues:

- WebGL 1.0 vs 2.0 differences (e.g., `texture2D` vs `texture`)
- Missing precision qualifiers
- Unsupported GLSL functions
- Deprecated features

## Migration Process

1. **Analysis**: Scans source files for shader code
2. **Validation**: Checks for compatibility issues
3. **Transformation**: Converts GLSL code to target format
4. **Integration**: Incorporates migrated shaders into Remotion components
5. **Reporting**: Provides detailed analysis and warnings

## Best Practices

- Always review migrated shader code for visual fidelity
- Test performance of migrated shaders in Remotion
- Verify that uniforms and attributes are properly mapped
- Consider fallback implementations for complex effects

## Limitations

- Complex procedural effects may not translate perfectly
- Some WebGL 2.0 features may not be supported in all contexts
- Performance characteristics may differ after migration
- Custom shader effects may require manual adjustments

## Future Improvements

- Enhanced support for WebGL 2.0 features
- Better automatic optimization of migrated shaders
- Visual diff tools for comparing original and migrated shaders
- Support for shader libraries and common patterns