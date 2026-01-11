import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { SceneEffectManager, EffectPreset } from './index';

const EffectsDemoScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  
  // Simple animation: a rotating cube
  const rotation = (frame / durationInFrames) * Math.PI * 2;
  
  return (
    <AbsoluteFill style={{ backgroundColor: '#0f0f1a', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        {/* 3D Scene with effects */}
        <div
          style={{
            width: '200px',
            height: '200px',
            backgroundColor: 'rgba(52, 152, 219, 0.7)',
            borderRadius: '10px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            color: 'white',
            fontSize: '24px',
            fontWeight: 'bold',
            transform: `rotate(${rotation}rad)`,
            boxShadow: '0 0 30px rgba(52, 152, 219, 0.7)',
          }}
        >
          Effects Demo
        </div>
        
        {/* Apply cinematic effects */}
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
          <SceneEffectManager 
            preset="cinematic" 
            animate={true}
            animationDuration={3}
          >
            {/* Effects will be applied to the above content */}
          </SceneEffectManager>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Example with custom effects
const CustomEffectsDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  
  // Animation for the example
  const scale = 1 + 0.3 * Math.sin(frame / 10);
  const rotation = (frame / 30) * Math.PI / 180; // 1 rotation per second
  
  return (
    <AbsoluteFill style={{ backgroundColor: '#1a1a2e', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        {/* Animated elements */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -50%) scale(${scale}) rotate(${rotation}rad)`,
            width: '150px',
            height: '150px',
            backgroundColor: 'rgba(231, 76, 60, 0.8)',
            borderRadius: '50%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            color: 'white',
            fontWeight: 'bold',
            boxShadow: '0 0 40px rgba(231, 76, 60, 0.8)',
          }}
        >
          Custom
        </div>
        
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -50%) rotate(${-rotation * 2}rad)`,
            width: '200px',
            height: '200px',
            border: '2px solid rgba(46, 204, 113, 0.6)',
            borderRadius: '50%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            color: 'rgba(46, 204, 113, 0.6)',
            fontWeight: 'bold',
          }}
        >
          Effects
        </div>
        
        {/* Apply custom effects */}
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}>
          <SceneEffectManager 
            customEffects={{
              bloom: {
                enabled: true,
                intensity: 1.2,
                radius: 0.7,
                threshold: 0.6
              },
              depthOfField: {
                enabled: true,
                focusDistance: 0.5,
                focalLength: 0.02,
                bokehScale: 2.0
              },
              chromaticAberration: {
                enabled: true,
                aberrationOffset: 0.01
              }
            }}
            animate={true}
            animationDuration={4}
          >
            {/* Effects applied to the scene */}
          </SceneEffectManager>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export { EffectsDemoScene, CustomEffectsDemo };