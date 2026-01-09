import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';

export const RotatingCube3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();

  const rotationX = interpolate(frame, [0, durationInFrames], [0, Math.PI * 2]);
  const rotationY = interpolate(frame, [0, durationInFrames], [0, Math.PI * 4]);
  const scale = spring({
    frame: Math.min(frame, 30),
    fps,
    config: { damping: 10, stiffness: 100, mass: 0.5 },
  });

  const meshRef = React.useRef<THREE.Mesh>(null);

  React.useEffect(() => {
    if (meshRef.current) {
      meshRef.current.rotation.x = rotationX;
      meshRef.current.rotation.y = rotationY;
      meshRef.current.scale.set(scale, scale, scale);
    }
  }, [frame, rotationX, rotationY, scale]);

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#1a1a2e' }}>
      {/* @ts-ignore */}
      <ThreeCanvas width={width} height={height}>
        {/* @ts-ignore */}
        <ambientLight intensity={0.5} />
        {/* @ts-ignore */}
        <pointLight position={[10, 10, 10]} intensity={1} />
        {/* @ts-ignore */}
        <mesh ref={meshRef}>
          <boxGeometry args={[3, 3, 3]} />
          <meshStandardMaterial color="#e94560" metalness={0.5} roughness={0.1} />
        </mesh>
      </ThreeCanvas>
    </div>
  );
};
