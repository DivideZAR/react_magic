import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';

export const TextAnimation3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();

  const opacity = interpolate(
    frame,
    [0, 30, durationInFrames - 30, durationInFrames],
    [0, 1, 1, 0]
  );
  const scale = interpolate(frame, [0, 30, durationInFrames - 30, durationInFrames], [0, 1, 1, 0]);
  const rotation = interpolate(frame, [0, durationInFrames], [0, Math.PI / 4]);

  const meshRef = React.useRef<THREE.Mesh>(null);

  React.useEffect(() => {
    if (meshRef.current) {
      meshRef.current.scale.set(scale, scale, scale);
      meshRef.current.rotation.y = rotation;
      meshRef.current.material = meshRef.current.material as THREE.MeshStandardMaterial;
      (meshRef.current.material as THREE.MeshStandardMaterial).opacity = opacity;
      (meshRef.current.material as THREE.MeshStandardMaterial).transparent = true;
    }
  }, [frame, scale, rotation, opacity]);

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#16213e' }}>
      {/* @ts-ignore */}
      <ThreeCanvas width={width} height={height}>
        {/* @ts-ignore */}
        <ambientLight intensity={0.5} />
        {/* @ts-ignore */}
        <pointLight position={[10, 10, 10]} intensity={1} />
        {/* @ts-ignore */}
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#e94560" />
        {/* @ts-ignore */}
        {/* @ts-ignore */}
        <mesh ref={meshRef} position={[0, 0, 0]}>
          <boxGeometry args={[6, 1.5, 0.3]} />
          <meshStandardMaterial
            color="#e94560"
            metalness={0.8}
            roughness={0.2}
            opacity={opacity}
            transparent={true}
          />
        </mesh>
      </ThreeCanvas>
    </div>
  );
};
