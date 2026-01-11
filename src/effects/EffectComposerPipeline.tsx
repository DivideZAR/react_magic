import React, { useMemo } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { extend, useFrame, Object3DProps } from '@react-three/fiber';
import {
  EffectComposer,
  Bloom,
  DepthOfField,
  ChromaticAberration,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';

export interface EffectConfig {
  enabled: boolean;
  intensity?: number;
  radius?: number;
  threshold?: number;
  focusDistance?: number;
  focalLength?: number;
  bokehScale?: number;
  aberrationOffset?: number;
}

export interface EffectComposerProps {
  children: React.ReactNode;
  bloom?: EffectConfig;
  depthOfField?: EffectConfig;
  chromaticAberration?: EffectConfig;
  camera?: THREE.Camera;
}

export const EffectComposerPipeline: React.FC<EffectComposerProps> = ({
  children,
  bloom,
  depthOfField,
  chromaticAberration,
  camera,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Memoize effect configurations to prevent unnecessary re-renders
  const effectSettings = useMemo(
    () => ({
      bloom: bloom?.enabled
        ? {
            intensity: bloom.intensity ?? 1.0,
            radius: bloom.radius ?? 0.5,
            threshold: bloom.threshold ?? 0.8,
            blendFunction: BlendFunction.ADD,
          }
        : null,

      depthOfField: depthOfField?.enabled
        ? {
            focusDistance: depthOfField.focusDistance ?? 0,
            focalLength: depthOfField.focalLength ?? 0.025,
            bokehScale: depthOfField.bokehScale ?? 1.5,
            blendFunction: BlendFunction.NORMAL,
          }
        : null,

      chromaticAberration: chromaticAberration?.enabled
        ? {
            offset: new THREE.Vector2(chromaticAberration.aberrationOffset ?? 0.01, 0),
            blendFunction: BlendFunction.NORMAL,
          }
        : null,
    }),
    [bloom, depthOfField, chromaticAberration]
  );

  return (
    <>
      {children}
      <EffectComposer>
        {effectSettings.bloom && (
          <Bloom
            intensity={effectSettings.bloom.intensity}
            radius={effectSettings.bloom.radius}
            threshold={effectSettings.bloom.threshold}
            blendFunction={effectSettings.bloom.blendFunction}
          />
        )}

        {effectSettings.depthOfField && (
          <DepthOfField
            focusDistance={effectSettings.depthOfField.focusDistance}
            focalLength={effectSettings.depthOfField.focalLength}
            bokehScale={effectSettings.depthOfField.bokehScale}
            blendFunction={effectSettings.depthOfField.blendFunction}
          />
        )}

        {effectSettings.chromaticAberration && (
          <ChromaticAberration
            offset={effectSettings.chromaticAberration.offset}
            blendFunction={effectSettings.chromaticAberration.blendFunction}
          />
        )}
      </EffectComposer>
    </>
  );
};

// Individual effect components for more granular control
export const BloomEffect: React.FC<EffectConfig & { children?: React.ReactNode }> = ({
  enabled,
  intensity = 1.0,
  radius = 0.5,
  threshold = 0.8,
  children,
}) => {
  if (!enabled) return <>{children}</>;

  return (
    <>
      {children}
      <EffectComposer>
        <Bloom
          intensity={intensity}
          radius={radius}
          threshold={threshold}
          blendFunction={BlendFunction.ADD}
        />
      </EffectComposer>
    </>
  );
};

export const DepthOfFieldEffect: React.FC<EffectConfig & { children?: React.ReactNode }> = ({
  enabled,
  focusDistance = 0,
  focalLength = 0.025,
  bokehScale = 1.5,
  children,
}) => {
  if (!enabled) return <>{children}</>;

  return (
    <>
      {children}
      <EffectComposer>
        <DepthOfField
          focusDistance={focusDistance}
          focalLength={focalLength}
          bokehScale={bokehScale}
          blendFunction={BlendFunction.NORMAL}
        />
      </EffectComposer>
    </>
  );
};

export const ChromaticAberrationEffect: React.FC<EffectConfig & { children?: React.ReactNode }> = ({
  enabled,
  aberrationOffset = 0.01,
  children,
}) => {
  if (!enabled) return <>{children}</>;

  return (
    <>
      {children}
      <EffectComposer>
        <ChromaticAberration
          offset={new THREE.Vector2(aberrationOffset, 0)}
          blendFunction={BlendFunction.NORMAL}
        />
      </EffectComposer>
    </>
  );
};

// Animation-enhanced effects that change over time
export interface AnimatedEffectConfig extends EffectConfig {
  animate?: boolean;
  animationDuration?: number; // in seconds
  animationStartFrame?: number;
  animationEndFrame?: number;
}

export const AnimatedBloomEffect: React.FC<
  AnimatedEffectConfig & { children?: React.ReactNode }
> = ({
  enabled,
  intensity = 1.0,
  radius = 0.5,
  threshold = 0.8,
  animate = false,
  animationDuration = 2,
  animationStartFrame = 0,
  animationEndFrame = 60,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Calculate animated values if animation is enabled
  const animatedIntensity = useMemo(() => {
    if (!animate || !enabled) return intensity;

    const startFrame = animationStartFrame;
    const endFrame = animationEndFrame;
    const durationFrames = animationDuration * fps;

    if (frame < startFrame) return 0;
    if (frame > startFrame + durationFrames) return intensity;

    // Calculate progress through animation
    const progress = Math.min(1, (frame - startFrame) / durationFrames);
    return intensity * progress;
  }, [frame, fps, animate, enabled, intensity, animationDuration, animationStartFrame]);

  if (!enabled) return <>{children}</>;

  return (
    <>
      {children}
      <EffectComposer>
        <Bloom
          intensity={animatedIntensity}
          radius={radius}
          threshold={threshold}
          blendFunction={BlendFunction.ADD}
        />
      </EffectComposer>
    </>
  );
};

export const AnimatedDepthOfFieldEffect: React.FC<
  AnimatedEffectConfig & { children?: React.ReactNode }
> = ({
  enabled,
  focusDistance = 0,
  focalLength = 0.025,
  bokehScale = 1.5,
  animate = false,
  animationDuration = 2,
  animationStartFrame = 0,
  animationEndFrame = 60,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Calculate animated values if animation is enabled
  const animatedFocusDistance = useMemo(() => {
    if (!animate || !enabled) return focusDistance;

    // Example animation: focus distance changes over time
    // In a real implementation, this could follow a specific path or target
    const startFrame = animationStartFrame;
    const durationFrames = animationDuration * fps;

    if (frame < startFrame) return focusDistance;
    if (frame > startFrame + durationFrames) return focusDistance + 5; // Example end value

    // Calculate progress through animation
    const progress = Math.min(1, (frame - startFrame) / durationFrames);
    return focusDistance + 5 * progress; // Animate from focusDistance to focusDistance + 5
  }, [frame, fps, animate, enabled, focusDistance, animationDuration, animationStartFrame]);

  if (!enabled) return <>{children}</>;

  return (
    <>
      {children}
      <EffectComposer>
        <DepthOfField
          focusDistance={animatedFocusDistance}
          focalLength={focalLength}
          bokehScale={bokehScale}
          blendFunction={BlendFunction.NORMAL}
        />
      </EffectComposer>
    </>
  );
};

export const AnimatedChromaticAberrationEffect: React.FC<
  AnimatedEffectConfig & { children?: React.ReactNode }
> = ({
  enabled,
  aberrationOffset = 0.01,
  animate = false,
  animationDuration = 2,
  animationStartFrame = 0,
  animationEndFrame = 60,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Calculate animated values if animation is enabled
  const animatedOffset = useMemo(() => {
    if (!animate || !enabled) return aberrationOffset;

    // Example animation: aberration offset changes over time
    const startFrame = animationStartFrame;
    const durationFrames = animationDuration * fps;

    if (frame < startFrame) return 0;
    if (frame > startFrame + durationFrames) return aberrationOffset;

    // Calculate progress through animation
    const progress = Math.min(1, (frame - startFrame) / durationFrames);
    return aberrationOffset * progress;
  }, [frame, fps, animate, enabled, aberrationOffset, animationDuration, animationStartFrame]);

  if (!enabled) return <>{children}</>;

  return (
    <>
      {children}
      <EffectComposer>
        <ChromaticAberration
          offset={new THREE.Vector2(animatedOffset, 0)}
          blendFunction={BlendFunction.NORMAL}
        />
      </EffectComposer>
    </>
  );
};
