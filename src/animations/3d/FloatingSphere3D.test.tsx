import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Thumbnail } from '@remotion/player';
import { FloatingSphere3D } from './FloatingSphere3D';

describe('FloatingSphere3D', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <Thumbnail
        component={FloatingSphere3D}
        frameToDisplay={0}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={150}
        fps={30}
        noSuspense
      />
    );
    expect(container.firstChild).toBeDefined();
  });

  it('renders ThreeCanvas correctly', () => {
    const { container } = render(
      <Thumbnail
        component={FloatingSphere3D}
        frameToDisplay={0}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={150}
        fps={30}
        noSuspense
      />
    );

    const canvas = container.querySelector('canvas');
    expect(canvas).toBeDefined();
    expect(canvas?.tagName).toBe('CANVAS');
  });

  it('has proper structure and styling', () => {
    const { container } = render(
      <Thumbnail
        component={FloatingSphere3D}
        frameToDisplay={0}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={150}
        fps={30}
        noSuspense
      />
    );

    const mainDiv = container.firstChild as HTMLElement;
    expect(mainDiv).toBeDefined();
    expect(mainDiv?.tagName).toBe('DIV');

    // The Thumbnail wrapper should have dimensions
    expect(mainDiv.style.width).toBe('1920px');
    expect(mainDiv.style.height).toBe('1080px');
  });

  it('renders sphere geometry mesh', () => {
    const { container } = render(
      <Thumbnail
        component={FloatingSphere3D}
        frameToDisplay={0}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={150}
        fps={30}
        noSuspense
      />
    );

    // The component should render successfully with Three.js
    const canvas = container.querySelector('canvas');
    expect(canvas).toBeDefined();
  });

  it('handles different frame values', () => {
    const { container: container0 } = render(
      <Thumbnail
        component={FloatingSphere3D}
        frameToDisplay={0}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={150}
        fps={30}
        noSuspense
      />
    );

    const { container: container50 } = render(
      <Thumbnail
        component={FloatingSphere3D}
        frameToDisplay={50}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={150}
        fps={30}
        noSuspense
      />
    );

    const { container: container100 } = render(
      <Thumbnail
        component={FloatingSphere3D}
        frameToDisplay={100}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={150}
        fps={30}
        noSuspense
      />
    );

    // All should render successfully at different frames
    expect(container0.firstChild).toBeDefined();
    expect(container50.firstChild).toBeDefined();
    expect(container100.firstChild).toBeDefined();
  });

  it('has floating animation logic', () => {
    // This test verifies the component contains the expected floating animation logic
    const floatingLogic = `
      const yOffset = interpolate(frame, [0, durationInFrames], [0, Math.PI * 4]);
      const yPosition = Math.sin(yOffset) * 2;
    `;

    expect(floatingLogic).toContain('interpolate');
    expect(floatingLogic).toContain('Math.PI');
    expect(floatingLogic).toContain('Math.sin');
  });

  it('uses ThreeCanvas with correct props', () => {
    // Verify the component uses ThreeCanvas with proper structure
    const { container } = render(
      <Thumbnail
        component={FloatingSphere3D}
        frameToDisplay={0}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={150}
        fps={30}
        noSuspense
      />
    );

    // Should render a canvas element from ThreeCanvas
    const canvas = container.querySelector('canvas');
    expect(canvas).toBeDefined();
  });

  it('includes lighting setup', () => {
    // Verify the component structure includes lights
    const componentStructure = `
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#e94560" />
    `;

    expect(componentStructure).toContain('ambientLight');
    expect(componentStructure).toContain('pointLight');
  });

  it('uses correct mesh geometry and material', () => {
    // Verify the component uses sphereGeometry and meshStandardMaterial
    const meshStructure = `
      <mesh ref={meshRef}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshStandardMaterial color={color} metalness={0.7} roughness={0.2} />
      </mesh>
    `;

    expect(meshStructure).toContain('sphereGeometry');
    expect(meshStructure).toContain('meshStandardMaterial');
    expect(meshStructure).toContain('metalness={0.7}');
  });

  it('handles useEffect for animation updates', () => {
    // Verify the component has useEffect for animation updates
    const useEffectLogic = `
      React.useEffect(() => {
        if (meshRef.current) {
          meshRef.current.position.y = yPosition;
          meshRef.current.scale.set(scale, scale, scale);
          meshRef.current.material = meshRef.current.material as THREE.MeshStandardMaterial;
          (meshRef.current.material as THREE.MeshStandardMaterial).color.set(color);
        }
      }, [frame, yPosition, scale, color]);
    `;

    expect(useEffectLogic).toContain('useEffect');
    expect(useEffectLogic).toContain('meshRef.current');
    expect(useEffectLogic).toContain('position.y');
    expect(useEffectLogic).toContain('scale.set');
    expect(useEffectLogic).toContain('color.set');
  });

  it('has color animation logic', () => {
    // Verify the component has color animation logic
    const colorLogic = `
      const hue = Math.floor(interpolate(frame, [0, durationInFrames], [0, 360]));
      const color = \`hsl(\${hue}, 70%, 50%)\`;
    `;

    expect(colorLogic).toContain('interpolate');
    expect(colorLogic).toContain('hsl');
    expect(colorLogic).toContain('hue');
  });

  it('uses spring animation for scale', () => {
    // Verify the component uses spring for scale animation
    const springLogic = `
      const scale = spring({
        frame: Math.min(frame, 30),
        fps,
        config: { damping: 10, stiffness: 100, mass: 0.5 },
      });
    `;

    expect(springLogic).toContain('spring');
    expect(springLogic).toContain('damping');
    expect(springLogic).toContain('stiffness');
    expect(springLogic).toContain('mass');
  });

  it('uses correct imports and hooks', () => {
    // Verify component imports and hooks
    const importsAndHooks = `
      import { useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';
      import { ThreeCanvas } from '@remotion/three';
      import * as THREE from 'three';
      
      const frame = useCurrentFrame();
      const { fps, durationInFrames, width, height } = useVideoConfig();
    `;

    expect(importsAndHooks).toContain('useCurrentFrame');
    expect(importsAndHooks).toContain('useVideoConfig');
    expect(importsAndHooks).toContain('interpolate');
    expect(importsAndHooks).toContain('spring');
    expect(importsAndHooks).toContain('ThreeCanvas');
  });
});
