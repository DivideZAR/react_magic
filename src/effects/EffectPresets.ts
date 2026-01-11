import { EffectConfig } from './EffectComposerPipeline';

export type EffectPreset = 
  | 'cinematic'
  | 'dreamy'
  | 'vintage'
  | 'neon'
  | 'depth-focus'
  | 'chromatic-pulse'
  | 'subtle-bloom'
  | 'dramatic';

export interface EffectPresetConfig {
  bloom?: EffectConfig;
  depthOfField?: EffectConfig;
  chromaticAberration?: EffectConfig;
}

export const getEffectPreset = (preset: EffectPreset): EffectPresetConfig => {
  switch (preset) {
    case 'cinematic':
      return {
        bloom: {
          enabled: true,
          intensity: 0.7,
          radius: 0.8,
          threshold: 0.85
        },
        depthOfField: {
          enabled: true,
          focusDistance: 0.5,
          focalLength: 0.02,
          bokehScale: 2.0
        },
        chromaticAberration: {
          enabled: false
        }
      };
    
    case 'dreamy':
      return {
        bloom: {
          enabled: true,
          intensity: 1.2,
          radius: 1.0,
          threshold: 0.7
        },
        depthOfField: {
          enabled: true,
          focusDistance: 0.3,
          focalLength: 0.03,
          bokehScale: 1.5
        },
        chromaticAberration: {
          enabled: true,
          aberrationOffset: 0.005
        }
      };
    
    case 'vintage':
      return {
        bloom: {
          enabled: true,
          intensity: 0.5,
          radius: 0.6,
          threshold: 0.9
        },
        depthOfField: {
          enabled: true,
          focusDistance: 0.7,
          focalLength: 0.05,
          bokehScale: 1.2
        },
        chromaticAberration: {
          enabled: true,
          aberrationOffset: 0.01
        }
      };
    
    case 'neon':
      return {
        bloom: {
          enabled: true,
          intensity: 1.5,
          radius: 0.4,
          threshold: 0.6
        },
        depthOfField: {
          enabled: false
        },
        chromaticAberration: {
          enabled: true,
          aberrationOffset: 0.015
        }
      };
    
    case 'depth-focus':
      return {
        bloom: {
          enabled: false
        },
        depthOfField: {
          enabled: true,
          focusDistance: 0.2,
          focalLength: 0.01,
          bokehScale: 3.0
        },
        chromaticAberration: {
          enabled: false
        }
      };
    
    case 'chromatic-pulse':
      return {
        bloom: {
          enabled: false
        },
        depthOfField: {
          enabled: false
        },
        chromaticAberration: {
          enabled: true,
          aberrationOffset: 0.02
        }
      };
    
    case 'subtle-bloom':
      return {
        bloom: {
          enabled: true,
          intensity: 0.3,
          radius: 0.5,
          threshold: 0.9
        },
        depthOfField: {
          enabled: false
        },
        chromaticAberration: {
          enabled: false
        }
      };
    
    case 'dramatic':
      return {
        bloom: {
          enabled: true,
          intensity: 1.0,
          radius: 0.7,
          threshold: 0.75
        },
        depthOfField: {
          enabled: true,
          focusDistance: 0.4,
          focalLength: 0.015,
          bokehScale: 2.5
        },
        chromaticAberration: {
          enabled: true,
          aberrationOffset: 0.008
        }
      };
    
    default:
      return {
        bloom: { enabled: false },
        depthOfField: { enabled: false },
        chromaticAberration: { enabled: false }
      };
  }
};

export interface PresetEffectConfig extends EffectPresetConfig {
  preset: EffectPreset;
  animate?: boolean;
  animationDuration?: number;
}

export const getPresetConfigWithAnimation = (
  preset: EffectPreset,
  animate: boolean = false,
  animationDuration: number = 2
): PresetEffectConfig => {
  const baseConfig = getEffectPreset(preset);
  
  return {
    ...baseConfig,
    preset,
    animate,
    animationDuration
  };
};