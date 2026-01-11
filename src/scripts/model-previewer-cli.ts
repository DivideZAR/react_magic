#!/usr/bin/env node

import { program } from 'commander';
import * as fs from 'fs/promises';
import * as path from 'path';
import { ModelPreviewer, ModelInfo } from './ModelPreviewer';

program
  .name('model-previewer')
  .description('CLI tool for previewing 3D assets before importing into Remotion')
  .version('1.0.0');

program
  .command('info')
  .alias('i')
  .description('Get information about a 3D model file')
  .argument('<model-path>', 'Path to the 3D model file')
  .option('-f, --format <format>', 'Output format: json, text (default: text)')
  .action(async (modelPath, options) => {
    const previewer = new ModelPreviewer();
    
    try {
      const modelInfo = await previewer.analyzeModel(modelPath);
      
      if (options.format === 'json') {
        console.log(JSON.stringify(modelInfo, null, 2));
      } else {
        printModelInfo(modelInfo);
      }
    } catch (error) {
      console.error(`Error analyzing model: ${error.message}`);
      process.exit(1);
    } finally {
      previewer.dispose();
    }
  });

program
  .command('preview')
  .alias('p')
  .description('Generate a preview of a 3D model')
  .argument('<model-path>', 'Path to the 3D model file')
  .option('-o, --output <output-path>', 'Output path for the preview (default: preview.png)')
  .option('-w, --width <width>', 'Width of the preview image (default: 800)', '800')
  .option('-h, --height <height>', 'Height of the preview image (default: 600)', '600')
  .option('-c, --camera-position <x,y,z>', 'Camera position as comma-separated values')
  .option('-t, --target <x,y,z>', 'Camera target as comma-separated values')
  .action(async (modelPath, options) => {
    const previewer = new ModelPreviewer();
    
    try {
      // Validate the model first
      const isValid = await previewer.validateModel(modelPath);
      if (!isValid) {
        console.error('Model validation failed. Please check the model file.');
        process.exit(1);
      }
      
      // Generate preview
      const outputPath = options.output || `preview_${path.basename(modelPath, path.extname(modelPath))}.png`;
      const width = parseInt(options.width) || 800;
      const height = parseInt(options.height) || 600;
      
      // Parse camera position if provided
      let cameraPosition = { x: -5, y: 5, z: 5 };
      if (options.cameraPosition) {
        const [x, y, z] = options.cameraPosition.split(',').map(Number);
        if (!isNaN(x) && !isNaN(y) && !isNaN(z)) {
          cameraPosition = { x, y, z };
        }
      }
      
      // Parse target if provided
      let target = { x: 0, y: 0, z: 0 };
      if (options.target) {
        const [x, y, z] = options.target.split(',').map(Number);
        if (!isNaN(x) && !isNaN(y) && !isNaN(z)) {
          target = { x, y, z };
        }
      }
      
      const result = await previewer.generateThumbnail(
        modelPath,
        outputPath,
        {
          width,
          height,
          cameraPosition,
          target
        }
      );
      
      console.log(`✓ Preview generated: ${result}`);
    } catch (error) {
      console.error(`Error generating preview: ${error.message}`);
      process.exit(1);
    } finally {
      previewer.dispose();
    }
  });

program
  .command('validate')
  .alias('v')
  .description('Validate a 3D model file')
  .argument('<model-path>', 'Path to the 3D model file')
  .action(async (modelPath) => {
    const previewer = new ModelPreviewer();
    
    try {
      const isValid = await previewer.validateModel(modelPath);
      
      if (isValid) {
        console.log('✓ Model is valid');
        const info = await previewer.analyzeModel(modelPath);
        console.log(`Format: ${info.format}`);
        console.log(`Size: ${(info.size / 1024 / 1024).toFixed(2)} MB`);
        if (info.vertices) console.log(`Vertices: ${info.vertices}`);
        if (info.faces) console.log(`Faces: ${info.faces}`);
      } else {
        console.log('✗ Model is invalid');
        process.exit(1);
      }
    } catch (error) {
      console.error(`Error validating model: ${error.message}`);
      process.exit(1);
    } finally {
      previewer.dispose();
    }
  });

program
  .command('batch-preview')
  .alias('bp')
  .description('Generate previews for multiple models in a directory')
  .argument('<input-dir>', 'Directory containing 3D model files')
  .option('-o, --output-dir <output-dir>', 'Output directory for previews (default: previews/)')
  .option('-w, --width <width>', 'Width of the preview images (default: 400)', '400')
  .option('-h, --height <height>', 'Height of the preview images (default: 300)', '300')
  .action(async (inputDir, options) => {
    const previewer = new ModelPreviewer();
    
    try {
      // Get all model files in the directory
      const files = await fs.readdir(inputDir);
      const modelExtensions = ['.gltf', '.glb', '.obj', '.fbx'];
      const modelFiles = files.filter(file => 
        modelExtensions.includes(path.extname(file).toLowerCase())
      );
      
      if (modelFiles.length === 0) {
        console.log('No model files found in the directory.');
        return;
      }
      
      const outputDir = options.outputDir || 'previews';
      await fs.mkdir(outputDir, { recursive: true });
      
      console.log(`Found ${modelFiles.length} model files. Generating previews...`);
      
      for (const modelFile of modelFiles) {
        try {
          const modelPath = path.join(inputDir, modelFile);
          const outputPath = path.join(outputDir, `${path.basename(modelFile, path.extname(modelFile))}_preview.png`);
          
          await previewer.generateThumbnail(
            modelPath,
            outputPath,
            {
              width: parseInt(options.width) || 400,
              height: parseInt(options.height) || 300
            }
          );
          
          console.log(`✓ Generated preview for ${modelFile}`);
        } catch (error) {
          console.error(`✗ Failed to generate preview for ${modelFile}: ${error.message}`);
        }
      }
      
      console.log(`\n✓ Batch preview completed. Previews saved to: ${outputDir}`);
    } catch (error) {
      console.error(`Error in batch preview: ${error.message}`);
      process.exit(1);
    } finally {
      previewer.dispose();
    }
  });

// Helper function to print model info in a readable format
function printModelInfo(info: ModelInfo): void {
  console.log(`Model: ${info.name}`);
  console.log(`Path: ${info.path}`);
  console.log(`Format: ${info.format}`);
  console.log(`Size: ${(info.size / 1024 / 1024).toFixed(2)} MB`);
  console.log(`Valid: ${info.isValid ? 'Yes' : 'No'}`);
  
  if (info.errors && info.errors.length > 0) {
    console.log(`Errors: ${info.errors.join(', ')}`);
  }
  
  if (info.vertices !== undefined) {
    console.log(`Vertices: ${info.vertices}`);
  }
  
  if (info.faces !== undefined) {
    console.log(`Faces: ${info.faces}`);
  }
  
  if (info.materials !== undefined) {
    console.log(`Materials: ${info.materials}`);
  }
  
  if (info.textures !== undefined) {
    console.log(`Textures: ${info.textures}`);
  }
  
  if (info.boundingBox) {
    console.log(`Bounding Box:`);
    console.log(`  Min: (${info.boundingBox.min.x.toFixed(2)}, ${info.boundingBox.min.y.toFixed(2)}, ${info.boundingBox.min.z.toFixed(2)})`);
    console.log(`  Max: (${info.boundingBox.max.x.toFixed(2)}, ${info.boundingBox.max.y.toFixed(2)}, ${info.boundingBox.max.z.toFixed(2)})`);
    console.log(`  Center: (${info.boundingBox.center.x.toFixed(2)}, ${info.boundingBox.center.y.toFixed(2)}, ${info.boundingBox.center.z.toFixed(2)})`);
    console.log(`  Size: (${info.boundingBox.size.x.toFixed(2)}, ${info.boundingBox.size.y.toFixed(2)}, ${info.boundingBox.size.z.toFixed(2)})`);
  }
}

program.parse();