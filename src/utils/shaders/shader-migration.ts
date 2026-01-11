/**
 * Shader Migration Assistant for React Magic
 *
 * This module provides tools for translating GLSL/Three.js shaders
 * to Remotion-compatible shader implementations.
 */

export interface ShaderMigrationOptions {
  input: string; // Input shader code (GLSL)
  output: string; // Output format (WGSL, GLSL for Remotion, etc.)
  target: 'remotion-three' | 'remotion-canvas' | 'custom';
  precision?: 'low' | 'medium' | 'high';
}

export interface ShaderAnalysisResult {
  uniforms: string[];
  attributes: string[];
  varying: string[];
  functions: string[];
  constants: string[];
  compatibilityIssues: string[];
  suggestedFixes: string[];
}

export interface MigrationResult {
  success: boolean;
  migratedCode: string;
  warnings: string[];
  analysis: ShaderAnalysisResult;
}

/**
 * Analyzes a GLSL shader to identify components and potential migration issues
 * @param shaderCode The GLSL shader code to analyze
 * @returns Analysis result with components and compatibility issues
 */
export const analyzeShader = (shaderCode: string): ShaderAnalysisResult => {
  const result: ShaderAnalysisResult = {
    uniforms: [],
    attributes: [],
    varying: [],
    functions: [],
    constants: [],
    compatibilityIssues: [],
    suggestedFixes: [],
  };

  // Extract uniforms
  const uniformRegex = /uniform\s+(\w+)\s+(\w+)(?:\s*\[\s*\d+\s*\])?;/g;
  let match;
  while ((match = uniformRegex.exec(shaderCode)) !== null) {
    result.uniforms.push(match[2]);
  }

  // Extract attributes
  const attributeRegex = /attribute\s+(\w+)\s+(\w+);/g;
  while ((match = attributeRegex.exec(shaderCode)) !== null) {
    result.attributes.push(match[2]);
  }

  // Extract varying
  const varyingRegex = /varying\s+(\w+)\s+(\w+);/g;
  while ((match = varyingRegex.exec(shaderCode)) !== null) {
    result.varying.push(match[2]);
  }

  // Extract functions
  const functionRegex = /(\w+)\s+(\w+)\s*\([^)]*\)\s*\{/g;
  while ((match = functionRegex.exec(shaderCode)) !== null) {
    if (
      !['void', 'float', 'vec2', 'vec3', 'vec4', 'int', 'bool', 'mat2', 'mat3', 'mat4'].includes(
        match[1]
      )
    ) {
      result.functions.push(match[2]);
    }
  }

  // Extract constants
  const constRegex = /const\s+(\w+)\s+(\w+)\s*=\s*([^;]+);/g;
  while ((match = constRegex.exec(shaderCode)) !== null) {
    result.constants.push(match[2]);
  }

  // Check for compatibility issues
  // Check for WebGL 1.0 vs 2.0 specific features
  if (shaderCode.includes('texture2D')) {
    result.compatibilityIssues.push(
      'texture2D is WebGL 1.0 - consider using texture for WebGL 2.0'
    );
    result.suggestedFixes.push('Replace texture2D with texture for WebGL 2.0 compatibility');
  }

  if (shaderCode.includes('gl_FragColor')) {
    result.compatibilityIssues.push(
      'gl_FragColor is WebGL 1.0 - consider using out variables for WebGL 2.0'
    );
    result.suggestedFixes.push('Replace gl_FragColor with output variables for WebGL 2.0');
  }

  // Check for precision qualifiers
  if (!shaderCode.includes('precision')) {
    result.compatibilityIssues.push(
      'No precision qualifiers specified - may cause issues on mobile'
    );
    result.suggestedFixes.push('Add precision qualifiers (e.g., precision mediump float;)');
  }

  // Check for unsupported functions
  const unsupportedFunctions = [
    'textureCube',
    'shadow2D',
    'shadow2DProj',
    'texelFetch',
    'textureSize',
  ];

  for (const func of unsupportedFunctions) {
    if (shaderCode.includes(func)) {
      result.compatibilityIssues.push(`${func} may not be supported in all contexts`);
      result.suggestedFixes.push(`Verify ${func} support in target environment`);
    }
  }

  return result;
};

/**
 * Migrates a GLSL shader to a Remotion-compatible format
 * @param options Migration options
 * @returns Migration result with transformed code
 */
export const migrateShader = (options: ShaderMigrationOptions): MigrationResult => {
  const { input, target, precision = 'medium' } = options;

  try {
    // Analyze the shader first
    const analysis = analyzeShader(input);

    let migratedCode = input;
    const warnings: string[] = [...analysis.compatibilityIssues];

    // Apply transformations based on target
    switch (target) {
      case 'remotion-three':
        // For Remotion with Three.js, we need to adapt to Three.js shader material format
        migratedCode = adaptToThreeJSShader(migratedCode, precision);
        break;

      case 'remotion-canvas':
        // For Remotion canvas, we may need to convert to 2D canvas operations
        migratedCode = convertToCanvasOperations(migratedCode);
        warnings.push('Canvas conversion is experimental and may not preserve all effects');
        break;

      case 'custom':
        // For custom implementations, just provide analysis
        warnings.push('Custom target requires manual implementation');
        break;
    }

    // Add any necessary headers or uniforms for Remotion
    migratedCode = addRemotionHeaders(migratedCode, target);

    return {
      success: true,
      migratedCode,
      warnings,
      analysis,
    };
  } catch (error) {
    return {
      success: false,
      migratedCode: '',
      warnings: [`Migration failed: ${error}`],
      analysis: {
        uniforms: [],
        attributes: [],
        varying: [],
        functions: [],
        constants: [],
        compatibilityIssues: [`Error during migration: ${error}`],
        suggestedFixes: [],
      },
    };
  }
};

/**
 * Adapts GLSL code to Three.js shader material format for Remotion
 */
const adaptToThreeJSShader = (shaderCode: string, precision: string): string => {
  // Add precision qualifier if not present
  if (!shaderCode.includes('precision')) {
    shaderCode = `precision ${precision}p float;\n${shaderCode}`;
  }

  // For Three.js, we need to ensure proper shader structure
  // This is a simplified transformation - in practice, this would be more complex
  let result = shaderCode;

  // Replace common WebGL 1.0 constructs with WebGL 2.0 equivalents if needed
  result = result.replace(/\btexture2D\b/g, 'texture');

  // Add standard Three.js uniforms if not present
  if (!result.includes('time') && result.includes('time')) {
    result = `uniform float time;\n${result}`;
  }

  if (!result.includes('resolution') && result.includes('resolution')) {
    result = `uniform vec2 resolution;\n${result}`;
  }

  return result;
};

/**
 * Attempts to convert shader operations to 2D canvas operations
 * Note: This is a very limited conversion as not all shader effects can be replicated in 2D canvas
 */
const convertToCanvasOperations = (shaderCode: string): string => {
  // This is a placeholder implementation
  // In reality, converting shaders to 2D canvas operations is extremely complex
  // and often impossible for complex effects
  return `// Converted from shader - note that complex effects may not be fully replicable in 2D canvas
// Original shader code:
/*
${shaderCode}
*/
// 2D Canvas implementation would go here
// This is a simplified placeholder`;
};

/**
 * Adds necessary headers for Remotion compatibility
 */
const addRemotionHeaders = (shaderCode: string, target: string): string => {
  if (target === 'remotion-three') {
    // Add standard uniforms that Remotion/Three.js might expect
    if (!shaderCode.includes('time')) {
      shaderCode = `uniform float time;\n${shaderCode}`;
    }

    if (!shaderCode.includes('frame')) {
      shaderCode = `uniform float frame;\n${shaderCode}`;
    }
  }

  return shaderCode;
};

/**
 * Creates a shader migration assistant that can be used in the migration pipeline
 */
export class ShaderMigrationAssistant {
  private options: ShaderMigrationOptions;

  constructor(options: Partial<ShaderMigrationOptions> = {}) {
    this.options = {
      output: 'remotion-three',
      target: 'remotion-three',
      precision: 'medium',
      ...options,
    } as ShaderMigrationOptions;
  }

  /**
   * Migrates a shader file
   */
  async migrate(shaderCode: string): Promise<MigrationResult> {
    return migrateShader({
      ...this.options,
      input: shaderCode,
    });
  }

  /**
   * Analyzes a shader file without migrating
   */
  async analyze(shaderCode: string): Promise<ShaderAnalysisResult> {
    return analyzeShader(shaderCode);
  }

  /**
   * Sets new options for the migration assistant
   */
  setOptions(options: Partial<ShaderMigrationOptions>): void {
    this.options = { ...this.options, ...options };
  }
}
