import React, { useMemo } from 'react';
import { 
  EffectComposerPipeline, 
  AnimatedBloomEffect, 
  AnimatedDepthOfFieldEffect, 
  AnimatedChromaticAberrationEffect,
  EffectConfig
} from './EffectComposerPipeline';
import { 
  getEffectPreset, 
  EffectPreset, 
  PresetEffectConfig 
} from './EffectPresets';

export interface SceneEffectManagerProps {
  children: React.ReactNode;
  preset?: EffectPreset;
  customEffects?: {
    bloom?: EffectConfig;
    depthOfField?: EffectConfig;
    chromaticAberration?: EffectConfig;
  };
  animate?: boolean;
  animationDuration?: number;
}

export const SceneEffectManager: React.FC<SceneEffectManagerProps> = ({
  children,
  preset,
  customEffects,
  animate = false,
  animationDuration = 2
}) => {
  // Determine effect configuration based on preset or custom effects
  const effectConfig = useMemo(() => {
    if (preset) {
      return getEffectPreset(preset);
    }
    
    // If no preset, use custom effects or default to disabled
    return {
      bloom: customEffects?.bloom || { enabled: false },
      depthOfField: customEffects?.depthOfField || { enabled: false },
      chromaticAberration: customEffects?.chromaticAberration || { enabled: false }
    };
  }, [preset, customEffects]);

  // If animating, use animated versions of effects
  if (animate) {
    return (
      <>
        {children}
        <AnimatedBloomEffect
          {...effectConfig.bloom}
          animate={animate}
          animationDuration={animationDuration}
        />
        <AnimatedDepthOfFieldEffect
          {...effectConfig.depthOfField}
          animate={animate}
          animationDuration={animationDuration}
        />
        <AnimatedChromaticAberrationEffect
          {...effectConfig.chromaticAberration}
          animate={animate}
          animationDuration={animationDuration}
        />
      </>
    );
  }

  // If not animating, use the combined effect composer
  return (
    <EffectComposerPipeline
      bloom={effectConfig.bloom}
      depthOfField={effectConfig.depthOfField}
      chromaticAberration={effectConfig.chromaticAberration}
    >
      {children}
    </EffectComposerPipeline>
  );
};

// Hook for applying effects programmatically
export const useSceneEffects = (config: PresetEffectConfig) => {
  const { preset, animate, animationDuration } = config;
  
  // This hook would typically return effect configuration
  // that can be used in other components
  return useMemo(() => {
    if (preset) {
      return getEffectPreset(preset);
    }
    
    return config;
  }, [config, preset]);
};

// Component for applying effects to specific objects
export interface ObjectEffectWrapperProps {
  children: React.ReactNode;
  effects: {
    bloom?: EffectConfig;
    depthOfField?: EffectConfig;
    chromaticAberration?: EffectConfig;
  };
}

export const ObjectEffectWrapper: React.FC<ObjectEffectWrapperProps> = ({
  children,
  effects
}) => {
  // This would wrap a specific object with effects
  // For now, we'll just return the children
  // In a real implementation, this would apply effects to a specific object
  return <>{children}</>;
};

// Utility function to create effect configurations
export const createEffectConfig = (
  enabled: boolean,
  overrides?: Partial<EffectConfig>
): EffectConfig => {
  return {
    enabled,
    intensity: 1.0,
    radius: 0.5,
    threshold: 0.8,
    focusDistance: 0,
    focalLength: 0.025,
    bokehScale: 1.5,
    aberrationOffset: 0.01,
    ...overrides
  };
};