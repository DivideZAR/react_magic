// Effects Module
export { 
  EffectComposerPipeline, 
  BloomEffect, 
  DepthOfFieldEffect, 
  ChromaticAberrationEffect,
  AnimatedBloomEffect,
  AnimatedDepthOfFieldEffect,
  AnimatedChromaticAberrationEffect
} from './EffectComposerPipeline';
export { 
  getEffectPreset, 
  EffectPreset, 
  getPresetConfigWithAnimation,
  EffectPresetConfig
} from './EffectPresets';
export {
  SceneEffectManager,
  useSceneEffects,
  ObjectEffectWrapper,
  createEffectConfig
} from './SceneEffectManager';
export type { EffectConfig, AnimatedEffectConfig } from './EffectComposerPipeline';