import * as ts from 'typescript';
import { ShaderMigrationAssistant } from '../shaders/shader-migration';
import type { ParsedAnimation, TransformationResult } from '../../migration/types';

export interface ShaderMigrationConfig {
  fps: number;
  target: 'remotion-three' | 'remotion-canvas' | 'custom';
  precision?: 'low' | 'medium' | 'high';
}

export class ShaderASTTransformer {
  private sourceFile: ts.SourceFile;
  private filePath: string;
  private animations: ParsedAnimation[];
  private config: ShaderMigrationConfig;
  private changes: string[] = [];
  private warnings: string[] = [];
  private shaderAssistant: ShaderMigrationAssistant;

  constructor(
    filePath: string,
    sourceCode: string,
    animations: ParsedAnimation[],
    config: ShaderMigrationConfig
  ) {
    this.filePath = filePath;
    this.animations = animations;
    this.config = config;
    this.sourceFile = ts.createSourceFile(filePath, sourceCode, ts.ScriptTarget.Latest, true);
    this.shaderAssistant = new ShaderMigrationAssistant({
      target: config.target,
      precision: config.precision,
    });
  }

  transform(): TransformationResult {
    // Look for shader-related code patterns in the source
    const shaderCodeBlocks = this.extractShaderCodeBlocks();

    if (shaderCodeBlocks.length === 0) {
      // If no shaders found, return original code unchanged
      return {
        originalCode: this.sourceFile.getFullText(),
        transformedCode: this.sourceFile.getFullText(),
        changes: this.changes,
        warnings: this.warnings,
      };
    }

    // Process each shader code block
    let transformedCode = this.sourceFile.getFullText();

    for (const shaderBlock of shaderCodeBlocks) {
      try {
        const migrationResult = this.shaderAssistant.migrate(shaderBlock.code);

        if (migrationResult.success) {
          // Replace the original shader code with the migrated version
          transformedCode = transformedCode.replace(shaderBlock.code, migrationResult.migratedCode);

          if (migrationResult.warnings.length > 0) {
            this.warnings.push(...migrationResult.warnings);
          }

          this.changes.push(`Migrated shader in ${shaderBlock.location}`);
        } else {
          this.warnings.push(
            `Failed to migrate shader in ${shaderBlock.location}: ${migrationResult.warnings.join(', ')}`
          );
        }
      } catch (error) {
        this.warnings.push(`Error migrating shader in ${shaderBlock.location}: ${error}`);
      }
    }

    return {
      originalCode: this.sourceFile.getFullText(),
      transformedCode,
      changes: this.changes,
      warnings: this.warnings,
    };
  }

  /**
   * Extracts shader code blocks from the source file
   * Looks for common shader patterns in Three.js and WebGL code
   */
  private extractShaderCodeBlocks(): Array<{ code: string; location: string }> {
    const shaderBlocks: Array<{ code: string; location: string }> = [];
    const sourceText = this.sourceFile.getFullText();

    // Look for shader code in template literals assigned to shader properties
    const shaderRegex = /(vertexShader|fragmentShader|shader)\s*:\s*`([\s\S]*?)`/g;
    let match;

    while ((match = shaderRegex.exec(sourceText)) !== null) {
      shaderBlocks.push({
        code: match[2], // The shader code inside the template literal
        location: `line ${this.getLineNumberOfOffset(match.index)}`,
      });
    }

    // Look for shader code in string literals
    const stringShaderRegex = /(vertexShader|fragmentShader|shader)\s*:\s*(['"`])([^\2]*?)\2/g;
    while ((match = stringShaderRegex.exec(sourceText)) !== null) {
      // Only include if it looks like shader code (contains common GLSL keywords)
      if (this.looksLikeShaderCode(match[3])) {
        shaderBlocks.push({
          code: match[3],
          location: `line ${this.getLineNumberOfOffset(match.index)}`,
        });
      }
    }

    // Look for shader assignments in object properties
    const assignmentRegex = /(vertexShader|fragmentShader|shader)\s*=\s*`([\s\S]*?)`/g;
    while ((match = assignmentRegex.exec(sourceText)) !== null) {
      shaderBlocks.push({
        code: match[2],
        location: `line ${this.getLineNumberOfOffset(match.index)}`,
      });
    }

    // Look for shader code in useState/useRef initializations that contain shader-like code
    const hookInitRegex = /(useState|useRef)\(\s*`([\s\S]*?)`\s*\)/g;
    while ((match = hookInitRegex.exec(sourceText)) !== null) {
      if (this.looksLikeShaderCode(match[2])) {
        shaderBlocks.push({
          code: match[2],
          location: `line ${this.getLineNumberOfOffset(match.index)}`,
        });
      }
    }

    return shaderBlocks;
  }

  /**
   * Determines if a code block looks like shader code based on common GLSL patterns
   */
  private looksLikeShaderCode(code: string): boolean {
    const glslKeywords = [
      'uniform',
      'attribute',
      'varying',
      'gl_Position',
      'gl_FragColor',
      'texture2D',
      'texture',
      'main',
      'void',
      'vec2',
      'vec3',
      'vec4',
      'mat2',
      'mat3',
      'mat4',
      'float',
      'int',
      'bool',
      'sampler2D',
      '#extension',
      '#define',
      '#ifdef',
      '#ifndef',
      '#endif',
      '#if',
      '#else',
    ];

    // Count how many GLSL keywords appear in the code
    const foundKeywords = glslKeywords.filter((keyword) => code.includes(keyword));

    // If at least 3 GLSL keywords are found, consider it a shader
    return foundKeywords.length >= 3;
  }

  /**
   * Gets the line number for a character offset in the source file
   */
  private getLineNumberOfOffset(offset: number): number {
    const sourceText = this.sourceFile.getFullText();
    return sourceText.substring(0, offset).split('\n').length;
  }

  /**
   * Static method to transform a shader-containing file
   */
  static async transformFile(
    filePath: string,
    animations: ParsedAnimation[],
    config: ShaderMigrationConfig
  ): Promise<TransformationResult> {
    const sourceCode = await import('fs').then((fs) => fs.promises.readFile(filePath, 'utf-8'));
    const transformer = new ShaderASTTransformer(filePath, sourceCode, animations, config);
    return transformer.transform();
  }
}
