import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import * as THREE from 'three';
import { createParticleSystem, updateParticles, createSphereParticles } from '../../utils/3d';
import { useExpensiveOperationMonitor } from '../../hooks/usePerformanceMonitor';

export const ParticleEffect3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();

  const particlesRef = React.useRef<THREE.Points | null>(null);
  const sphereParticlesRef = React.useRef<THREE.Points | null>(null);

  // Monitor performance of particle updates
  useExpensiveOperationMonitor(
    'Particle Updates',
    () => {
      if (particlesRef.current) {
        updateParticles(particlesRef.current, frame);
      }

      if (sphereParticlesRef.current) {
        const positions = sphereParticlesRef.current.geometry.attributes.position
          .array as Float32Array;
        const count = positions.length / 3;
        const time = frame * 0.02;

        for (let i = 0; i < count; i++) {
          const originalRadius = 3;
          const pulse = Math.sin(time + i * 0.1) * 0.5;
          const scale = 1 + pulse * 0.3;

          positions[i * 3] *= scale;
          positions[i * 3 + 1] *= scale;
          positions[i * 3 + 2] *= scale;
        }

        sphereParticlesRef.current.geometry.attributes.position.needsUpdate = true;
        sphereParticlesRef.current.rotation.y = frame * 0.01;
      }
    }
  );

  React.useEffect(() => {
    // This effect is kept for any other non-performance-critical operations
    // that don't need to be monitored
  }, [frame]);

  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#0b0c10' }}>
      <ThreeCanvas width={width} height={height}>
        <ambientLight intensity={0.3} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#66fcf1" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#45a29e" />
        <points ref={particlesRef} position={[0, 0, -5]}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={2000}
              array={new Float32Array(6000).map((_, i) => (Math.random() - 0.5) * 10)}
              itemSize={3}
            />
            <bufferAttribute
              attach="attributes-color"
              count={2000}
              array={new Float32Array(6000).map((_, i) => {
                if (i % 3 === 0) return 0.4;
                if (i % 3 === 1) return 1;
                return 0.94;
              })}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial size={0.05} vertexColors transparent opacity={0.8} />
        </points>
        <points ref={sphereParticlesRef}>
          <sphereGeometry args={[3, 64, 64]} />
          <pointsMaterial size={0.05} color="#c5c6c7" transparent opacity={0.6} />
        </points>
      </ThreeCanvas>
    </div>
  );
};
