#!/usr/bin/env node

import { program } from 'commander';
import * as fs from 'fs/promises';
import * as path from 'path';
import { LottieToRemotionConverter } from './LottieToRemotionConverter';

program
  .name('lottie-to-remotion')
  .description('CLI tool for converting Lottie JSON files to Remotion code')
  .version('1.0.0');

program
  .command('convert')
  .alias('c')
  .description('Convert a Lottie JSON file to Remotion code')
  .argument('<input-file>', 'Path to the Lottie JSON file')
  .option('-o, --output <output-file>', 'Output file path for the Remotion code')
  .option('-f, --fps <fps>', 'Frame rate for the output (default: 30)', '30')
  .option('-w, --width <width>', 'Canvas width (default: 1920)', '1920')
  .option('-h, --height <height>', 'Canvas height (default: 1080)', '1080')
  .option('-m, --metadata', 'Include metadata in the output')
  .action(async (inputFile, options) => {
    try {
      // Read the Lottie JSON file
      const lottieJsonStr = await fs.readFile(inputFile, 'utf-8');
      const lottieJson = JSON.parse(lottieJsonStr);
      
      // Convert the Lottie animation
      const converted = LottieToRemotionConverter.convert(lottieJson, {
        fps: parseInt(options.fps),
        width: parseInt(options.width),
        height: parseInt(options.height),
        includeMetadata: options.metadata
      });
      
      // Generate Remotion code
      const remotionCode = LottieToRemotionConverter.generateRemotionCode(converted);
      
      // Determine output path
      const outputPath = options.output || 
        path.join(
          path.dirname(inputFile), 
          `${path.basename(inputFile, '.json')}-remotion.tsx`
        );
      
      // Write the output file
      await fs.writeFile(outputPath, remotionCode, 'utf-8');
      
      console.log(`✓ Conversion completed successfully!`);
      console.log(`✓ Output written to: ${outputPath}`);
      console.log(`✓ Converted ${converted.length} layers`);
    } catch (error) {
      console.error(`Error converting Lottie file: ${error.message}`);
      process.exit(1);
    }
  });

program
  .command('info')
  .alias('i')
  .description('Get information about a Lottie JSON file')
  .argument('<input-file>', 'Path to the Lottie JSON file')
  .option('-f, --format <format>', 'Output format: json, text (default: text)')
  .action(async (inputFile, options) => {
    try {
      // Read the Lottie JSON file
      const lottieJsonStr = await fs.readFile(inputFile, 'utf-8');
      const lottieJson = JSON.parse(lottieJsonStr);
      
      // Extract basic information
      const info = {
        fileName: path.basename(inputFile),
        fileSize: (await fs.stat(inputFile)).size,
        frameRate: lottieJson.fr,
        duration: (lottieJson.op - lottieJson.ip) / lottieJson.fr,
        width: lottieJson.w,
        height: lottieJson.h,
        totalLayers: lottieJson.layers ? lottieJson.layers.length : 0,
        totalAssets: lottieJson.assets ? lottieJson.assets.length : 0,
        hasAnimations: lottieJson.layers ? 
          lottieJson.layers.some(layer => layer.ks && layer.ks.a === 1) : false
      };
      
      if (options.format === 'json') {
        console.log(JSON.stringify(info, null, 2));
      } else {
        console.log(`File: ${info.fileName}`);
        console.log(`Size: ${(info.fileSize / 1024).toFixed(2)} KB`);
        console.log(`Frame Rate: ${info.frameRate} fps`);
        console.log(`Duration: ${info.duration.toFixed(2)} seconds`);
        console.log(`Dimensions: ${info.width}x${info.height}`);
        console.log(`Layers: ${info.totalLayers}`);
        console.log(`Assets: ${info.totalAssets}`);
        console.log(`Has Animations: ${info.hasAnimations ? 'Yes' : 'No'}`);
      }
    } catch (error) {
      console.error(`Error reading Lottie file: ${error.message}`);
      process.exit(1);
    }
  });

program
  .command('batch-convert')
  .alias('bc')
  .description('Convert multiple Lottie files in a directory')
  .argument('<input-dir>', 'Directory containing Lottie JSON files')
  .option('-o, --output-dir <output-dir>', 'Output directory for Remotion code (default: ./remotion-output)')
  .option('-f, --fps <fps>', 'Frame rate for the output (default: 30)', '30')
  .option('-w, --width <width>', 'Canvas width (default: 1920)', '1920')
  .option('-h, --height <height>', 'Canvas height (default: 1080)', '1080')
  .action(async (inputDir, options) => {
    try {
      // Get all JSON files in the directory
      const files = await fs.readdir(inputDir);
      const lottieFiles = files.filter(file => 
        path.extname(file).toLowerCase() === '.json' &&
        // Try to verify it's a lottie file by checking for required properties
        file.toLowerCase().includes('lottie') || 
        (async () => {
          try {
            const content = await fs.readFile(path.join(inputDir, file), 'utf-8');
            const parsed = JSON.parse(content);
            return 'v' in parsed && 'ip' in parsed && 'op' in parsed && 'layers' in parsed;
          } catch {
            return false;
          }
        })()
      );
      
      if (lottieFiles.length === 0) {
        console.log('No Lottie JSON files found in the directory.');
        return;
      }
      
      const outputDir = options.outputDir || './remotion-output';
      await fs.mkdir(outputDir, { recursive: true });
      
      console.log(`Found ${lottieFiles.length} Lottie files. Converting...`);
      
      for (const file of lottieFiles) {
        try {
          const inputFile = path.join(inputDir, file);
          const outputFile = path.join(
            outputDir, 
            `${path.basename(file, '.json')}-remotion.tsx`
          );
          
          // Read and convert the file
          const lottieJsonStr = await fs.readFile(inputFile, 'utf-8');
          const lottieJson = JSON.parse(lottieJsonStr);
          
          const converted = LottieToRemotionConverter.convert(lottieJson, {
            fps: parseInt(options.fps),
            width: parseInt(options.width),
            height: parseInt(options.height)
          });
          
          const remotionCode = LottieToRemotionConverter.generateRemotionCode(converted);
          await fs.writeFile(outputFile, remotionCode, 'utf-8');
          
          console.log(`✓ Converted ${file}`);
        } catch (error) {
          console.error(`✗ Failed to convert ${file}: ${error.message}`);
        }
      }
      
      console.log(`\n✓ Batch conversion completed. Files saved to: ${outputDir}`);
    } catch (error) {
      console.error(`Error in batch conversion: ${error.message}`);
      process.exit(1);
    }
  });

program.parse();