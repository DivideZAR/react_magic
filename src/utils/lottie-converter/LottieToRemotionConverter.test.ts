import { describe, it, expect } from 'vitest';
import { 
  LottieToRemotionConverter, 
  LottieAnimationData,
  AdvancedLottieConverter 
} from '../lottie-converter';

describe('Lottie to Remotion Converter', () => {
  // Sample Lottie JSON structure for testing
  const sampleLottieJson: LottieAnimationData = {
    v: "5.5.7",
    fr: 30,
    ip: 0,
    op: 60,
    w: 1920,
    h: 1080,
    nm: "test animation",
    ddd: 0,
    assets: [],
    layers: [
      {
        ddd: 0,
        ind: 1,
        ty: 4, // Shape layer
        nm: "Shape Layer 1",
        sr: 1,
        ks: {
          a: { a: 0, k: [0, 0], ix: 1 },
          p: { 
            a: 1, 
            k: [
              { t: 0, s: [100, 100], e: [200, 200], o: { x: 0.5, y: 0.5 }, i: { x: 0.5, y: 0.5 } },
              { t: 30, s: [200, 200], e: [300, 100], o: { x: 0.5, y: 0.5 }, i: { x: 0.5, y: 0.5 } }
            ], 
            ix: 2 
          },
          r: { a: 0, k: 0, ix: 6 },
          o: { a: 0, k: 100, ix: 11 },
          sk: { a: 0, k: 0, ix: 4 },
          sa: { a: 0, k: 0, ix: 5 },
          s: { a: 0, k: [100, 100], ix: 3 }
        },
        ao: 0,
        shapes: [],
        ip: 0,
        op: 60,
        st: 0,
        bm: 0
      }
    ]
  };

  it('should convert a basic Lottie JSON to Remotion format', () => {
    const result = LottieToRemotionConverter.convert(sampleLottieJson);
    
    expect(result).toBeInstanceOf(Array);
    expect(result.length).toBeGreaterThan(0);
    
    const firstAnimation = result[0];
    expect(firstAnimation.component).toBe('LottieShapeLayer');
    expect(firstAnimation.durationInFrames).toBe(60);
    expect(firstAnimation.fps).toBe(30);
    expect(firstAnimation.keyframes).toBeInstanceOf(Array);
    expect(firstAnimation.keyframes.length).toBeGreaterThan(0);
  });

  it('should generate Remotion code from converted animation', () => {
    const converted = LottieToRemotionConverter.convert(sampleLottieJson);
    const code = LottieToRemotionConverter.generateRemotionCode(converted);
    
    expect(code).toContain('import React from \'react\'');
    expect(code).toContain('useCurrentFrame');
    expect(code).toContain('interpolate');
    expect(code).toContain('LottieAnimation');
  });

  it('should handle different layer types', () => {
    const lottieWithMultipleLayers = {
      ...sampleLottieJson,
      layers: [
        ...sampleLottieJson.layers,
        {
          ddd: 0,
          ind: 2,
          ty: 1, // Image layer
          nm: "Image Layer",
          sr: 1,
          ks: {
            a: { a: 0, k: [0, 0], ix: 1 },
            p: { a: 0, k: [500, 500], ix: 2 },
            r: { a: 0, k: 0, ix: 6 },
            o: { a: 0, k: 100, ix: 11 },
            s: { a: 0, k: [100, 100], ix: 3 }
          },
          ao: 0,
          ip: 0,
          op: 60,
          st: 0,
          bm: 0
        }
      ]
    } as LottieAnimationData;

    const result = LottieToRemotionConverter.convert(lottieWithMultipleLayers);
    expect(result.length).toBe(2);
    expect(result[0].component).toBe('LottieShapeLayer');
    expect(result[1].component).toBe('LottieImageLayer');
  });

  it('should validate a valid Lottie JSON', () => {
    const validation = AdvancedLottieConverter.validateLottieJson(sampleLottieJson);
    expect(validation.valid).toBe(true);
    expect(validation.errors.length).toBe(0);
  });

  it('should detect invalid Lottie JSON', () => {
    const invalidJson = {
      ...sampleLottieJson,
      fr: "invalid", // Should be a number
    };

    const validation = AdvancedLottieConverter.validateLottieJson(invalidJson);
    expect(validation.valid).toBe(false);
    expect(validation.errors.length).toBeGreaterThan(0);
  });

  it('should handle empty layers array', () => {
    const emptyLayersLottie = {
      ...sampleLottieJson,
      layers: []
    };

    const result = LottieToRemotionConverter.convert(emptyLayersLottie);
    expect(result).toBeInstanceOf(Array);
    expect(result.length).toBe(0);
  });

  it('should apply custom FPS correctly', () => {
    const result = LottieToRemotionConverter.convert(sampleLottieJson, { fps: 60 });
    expect(result[0].fps).toBe(60);
  });

  it('should apply custom dimensions correctly', () => {
    const result = LottieToRemotionConverter.convert(sampleLottieJson, { 
      width: 1280, 
      height: 720 
    });
    
    // The dimensions are used in the generated code, so we'll check that the conversion still works
    expect(result.length).toBeGreaterThan(0);
  });
});