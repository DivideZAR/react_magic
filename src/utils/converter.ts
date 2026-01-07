import { spawn } from 'child_process';
import path from 'path';
import type { ConverterOptions } from '../types';

export const renderVideo = async (options: ConverterOptions): Promise<string> => {
  const { compositionName, outputPath, codec = 'h264', quality = 100, overwrite = true } = options;

  const args = [
    'render',
    compositionName,
    outputPath,
    '--codec',
    codec,
    '--quality',
    quality.toString(),
  ];

  if (overwrite) {
    args.push('--overwrite');
  }

  return new Promise((resolve, reject) => {
    const remotion = spawn('npx', ['remotion', ...args], {
      stdio: 'inherit',
      shell: true,
    });

    remotion.on('close', (code) => {
      if (code === 0) {
        resolve(outputPath);
      } else {
        reject(new Error(`Rendering failed with code ${code}`));
      }
    });

    remotion.on('error', (err) => {
      reject(err);
    });
  });
};

export const listCompositions = async (): Promise<string[]> => {
  return new Promise((resolve, reject) => {
    const remotion = spawn('npx', ['remotion', 'compositions'], {
      shell: true,
    });

    let output = '';

    remotion.stdout?.on('data', (data) => {
      output += data.toString();
    });

    remotion.on('close', (code) => {
      if (code === 0) {
        const compositions = output
          .split('\n')
          .filter((line) => line.trim())
          .map((line) => line.trim());
        resolve(compositions);
      } else {
        reject(new Error(`Failed to list compositions with code ${code}`));
      }
    });

    remotion.on('error', (err) => {
      reject(err);
    });
  });
};

export const validateOutputPath = (outputPath: string): boolean => {
  const ext = path.extname(outputPath).toLowerCase();
  return ['.mp4', '.webm', '.mov'].includes(ext);
};

export const createOutputDirectory = (outputPath: string): void => {
  const dir = path.dirname(outputPath);
  const fs = require('fs');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};
