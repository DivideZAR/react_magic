import * as ts from 'typescript';
import { analyzeShader, ShaderAnalysisResult } from '../utils/shaders/shader-migration';
import type { ParsedAnimation, FileAnalysisResult } from './types';

export interface ShaderDetectionResult {
  hasShaders: boolean;
  shaderLocations: Array<{
    code: string;
    location: {
      file: string;
      line: number;
      column: number;
    };
    analysis: ShaderAnalysisResult;
  }>;
  requiresShaderMigration: boolean;
}

/**
 * Analyzes a source file for shader code and potential migration needs
 */
export const analyzeShadersInFile = (
  filePath: string,
  sourceCode: string
): ShaderDetectionResult => {
  const sourceFile = ts.createSourceFile(filePath, sourceCode, ts.ScriptTarget.Latest, true);
  const shaderLocations: Array<{
    code: string;
    location: {
      file: string;
      line: number;
      column: number;
    };
    analysis: ShaderAnalysisResult;
  }> = [];

  const shaderBlocks = extractShaderCodeBlocks(sourceFile, sourceCode);

  for (const block of shaderBlocks) {
    const analysis = analyzeShader(block.code);
    shaderLocations.push({
      code: block.code,
      location: {
        file: filePath,
        line: block.line,
        column: block.column,
      },
      analysis,
    });
  }

  const hasShaders = shaderLocations.length > 0;
  const requiresShaderMigration =
    hasShaders &&
    (shaderLocations.some((location) => location.analysis.compatibilityIssues.length > 0) ||
      shaderLocations.some((location) => location.analysis.uniforms.length > 0)); // If there are uniforms, migration is likely needed

  return {
    hasShaders,
    shaderLocations,
    requiresShaderMigration,
  };
};

/**
 * Extracts shader code blocks from a TypeScript source file
 */
const extractShaderCodeBlocks = (
  sourceFile: ts.SourceFile,
  sourceCode: string
): Array<{
  code: string;
  line: number;
  column: number;
}> => {
  const shaderBlocks: Array<{ code: string; line: number; column: number }> = [];

  const visit = (node: ts.Node): void => {
    // Look for object literals with shader properties
    if (ts.isObjectLiteralExpression(node)) {
      node.properties.forEach((prop) => {
        if (ts.isPropertyAssignment(prop)) {
          const propName = prop.name.getText(sourceFile);

          // Check if this is a shader property
          if (['vertexShader', 'fragmentShader', 'shader'].includes(propName)) {
            if (ts.isStringLiteral(prop.initializer) || ts.isTemplateExpression(prop.initializer)) {
              let shaderCode = '';

              if (ts.isStringLiteral(prop.initializer)) {
                shaderCode = prop.initializer.text;
              } else if (ts.isTemplateExpression(prop.initializer)) {
                // For template expressions, reconstruct the string
                shaderCode = prop.initializer.getText(sourceFile);
                // Remove template expression markers
                shaderCode = shaderCode.replace(/^`|`$/g, '');
              }

              // Verify this looks like shader code
              if (looksLikeShaderCode(shaderCode)) {
                const startPos = sourceFile.getLineAndCharacterOfPosition(prop.getStart());
                shaderBlocks.push({
                  code: shaderCode,
                  line: startPos.line + 1, // Convert to 1-based line numbers
                  column: startPos.character + 1, // Convert to 1-based column numbers
                });
              }
            }
          }
        }
      });
    }

    // Look for variable assignments that might contain shaders
    if (ts.isVariableDeclaration(node)) {
      if (
        node.initializer &&
        (ts.isStringLiteral(node.initializer) || ts.isTemplateExpression(node.initializer))
      ) {
        let shaderCode = '';

        if (ts.isStringLiteral(node.initializer)) {
          shaderCode = node.initializer.text;
        } else if (ts.isTemplateExpression(node.initializer)) {
          shaderCode = node.initializer.getText(sourceFile);
          shaderCode = shaderCode.replace(/^`|`$/g, '');
        }

        // Check if the variable name suggests it's a shader
        const varName = node.name.getText(sourceFile);
        if (varName.toLowerCase().includes('shader') && looksLikeShaderCode(shaderCode)) {
          const startPos = sourceFile.getLineAndCharacterOfPosition(node.getStart());
          shaderBlocks.push({
            code: shaderCode,
            line: startPos.line + 1,
            column: startPos.character + 1,
          });
        }
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  return shaderBlocks;
};

/**
 * Determines if a code block looks like shader code based on common GLSL patterns
 */
const looksLikeShaderCode = (code: string): boolean => {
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
};

/**
 * Extends the file analysis to include shader detection
 */
export const analyzeFileWithShaders = async (filePath: string): Promise<FileAnalysisResult> => {
  const fs = await import('fs');
  const sourceCode = fs.readFileSync(filePath, 'utf-8');

  // Get the base analysis from the existing analyzer
  const { analyzeFile } = await import('./analyzer');
  const baseAnalysis = analyzeFile(filePath);

  // Add shader-specific analysis
  const shaderAnalysis = analyzeShadersInFile(filePath, sourceCode);

  // Combine the analyses
  return {
    ...baseAnalysis,
    warnings: [
      ...baseAnalysis.warnings,
      ...(shaderAnalysis.requiresShaderMigration
        ? [
            `File contains shaders that may need migration: ${shaderAnalysis.shaderLocations.length} detected`,
          ]
        : []),
    ],
  };
};
