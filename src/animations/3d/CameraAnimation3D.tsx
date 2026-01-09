import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import { createCameraPath, orbitCamera } from '../../utils/3d';

export const CameraAnimation3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();

  const cameraPath = createCameraPath({
    frame,
    durationInFrames,
    controlPoints: [
      [0, 2, 10],
      [5, 4, 8],
      [-5, 3, 6],
      [0, 1, 4],
    ],
    lookAtTarget: [0, 0, 0],
  });

  const orbit = orbitCamera({
    frame,
    center: [0, 0, 0],
    radius: 8,
    speed: 0.02,
    height: 2,
  });

  const meshRef = React.useRef<THREE.Mesh>(null);

  React.useEffect(() => {
    if (meshRef.current) {
      meshRef.current.rotation.x = frame * 0.01;
      meshRef.current.rotation.y = frame * 0.02;
    }
  }, [frame]);

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#1b1b1b' }}>
      <ThreeCanvas width={width} height={height}>
        {/* @ts-ignore */}
        <ambientLight intensity={0.5} />
        {/* @ts-ignore */}
        <directionalLight position={[10, 10, 10]} intensity={1} />
        {/* @ts-ignore */}
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#ff006e" />
        {/* @ts-ignore */}
        <mesh ref={meshRef} position={[0, 0, 0]}>
          {/* @ts-ignore */}
          <octahedronGeometry args={[2, 0]} />
          {/* @ts-ignore */}
          <meshStandardMaterial color="#ffbe0b" metalness={0.6} roughness={0.3} />
        </mesh>
        {/* @ts-ignore */}
        <mesh position={[3, 0, 0]}>
          {/* @ts-ignore */}
          <dodecahedronGeometry args={[1.5, 0]} />
          {/* @ts-ignore */}
          <meshStandardMaterial color="#fb5607" metalness={0.6} roughness={0.3} />
        </mesh>
        {/* @ts-ignore */}
        <mesh position={[-3, 0, 0]}>
          {/* @ts-ignore */}
          <icosahedronGeometry args={[1.5, 0]} />
          {/* @ts-ignore */}
          <meshStandardMaterial color="#ff006e" metalness={0.6} roughness={0.3} />
        </mesh>
      </ThreeCanvas>
    </div>
  );
};

const ThreeCamera: React.FC<{
  position: [number, number, number];
  lookAt: [number, number, number];
  children: React.ReactNode;
}> = ({ position, lookAt, children }) => {
  const { width, height } = useVideoConfig();
  const cameraRef = React.useRef<THREE.PerspectiveCamera>(null);

  React.useEffect(() => {
    if (cameraRef.current) {
      cameraRef.current.position.set(...position);
      cameraRef.current.lookAt(...lookAt);
    }
  }, [position, lookAt]);

  return (
    <ThreeCanvas width={width} height={height}>
      {children}
    </ThreeCanvas>
  );
};
