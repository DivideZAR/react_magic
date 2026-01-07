import React from 'react';
import { useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { loadModel } from '../utils/3d';
import type { ModelLoadOptions } from '../utils/3d';
import * as THREE from 'three';

export const useModelAnimation = (options: ModelLoadOptions) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [model, setModel] = React.useState<THREE.Group | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<Error | null>(null);

  React.useEffect(() => {
    setIsLoading(true);
    setError(null);

    loadModel(options)
      .then((loadedModel) => {
        setModel(loadedModel);
        setIsLoading(false);
      })
      .catch((err) => {
        setError(err);
        setIsLoading(false);
      });
  }, [options.path]);

  const animateModel = (
    position?: [number, number, number],
    rotation?: [number, number, number],
    scale?: number
  ) => {
    if (!model) return;

    if (position) {
      model.position.set(...position);
    }
    if (rotation) {
      model.rotation.set(...rotation);
    }
    if (scale !== undefined) {
      model.scale.set(scale, scale, scale);
    }
  };

  const getSpringScale = (config: { damping: number; stiffness: number; mass: number }) => {
    return spring({
      frame: Math.min(frame, 30),
      fps,
      config,
    });
  };

  return {
    model,
    isLoading,
    error,
    frame,
    animateModel,
    getSpringScale,
  };
};
