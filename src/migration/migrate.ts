#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';
import { execSync } from 'child_process';
import { AnimationAnalyzer } from './analyzer';
import { AnimationConverter } from './converter';
import { ASTTransformer } from './transformer';
import type { MigrationOptions, MigrationResult, FileAnalysisResult } from './types';

class MigrationCLI {
  private options: MigrationOptions;

  constructor(options: MigrationOptions) {
    this.options = {
      ...options,
      fps: options.fps || 30,
    };
  }

  async run(): Promise<MigrationResult> {
    const result: MigrationResult = {
      success: true,
      filesProcessed: 0,
      filesMigrated: 0,
      errors: [],
      warnings: [],
      report: [],
    };

    try {
      const filesToProcess = this.getFilesToProcess();

      if (filesToProcess.length === 0) {
        console.log('No files found to process.');
        return result;
      }

      console.log(`Found ${filesToProcess.length} file(s) to process.\n`);

      for (const filePath of filesToProcess) {
        result.filesProcessed++;
        console.log(`Processing: ${filePath}`);

        try {
          const fileResult = await this.processFile(filePath);

          if (fileResult.hasAnimations) {
            result.filesMigrated++;
            result.report.push(fileResult);
            console.log(`  ✓ Migrated ${fileResult.animations.length} animation(s)`);

            if (fileResult.warnings.length > 0) {
              fileResult.warnings.forEach((warning) => {
                console.log(`  ⚠ Warning: ${warning}`);
              });
              result.warnings.push(...fileResult.warnings);
            }
          } else {
            console.log(`  ℹ No animations found`);
          }
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : String(error);
          console.log(`  ✗ Error: ${errorMsg}`);
          result.errors.push(`${filePath}: ${errorMsg}`);
        }
      }

      this.printSummary(result);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      result.success = false;
      result.errors.push(errorMsg);
      console.error(`Migration failed: ${errorMsg}`);
    }

    return result;
  }

  private async processFile(filePath: string) {
    const analysisResult = AnimationAnalyzer.analyzeFile(filePath);

    if (!analysisResult.hasAnimations) {
      return analysisResult;
    }

    if (this.options.type) {
      const filteredAnimations = analysisResult.animations.filter(
        (a) => a.library === this.options.type
      );
      analysisResult.animations = filteredAnimations;
      analysisResult.hasAnimations = filteredAnimations.length > 0;
    }

    if (!analysisResult.hasAnimations) {
      return analysisResult;
    }

    const sourceCode = fs.readFileSync(filePath, 'utf-8');

    const converter = new AnimationConverter(this.options.fps || 30);
    const transformed = ASTTransformer.transformFile(
      filePath,
      analysisResult.animations,
      this.options.fps || 30
    );

    if (this.options.diff) {
      await this.showCodeDiff(filePath, transformed.transformedCode);
    }

    if (this.options.dryRun) {
      console.log(`  [DRY RUN] Would convert ${analysisResult.animations.length} animation(s)`);
      return analysisResult;
    }

    const outputPath = this.getOutputPath(filePath);

    if (this.options.interactive) {
      const confirmed = await this.confirmMigration(filePath, outputPath, transformed);
      if (!confirmed) {
        console.log('  ⊘ Skipped by user');
        return analysisResult;
      }
    }

    this.writeOutputFile(outputPath, transformed.transformedCode);

    return analysisResult;
  }

  private async showCodeDiff(filePath: string, transformedCode: string): Promise<void> {
    const tempDir = path.join(process.cwd(), '.temp-migration');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const originalFile = path.join(tempDir, 'original.tsx');
    const transformedFile = path.join(tempDir, 'transformed.tsx');

    fs.writeFileSync(originalFile, fs.readFileSync(filePath, 'utf-8'));
    fs.writeFileSync(transformedFile, transformedCode);

    console.log(`\n--- Code Diff for ${filePath} ---`);
    try {
      // Use git diff for nice coloring if available, otherwise fallback to a simple message
      const diff = execSync(`git diff --no-index --color ${originalFile} ${transformedFile}`, {
        encoding: 'utf-8',
      });
      console.log(diff);
    } catch (error: any) {
      // git diff exits with 1 if there are differences, which execSync treats as an error
      if (error.stdout) {
        console.log(error.stdout);
      } else {
        console.log('  (Could not generate visual diff, but changes were applied)');
      }
    }
    console.log('--- End of Diff ---\n');

    // Clean up temp files
    try {
      fs.unlinkSync(originalFile);
      fs.unlinkSync(transformedFile);
      fs.rmdirSync(tempDir);
    } catch (e) {
      // Ignore cleanup errors
    }
  }

  private getFilesToProcess(): string[] {
    const inputPath = this.options.input;
    const stat = fs.statSync(inputPath);

    if (stat.isFile()) {
      return [inputPath];
    } else if (stat.isDirectory()) {
      return this.getTSFiles(inputPath);
    }

    return [];
  }

  private getTSFiles(dirPath: string): string[] {
    const files: string[] = [];
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);

      if (entry.isDirectory()) {
        if (
          entry.name !== 'node_modules' &&
          entry.name !== '.git' &&
          entry.name !== 'dist' &&
          entry.name !== 'build'
        ) {
          files.push(...this.getTSFiles(fullPath));
        }
      } else if (
        entry.name.endsWith('.tsx') ||
        entry.name.endsWith('.ts') ||
        entry.name.endsWith('.jsx') ||
        entry.name.endsWith('.js')
      ) {
        files.push(fullPath);
      }
    }

    return files;
  }

  private getOutputPath(inputPath: string): string {
    const relativePath = path.relative(process.cwd(), inputPath);
    const outputDir = this.options.output || './migrated';

    if (this.options.input === inputPath && this.options.output) {
      const parsedPath = path.parse(inputPath);
      return path.join(outputDir, parsedPath.name + '.tsx');
    }

    return path.join(outputDir, relativePath);
  }

  private writeOutputFile(outputPath: string, code: string): void {
    const outputDir = path.dirname(outputPath);

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(outputPath, code, 'utf-8');
    console.log(`  → Output: ${outputPath}`);
  }

  private async confirmMigration(
    inputPath: string,
    outputPath: string,
    transformed: { transformedCode: string; changes: string[] }
  ): Promise<boolean> {
    console.log(`\n  Changes to be applied:`);
    transformed.changes.forEach((change) => {
      console.log(`    - ${change}`);
    });

    console.log(`\n  Output file: ${outputPath}`);

    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    return new Promise((resolve) => {
      rl.question('\n  Apply migration? (y/n) ', (answer) => {
        rl.close();
        resolve(answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes');
      });
    });
  }

  private printSummary(result: MigrationResult): void {
    console.log('\n' + '='.repeat(60));
    console.log('MIGRATION SUMMARY');
    console.log('='.repeat(60));
    console.log(`Files processed: ${result.filesProcessed}`);
    console.log(`Files migrated: ${result.filesMigrated}`);
    console.log(`Warnings: ${result.warnings.length}`);
    console.log(`Errors: ${result.errors.length}`);
    console.log('='.repeat(60));

    if (result.warnings.length > 0) {
      console.log('\nWarnings:');
      result.warnings.forEach((warning) => {
        console.log(`  - ${warning}`);
      });
    }

    if (result.errors.length > 0) {
      console.log('\nErrors:');
      result.errors.forEach((error) => {
        console.log(`  - ${error}`);
      });
    }

    console.log('');
  }
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    printUsage();
    process.exit(0);
  }

  const options: MigrationOptions = {
    input: '',
    output: '',
  };

  let positionalIdx = 0;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    switch (arg) {
      case '-h':
      case '--help':
        printUsage();
        process.exit(0);

      case '-i':
      case '--input':
        options.input = args[++i];
        break;

      case '-o':
      case '--output':
        options.output = args[++i];
        break;

      case '-t':
      case '--type':
        const type = args[++i];
        if (['css', 'framer-motion', 'gsap', 'react-spring'].includes(type)) {
          options.type = type as any;
        } else {
          console.error(`Invalid animation type: ${type}`);
          process.exit(1);
        }
        break;

      case '--dry-run':
        options.dryRun = true;
        break;

      case '--interactive':
        options.interactive = true;
        break;

      case '--diff':
        options.diff = true;
        break;

      case '--fps':
        options.fps = parseInt(args[++i], 10);
        break;

      case '--overwrite':
        options.overwrite = true;
        break;

      case '--detect':
        options.input = args[++i];
        await runDetection(options.input);
        process.exit(0);

      default:
        if (arg.startsWith('-')) {
          console.error(`Unknown option: ${arg}`);
          printUsage();
          process.exit(1);
        } else if (positionalIdx === 0) {
          options.input = arg;
          positionalIdx++;
        } else if (positionalIdx === 1) {
          options.output = arg;
          positionalIdx++;
        }
        break;
    }
  }

  if (!options.input) {
    console.error('Error: Input file or directory is required');
    printUsage();
    process.exit(1);
  }

  const cli = new MigrationCLI(options);
  const result = await cli.run();

  process.exit(result.success ? 0 : 1);
}

async function runDetection(inputPath: string) {
  console.log('Detecting animations...\n');
  let results: FileAnalysisResult[] = [];

  const stat = fs.statSync(inputPath);
  if (stat.isFile()) {
    results.push(AnimationAnalyzer.analyzeFile(inputPath));
  } else {
    results = AnimationAnalyzer.analyzeDirectory(inputPath);
  }

  if (results.length === 0) {
    console.log('No animations found.');
    return;
  }

  const libraryCounts: Record<string, number> = {};

  for (const result of results) {
    for (const animation of result.animations) {
      libraryCounts[animation.library] = (libraryCounts[animation.library] || 0) + 1;
    }

    console.log(`File: ${result.file}`);
    console.log(`  Animations: ${result.animations.length}`);
    console.log(`  Libraries: ${[...new Set(result.animations.map((a) => a.library))].join(', ')}`);
    console.log(`  Warnings: ${result.warnings.length}`);
    console.log('');
  }

  console.log('Summary:');
  for (const [library, count] of Object.entries(libraryCounts)) {
    console.log(`  ${library}: ${count} animation(s)`);
  }
}

function printUsage() {
  console.log(`
Usage: migrate-animation [options] <input> [output]

Options:
  -h, --help              Show this help message
  -i, --input <path>      Input file or directory
  -o, --output <path>     Output directory (default: ./migrated)
  -t, --type <type>       Animation type to migrate
                          (css, framer-motion, gsap, react-spring)
  --dry-run               Preview changes without modifying files
  --interactive           Confirm each migration
  --diff                  Show code diff before applying changes
  --fps <number>          Target FPS (default: 30)
  --overwrite             Overwrite existing files
  --detect <path>         Detect animations in files without migrating

Examples:
  migrate-animation --input ./src/components/MyComponent.tsx --output ./src/animations/
  migrate-animation -t framer-motion ./src/components/
  migrate-animation --detect ./src/
  migrate-animation --dry-run --interactive ./src/MyAnimation.tsx

Animation Libraries Supported:
  - CSS Animations (@keyframes, transitions)
  - Framer Motion (motion.* components)
  - GSAP (gsap.to, gsap.from, gsap.timeline)
  - React Spring (animated.* components)
`);
}

if (require.main === module) {
  main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

export { MigrationCLI };
