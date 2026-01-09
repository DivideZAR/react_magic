import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import { animateMaterial } from '../../utils/3d';

export const MaterialAnimation3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();

  const material1 = animateMaterial({
    frame,
    durationInFrames,
    startColor: '#ff006e',
    endColor: '#8338ec',
    startRoughness: 0.1,
    endRoughness: 0.9,
    startMetalness: 0.9,
    endMetalness: 0.1,
  });

  const material2 = animateMaterial({
    frame,
    durationInFrames,
    startColor: '#3a86ff',
    endColor: '#06ffa5',
    startRoughness: 0.9,
    endRoughness: 0.1,
    startMetalness: 0.1,
    endMetalness: 0.9,
  });

  const material3 = animateMaterial({
    frame,
    durationInFrames,
    startColor: '#ffbe0b',
    endColor: '#fb5607',
    startRoughness: 0.5,
    endRoughness: 0.5,
    startMetalness: 0.5,
    endMetalness: 0.5,
  });

  const meshRef1 = React.useRef<THREE.Mesh>(null);
  const meshRef2 = React.useRef<THREE.Mesh>(null);
  const meshRef3 = React.useRef<THREE.Mesh>(null);

  React.useEffect(() => {
    const updateMaterial = (
      meshRef: React.RefObject<THREE.Mesh>,
      material: ReturnType<typeof animateMaterial>
    ) => {
      if (meshRef.current) {
        const mat = meshRef.current.material as THREE.MeshStandardMaterial;
        mat.color.set(material.color);
        mat.roughness = material.roughness;
        mat.metalness = material.metalness;
      }
    };

    updateMaterial(meshRef1, material1);
    updateMaterial(meshRef2, material2);
    updateMaterial(meshRef3, material3);
  }, [material1, material2, material3]);

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#1a1a2e' }}>
      <ThreeCanvas width={width} height={height}>
        {/* @ts-ignore */}
        <ambientLight intensity={0.5} />
        {/* @ts-ignore */}
        <directionalLight position={[10, 10, 10]} intensity={1} />
        {/* @ts-ignore */}
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        {/* @ts-ignore */}
        <mesh ref={meshRef1} position={[-3, 0, 0]} rotation={[0, frame * 0.02, 0]}>
          {/* @ts-ignore */}
          <sphereGeometry args={[2, 64, 64]} />
          {/* @ts-ignore */}
          <meshStandardMaterial />
        </mesh>
        {/* @ts-ignore */}
        <mesh ref={meshRef2} position={[0, 0, 0]} rotation={[frame * 0.02, 0, 0]}>
          {/* @ts-ignore */}
          <boxGeometry args={[3, 3, 3]} />
          {/* @ts-ignore */}
          <meshStandardMaterial />
        </mesh>
        {/* @ts-ignore */}
        <mesh ref={meshRef3} position={[3, 0, 0]} rotation={[0, 0, frame * 0.02]}>
          {/* @ts-ignore */}
          <torusGeometry args={[2, 0.8, 16, 100]} />
          {/* @ts-ignore */}
          <meshStandardMaterial />
        </mesh>
      </ThreeCanvas>
    </div>
  );
};
