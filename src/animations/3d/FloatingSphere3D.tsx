import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';

export const FloatingSphere3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();

  const yOffset = interpolate(frame, [0, durationInFrames], [0, Math.PI * 4]);
  const yPosition = Math.sin(yOffset) * 2;

  const scale = spring({
    frame: Math.min(frame, 30),
    fps,
    config: { damping: 10, stiffness: 100, mass: 0.5 },
  });

  const hue = Math.floor(interpolate(frame, [0, durationInFrames], [0, 360]));
  const color = `hsl(${hue}, 70%, 50%)`;

  const meshRef = React.useRef<THREE.Mesh>(null);

  React.useEffect(() => {
    if (meshRef.current) {
      meshRef.current.position.y = yPosition;
      meshRef.current.scale.set(scale, scale, scale);
      meshRef.current.material = meshRef.current.material as THREE.MeshStandardMaterial;
      (meshRef.current.material as THREE.MeshStandardMaterial).color.set(color);
    }
  }, [frame, yPosition, scale, color]);

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#0f3460' }}>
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
        <mesh ref={meshRef}>
          <sphereGeometry args={[2, 64, 64]} />
          <meshStandardMaterial color={color} metalness={0.7} roughness={0.2} />
        </mesh>
      </ThreeCanvas>
    </div>
  );
};
