import { renderMedia, getCompositions } from '@remotion/renderer';
import { bundle } from '@remotion/bundler';
import path from 'path';
import type { ConverterOptions, AnimationConfig } from '../types';
import { validateOutputPath, createOutputDirectory } from '../utils/converter';

interface RenderProgress {
  progress: number;
  framesRendered: number;
  totalFrames: number;
}

export const render3DAnimation = async (
  compositionName: string,
  outputPath: string,
  config: AnimationConfig,
  onProgress?: (progress: RenderProgress) => void
): Promise<string> => {
  if (!validateOutputPath(outputPath)) {
    throw new Error('Invalid output path. Must end with .mp4, .webm, or .mov');
  }

  createOutputDirectory(outputPath);

  const startTime = Date.now();

  try {
    const bundled = await bundle({
      entryPoint: path.resolve(process.cwd(), 'src/Root.tsx'),
      webpackOverride: (config) => config,
    });

    const compositions = await getCompositions(bundled);
    const composition = compositions.find((c) => c.id === compositionName);

    if (!composition) {
      throw new Error(
        `Composition "${compositionName}" not found. Available compositions: ${compositions.map((c) => c.id).join(', ')}`
      );
    }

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
      onProgress: (progress: { progress: number; framesRendered: number }) => {
        if (onProgress) {
          onProgress({
            progress: progress.progress,
            framesRendered: progress.framesRendered,
            totalFrames: config.durationInFrames,
          });
        }
      },
    };

    await renderMedia(renderOptions as any);

    const renderTime = Date.now() - startTime;
    console.log(`3D Animation rendered successfully in ${(renderTime / 1000).toFixed(2)}s`);

    return outputPath;
  } catch (error) {
    throw new Error(
      `Failed to render 3D animation: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
};

export const render3DAnimationSimple = async (
  compositionName: string,
  outputPath: string
): Promise<string> => {
  const config: AnimationConfig = {
    name: compositionName,
    width: 1920,
    height: 1080,
    fps: 30,
    durationInFrames: 180,
  };

  return render3DAnimation(compositionName, outputPath, config);
};

export const list3DAnimations = (): string[] => {
  return [
    'RotatingCube3D',
    'FloatingSphere3D',
    'TextAnimation3D',
    'ModelLoader3D',
    'ParticleEffect3D',
    'CameraAnimation3D',
    'MaterialAnimation3D',
  ];
};

export const validate3DComposition = async (compositionName: string): Promise<boolean> => {
  const animations = list3DAnimations();
  return animations.includes(compositionName);
};

export const get3DAnimationConfig = (compositionName: string): AnimationConfig | null => {
  const configs: Record<string, AnimationConfig> = {
    RotatingCube3D: {
      name: 'RotatingCube3D',
      width: 1920,
      height: 1080,
      fps: 30,
      durationInFrames: 180,
    },
    FloatingSphere3D: {
      name: 'FloatingSphere3D',
      width: 1920,
      height: 1080,
      fps: 30,
      durationInFrames: 150,
    },
    TextAnimation3D: {
      name: 'TextAnimation3D',
      width: 1920,
      height: 1080,
      fps: 30,
      durationInFrames: 120,
    },
    ModelLoader3D: {
      name: 'ModelLoader3D',
      width: 1920,
      height: 1080,
      fps: 30,
      durationInFrames: 180,
    },
    ParticleEffect3D: {
      name: 'ParticleEffect3D',
      width: 1920,
      height: 1080,
      fps: 30,
      durationInFrames: 180,
    },
    CameraAnimation3D: {
      name: 'CameraAnimation3D',
      width: 1920,
      height: 1080,
      fps: 30,
      durationInFrames: 120,
    },
    MaterialAnimation3D: {
      name: 'MaterialAnimation3D',
      width: 1920,
      height: 1080,
      fps: 30,
      durationInFrames: 150,
    },
  };

  return configs[compositionName] || null;
};
