#!/usr/bin/env node

import { render2DAnimationSimple, list2DAnimations } from '../converters/2dConverter';
import { render3DAnimationSimple, list3DAnimations } from '../converters/3dConverter';
import type { ConverterOptions } from '../types';

const printUsage = () => {
  console.log('Usage: npm run convert [options]');
  console.log('');
  console.log('Options:');
  console.log('  --type <2d|3d>         Type of animation (required)');
  console.log('  --composition <name>   Composition name (required)');
  console.log('  --output <path>        Output file path (default: out/video.mp4)');
  console.log('  --list                 List available compositions');
  console.log('');
  console.log('Examples:');
  console.log('  npm run convert -- --type 2d --composition HelloWorld2D --output out/hello.mp4');
  console.log('  npm run convert -- --type 3d --list');
  console.log('  npm run convert -- --type 2d --composition SpinningSquare2D');
};

const main = async () => {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    printUsage();
    process.exit(0);
  }

  const type = args.includes('--type') ? args[args.indexOf('--type') + 1] : undefined;
  const composition = args.includes('--composition')
    ? args[args.indexOf('--composition') + 1]
    : undefined;
  const output = args.includes('--output') ? args[args.indexOf('--output') + 1] : 'out/video.mp4';
  const list = args.includes('--list');

  if (list) {
    if (type === '2d') {
      console.log('Available 2D animations:');
      list2DAnimations().forEach((anim) => console.log(`  - ${anim}`));
    } else if (type === '3d') {
      console.log('Available 3D animations:');
      list3DAnimations().forEach((anim) => console.log(`  - ${anim}`));
    } else {
      console.log('Available 2D animations:');
      list2DAnimations().forEach((anim) => console.log(`  - ${anim}`));
      console.log('');
      console.log('Available 3D animations:');
      list3DAnimations().forEach((anim) => console.log(`  - ${anim}`));
    }
    process.exit(0);
  }

  if (!type || !composition) {
    console.error('Error: --type and --composition are required');
    printUsage();
    process.exit(1);
  }

  try {
    console.log(`Rendering ${type.toUpperCase()} animation: ${composition}`);
    console.log(`Output: ${output}`);

    if (type === '2d') {
      await render2DAnimationSimple(composition, output);
    } else if (type === '3d') {
      await render3DAnimationSimple(composition, output);
    } else {
      console.error(`Error: Invalid type "${type}". Must be "2d" or "3d"`);
      process.exit(1);
    }

    console.log(`✓ Successfully rendered to ${output}`);
  } catch (error) {
    console.error('Error rendering animation:', error);
    process.exit(1);
  }
};

main();
