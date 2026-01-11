import {
  ShaderMigrationAssistant,
  migrateShader,
  ShaderMigrationOptions,
} from '../utils/shaders/shader-migration';
import { ShaderASTTransformer } from './shader-transformer';
import { analyzeFileWithShaders } from './shader-analyzer';
import type { MigrationOptions, MigrationResult } from './types';

/**
 * Main shader migration module for React Magic
 *
 * This module provides the top-level API for migrating GLSL/Three.js shaders
 * to Remotion-compatible implementations.
 */

export class ShaderMigrator {
  private assistant: ShaderMigrationAssistant;

  constructor(options?: Partial<ShaderMigrationOptions>) {
    this.assistant = new ShaderMigrationAssistant(options);
  }

  /**
   * Migrates shaders in a single file
   */
  async migrateFile(
    inputPath: string,
    outputPath: string,
    options?: Partial<ShaderMigrationOptions>
  ): Promise<MigrationResult> {
    try {
      const fs = await import('fs');
      const path = await import('path');

      // Read the input file
      const sourceCode = await fs.promises.readFile(inputPath, 'utf-8');

      // Analyze the file for shaders
      const analysis = await analyzeFileWithShaders(inputPath);

      // If no shaders detected, return early
      if (!analysis.hasAnimations && !analysis.requiresRemotion) {
        return {
          success: true,
          filesProcessed: 1,
          filesMigrated: 0,
          errors: [],
          warnings: ['No shaders detected in file'],
          report: [analysis],
        };
      }

      // Perform shader migration
      const shaderConfig = {
        input: sourceCode,
        output: outputPath,
        target: options?.target || 'remotion-three',
        precision: options?.precision || 'medium',
      };

      const migrationResult = migrateShader(shaderConfig);

      if (migrationResult.success) {
        // Create output directory if it doesn't exist
        const outputDir = path.dirname(outputPath);
        if (!fs.existsSync(outputDir)) {
          await fs.promises.mkdir(outputDir, { recursive: true });
        }

        // Write the migrated code
        await fs.promises.writeFile(outputPath, migrationResult.migratedCode, 'utf-8');

        return {
          success: true,
          filesProcessed: 1,
          filesMigrated: 1,
          errors: [],
          warnings: migrationResult.warnings,
          report: [
            {
              ...analysis,
              warnings: [...analysis.warnings, ...migrationResult.warnings],
            },
          ],
        };
      } else {
        return {
          success: false,
          filesProcessed: 1,
          filesMigrated: 0,
          errors: [migrationResult.warnings.join('; ')],
          warnings: [],
          report: [analysis],
        };
      }
    } catch (error) {
      return {
        success: false,
        filesProcessed: 0,
        filesMigrated: 0,
        errors: [`Error migrating file: ${error}`],
        warnings: [],
        report: [],
      };
    }
  }

  /**
   * Migrates shaders in a directory
   */
  async migrateDirectory(
    inputDir: string,
    outputDir: string,
    options?: Partial<ShaderMigrationOptions>
  ): Promise<MigrationResult> {
    try {
      const fs = await import('fs');
      const path = await import('path');

      const files = await fs.promises.readdir(inputDir);
      const results: MigrationResult[] = [];

      for (const file of files) {
        const inputPath = path.join(inputDir, file);
        const stat = await fs.promises.stat(inputPath);

        if (stat.isDirectory()) {
          // Recursively process subdirectories
          const subDirResult = await this.migrateDirectory(
            inputPath,
            path.join(outputDir, file),
            options
          );
          results.push(subDirResult);
        } else if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.js')) {
          // Process shader-containing files
          const outputPath = path.join(outputDir, file);
          const fileResult = await this.migrateFile(inputPath, outputPath, options);
          results.push(fileResult);
        }
      }

      // Aggregate results
      return {
        success: results.every((r) => r.success),
        filesProcessed: results.reduce((sum, r) => sum + r.filesProcessed, 0),
        filesMigrated: results.reduce((sum, r) => sum + r.filesMigrated, 0),
        errors: results.flatMap((r) => r.errors),
        warnings: results.flatMap((r) => r.warnings),
        report: results.flatMap((r) => r.report),
      };
    } catch (error) {
      return {
        success: false,
        filesProcessed: 0,
        filesMigrated: 0,
        errors: [`Error migrating directory: ${error}`],
        warnings: [],
        report: [],
      };
    }
  }

  /**
   * Analyzes a file for shader content
   */
  async analyzeFile(filePath: string): Promise<any> {
    return await analyzeFileWithShaders(filePath);
  }

  /**
   * Sets new options for the migrator
   */
  setOptions(options: Partial<ShaderMigrationOptions>): void {
    this.assistant.setOptions(options);
  }
}

/**
 * Convenience function for simple shader migration
 */
export const migrateShaders = async (
  input: string,
  output: string,
  options?: Partial<ShaderMigrationOptions>
): Promise<MigrationResult> => {
  if (!input) {
    return {
      success: false,
      filesProcessed: 0,
      errors: ['Input path is required'],
    };
  }

  const migrator = new ShaderMigrator(options);

  const path = await import('path');
  const stat = await import('fs').then((fs) => fs.promises.stat(input));

  if (stat.isDirectory()) {
    return await migrator.migrateDirectory(input, output, options);
  } else {
    return await migrator.migrateFile(input, output, options);
  }
};
