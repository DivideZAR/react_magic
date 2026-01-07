import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import { animateTransform } from '../../utils/3d';

export const ModelLoader3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const transform = animateTransform({
    frame,
    durationInFrames,
    fps,
    startPosition: [0, -5, 0],
    endPosition: [0, 0, 0],
    startRotation: [-Math.PI / 2, 0, 0],
    endRotation: [0, Math.PI * 2, 0],
    startScale: 0,
    endScale: 1.5,
  });

  const meshRef = React.useRef<THREE.Mesh>(null);

  React.useEffect(() => {
    if (meshRef.current) {
      meshRef.current.position.set(...transform.position);
      meshRef.current.rotation.set(...transform.rotation);
      meshRef.current.scale.set(transform.scale, transform.scale, transform.scale);
    }
  }, [transform]);

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#0d1b2a' }}>
      <ThreeCanvas>
        {/* @ts-ignore */}
        <ambientLight intensity={0.5} />
        {/* @ts-ignore */}
        <directionalLight position={[10, 10, 10]} intensity={1} />
        {/* @ts-ignore */}
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#e94560" />
        {/* @ts-ignore */}
        <mesh ref={meshRef}>
          {/* @ts-ignore */}
          <torusKnotGeometry args={[1.5, 0.5, 100, 16]} />
          {/* @ts-ignore */}
          <meshStandardMaterial
            color="#4cc9f0"
            metalness={0.7}
            roughness={0.2}
          />
        </mesh>
      </ThreeCanvas>
    </div>
  );
};
