import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { 
  EffectComposerPipeline, 
  SceneEffectManager,
  getEffectPreset,
  EffectPreset
} from '../effects';

// Mock the Three.js and postprocessing dependencies
vi.mock('@react-three/fiber', async () => {
  const actual = await import('@react-three/fiber');
  return {
    ...actual,
    extend: vi.fn(),
    useFrame: vi.fn(),
  };
});

vi.mock('@react-three/postprocessing', () => ({
  EffectComposer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Bloom: () => <div>Bloom Effect</div>,
  DepthOfField: () => <div>Depth of Field Effect</div>,
  ChromaticAberration: () => <div>Chromatic Aberration Effect</div>,
}));

vi.mock('postprocessing', () => ({
  BlendFunction: {
    ADD: 'ADD',
    NORMAL: 'NORMAL',
  },
}));

vi.mock('three', async () => {
  const actual = await import('three');
  return {
    ...actual,
    Vector2: vi.fn().mockImplementation((x, y) => ({ x, y })),
  };
});

vi.mock('remotion', () => ({
  useCurrentFrame: () => 0,
  useVideoConfig: () => ({ fps: 30, durationInFrames: 300 }),
}));

describe('Effect Composer Pipeline', () => {
  it('renders without crashing', () => {
    const { getByText } = render(
      <EffectComposerPipeline>
        <div>Test Content</div>
      </EffectComposerPipeline>
    );
    
    expect(getByText('Test Content')).toBeInTheDocument();
  });

  it('renders with all effects disabled by default', () => {
    const { container } = render(
      <EffectComposerPipeline>
        <div>Test Content</div>
      </EffectComposerPipeline>
    );
    
    // Should render the children but not necessarily the effects since they're mocked
    expect(container.firstChild).toBeTruthy();
  });

  it('renders with bloom effect when enabled', () => {
    const { getByText } = render(
      <EffectComposerPipeline
        bloom={{ enabled: true, intensity: 1.0 }}
      >
        <div>Test Content</div>
      </EffectComposerPipeline>
    );
    
    expect(getByText('Test Content')).toBeInTheDocument();
  });

  it('renders with depth of field effect when enabled', () => {
    const { getByText } = render(
      <EffectComposerPipeline
        depthOfField={{ enabled: true, focusDistance: 0.5 }}
      >
        <div>Test Content</div>
      </EffectComposerPipeline>
    );
    
    expect(getByText('Test Content')).toBeInTheDocument();
  });

  it('renders with chromatic aberration effect when enabled', () => {
    const { getByText } = render(
      <EffectComposerPipeline
        chromaticAberration={{ enabled: true, aberrationOffset: 0.01 }}
      >
        <div>Test Content</div>
      </EffectComposerPipeline>
    );
    
    expect(getByText('Test Content')).toBeInTheDocument();
  });

  describe('SceneEffectManager', () => {
    it('renders with preset', () => {
      const { getByText } = render(
        <SceneEffectManager preset="cinematic">
          <div>Test Content</div>
        </SceneEffectManager>
      );
      
      expect(getByText('Test Content')).toBeInTheDocument();
    });

    it('renders with custom effects', () => {
      const { getByText } = render(
        <SceneEffectManager
          customEffects={{
            bloom: { enabled: true, intensity: 1.0 },
            depthOfField: { enabled: false },
            chromaticAberration: { enabled: false }
          }}
        >
          <div>Test Content</div>
        </SceneEffectManager>
      );
      
      expect(getByText('Test Content')).toBeInTheDocument();
    });
  });

  describe('Effect Presets', () => {
    it('returns cinematic preset', () => {
      const preset = getEffectPreset('cinematic');
      expect(preset.bloom).toBeDefined();
      expect(preset.depthOfField).toBeDefined();
      expect(preset.chromaticAberration).toBeDefined();
    });

    it('returns dreamy preset', () => {
      const preset = getEffectPreset('dreamy');
      expect(preset.bloom).toBeDefined();
      expect(preset.depthOfField).toBeDefined();
      expect(preset.chromaticAberration).toBeDefined();
    });

    it('returns neon preset', () => {
      const preset = getEffectPreset('neon');
      expect(preset.bloom).toBeDefined();
      expect(preset.chromaticAberration).toBeDefined();
      // Neon preset should not have depth of field
      expect(preset.depthOfField?.enabled).toBe(false);
    });

    it('returns all supported presets', () => {
      const presets: EffectPreset[] = [
        'cinematic', 'dreamy', 'vintage', 'neon', 
        'depth-focus', 'chromatic-pulse', 'subtle-bloom', 'dramatic'
      ];
      
      presets.forEach(preset => {
        const config = getEffectPreset(preset);
        expect(config).toBeDefined();
        expect(config.bloom).toBeDefined();
        expect(config.depthOfField).toBeDefined();
        expect(config.chromaticAberration).toBeDefined();
      });
    });
  });
});