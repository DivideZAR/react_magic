import { renderMedia } from '@remotion/renderer';
import { bundle } from '@remotion/bundler';
import path from 'path';
import type { ConverterOptions, AnimationConfig } from '../types';
import { validateOutputPath, createOutputDirectory } from '../utils/converter';

export const render2DAnimation = async (
  compositionName: string,
  outputPath: string,
  config: AnimationConfig
): Promise<string> => {
  if (!validateOutputPath(outputPath)) {
    throw new Error('Invalid output path. Must end with .mp4, .webm, or .mov');
  }

  createOutputDirectory(outputPath);

  const bundled = await bundle({
    entryPoint: path.resolve(process.cwd(), 'src/Root.tsx'),
    webpackOverride: (config) => config,
  });

  const renderOptions = {
    composition: {
      id: compositionName,
      width: config.width,
      height: config.height,
      fps: config.fps,
      durationInFrames: config.durationInFrames,
      props: {},
      defaultProps: {},
      defaultCodec: 'h264',
      defaultOutName: '',
      defaultVideoImageFormat: 'jpeg',
      defaultPixelFormat: 'yuv420p',
      defaultProResProfile: null,
    },
    outputLocation: outputPath,
    codec: 'h264' as const,
    inputProps: {},
    bundled,
  };

  await renderMedia(renderOptions as any);

  return outputPath;
};

export const render2DAnimationSimple = async (
  compositionName: string,
  outputPath: string
): Promise<string> => {
  const config: AnimationConfig = {
    name: compositionName,
    width: 1920,
    height: 1080,
    fps: 30,
    durationInFrames: 150,
  };

  return render2DAnimation(compositionName, outputPath, config);
};

export const list2DAnimations = (): string[] => {
  return ['HelloWorld2D', 'SpinningSquare2D', 'TextFadeIn2D'];
};
