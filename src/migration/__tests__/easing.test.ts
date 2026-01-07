import { describe, it, expect } from 'vitest';
import { EasingMapper } from '../easing';

describe('EasingMapper', () => {
  describe('CSS Easing Mapping', () => {
    it('should map linear easing', () => {
      const easing = EasingMapper.mapCSS('linear');
      expect(easing(0)).toBe(0);
      expect(easing(1)).toBe(1);
    });

    it('should map ease', () => {
      const easing = EasingMapper.mapCSS('ease');
      expect(typeof easing).toBe('function');
    });

    it('should map ease-in', () => {
      const easing = EasingMapper.mapCSS('ease-in');
      expect(typeof easing).toBe('function');
    });

    it('should map ease-out', () => {
      const easing = EasingMapper.mapCSS('ease-out');
      expect(typeof easing).toBe('function');
    });

    it('should map ease-in-out', () => {
      const easing = EasingMapper.mapCSS('ease-in-out');
      expect(typeof easing).toBe('function');
    });

    it('should map cubic-bezier to Remotion easing', () => {
      const easing = EasingMapper.mapCSS('cubic-bezier(0.4, 0, 0.2, 1)');
      expect(typeof easing).toBe('function');
    });

    it('should fallback to easeInOut for unknown easing', () => {
      const easing = EasingMapper.mapCSS('unknown-easing');
      expect(typeof easing).toBe('function');
    });
  });

  describe('Framer Motion Easing Mapping', () => {
    it('should map easeIn', () => {
      const easing = EasingMapper.mapFramerMotion('easeIn');
      expect(typeof easing).toBe('function');
    });

    it('should map easeOut', () => {
      const easing = EasingMapper.mapFramerMotion('easeOut');
      expect(typeof easing).toBe('function');
    });

    it('should map easeInOut', () => {
      const easing = EasingMapper.mapFramerMotion('easeInOut');
      expect(typeof easing).toBe('function');
    });

    it('should map circIn', () => {
      const easing = EasingMapper.mapFramerMotion('circIn');
      expect(typeof easing).toBe('function');
    });

    it('should map circOut', () => {
      const easing = EasingMapper.mapFramerMotion('circOut');
      expect(typeof easing).toBe('function');
    });

    it('should map circInOut', () => {
      const easing = EasingMapper.mapFramerMotion('circInOut');
      expect(typeof easing).toBe('function');
    });

    it('should map backIn', () => {
      const easing = EasingMapper.mapFramerMotion('backIn');
      expect(typeof easing).toBe('function');
    });

    it('should map backOut', () => {
      const easing = EasingMapper.mapFramerMotion('backOut');
      expect(typeof easing).toBe('function');
    });

    it('should map backInOut', () => {
      const easing = EasingMapper.mapFramerMotion('backInOut');
      expect(typeof easing).toBe('function');
    });

    it('should map anticipate', () => {
      const easing = EasingMapper.mapFramerMotion('anticipate');
      expect(typeof easing).toBe('function');
    });

    it('should fallback to easeInOut for unknown easing', () => {
      const easing = EasingMapper.mapFramerMotion('unknown-easing');
      expect(typeof easing).toBe('function');
    });
  });

  describe('GSAP Easing Mapping', () => {
    it('should map none (linear)', () => {
      const easing = EasingMapper.mapGSAP('none');
      expect(easing(0)).toBe(0);
      expect(easing(1)).toBe(1);
    });

    it('should map power1.in', () => {
      const easing = EasingMapper.mapGSAP('power1.in');
      expect(typeof easing).toBe('function');
    });

    it('should map power1.out', () => {
      const easing = EasingMapper.mapGSAP('power1.out');
      expect(typeof easing).toBe('function');
    });

    it('should map power1.inOut', () => {
      const easing = EasingMapper.mapGSAP('power1.inOut');
      expect(typeof easing).toBe('function');
    });

    it('should map power2.in', () => {
      const easing = EasingMapper.mapGSAP('power2.in');
      expect(typeof easing).toBe('function');
    });

    it('should map power2.out', () => {
      const easing = EasingMapper.mapGSAP('power2.out');
      expect(typeof easing).toBe('function');
    });

    it('should map power2.inOut', () => {
      const easing = EasingMapper.mapGSAP('power2.inOut');
      expect(typeof easing).toBe('function');
    });

    it('should map power3.in', () => {
      const easing = EasingMapper.mapGSAP('power3.in');
      expect(typeof easing).toBe('function');
    });

    it('should map power3.out', () => {
      const easing = EasingMapper.mapGSAP('power3.out');
      expect(typeof easing).toBe('function');
    });

    it('should map power3.inOut', () => {
      const easing = EasingMapper.mapGSAP('power3.inOut');
      expect(typeof easing).toBe('function');
    });

    it('should map power4.in', () => {
      const easing = EasingMapper.mapGSAP('power4.in');
      expect(typeof easing).toBe('function');
    });

    it('should map power4.out', () => {
      const easing = EasingMapper.mapGSAP('power4.out');
      expect(typeof easing).toBe('function');
    });

    it('should map power4.inOut', () => {
      const easing = EasingMapper.mapGSAP('power4.inOut');
      expect(typeof easing).toBe('function');
    });

    it('should map sine.in', () => {
      const easing = EasingMapper.mapGSAP('sine.in');
      expect(typeof easing).toBe('function');
    });

    it('should map sine.out', () => {
      const easing = EasingMapper.mapGSAP('sine.out');
      expect(typeof easing).toBe('function');
    });

    it('should map sine.inOut', () => {
      const easing = EasingMapper.mapGSAP('sine.inOut');
      expect(typeof easing).toBe('function');
    });

    it('should map circ.in', () => {
      const easing = EasingMapper.mapGSAP('circ.in');
      expect(typeof easing).toBe('function');
    });

    it('should map circ.out', () => {
      const easing = EasingMapper.mapGSAP('circ.out');
      expect(typeof easing).toBe('function');
    });

    it('should map circ.inOut', () => {
      const easing = EasingMapper.mapGSAP('circ.inOut');
      expect(typeof easing).toBe('function');
    });

    it('should map back.in', () => {
      const easing = EasingMapper.mapGSAP('back.in');
      expect(typeof easing).toBe('function');
    });

    it('should map back.out', () => {
      const easing = EasingMapper.mapGSAP('back.out');
      expect(typeof easing).toBe('function');
    });

    it('should map back.inOut', () => {
      const easing = EasingMapper.mapGSAP('back.inOut');
      expect(typeof easing).toBe('function');
    });

    it('should fallback to easeInOut for unknown easing', () => {
      const easing = EasingMapper.mapGSAP('unknown-easing');
      expect(typeof easing).toBe('function');
    });
  });

  describe('React Spring Easing Mapping', () => {
    it('should map linear', () => {
      const easing = EasingMapper.mapReactSpring('linear');
      expect(easing(0)).toBe(0);
      expect(easing(1)).toBe(1);
    });

    it('should map easeIn', () => {
      const easing = EasingMapper.mapReactSpring('easeIn');
      expect(typeof easing).toBe('function');
    });

    it('should map easeOut', () => {
      const easing = EasingMapper.mapReactSpring('easeOut');
      expect(typeof easing).toBe('function');
    });

    it('should map easeInOut', () => {
      const easing = EasingMapper.mapReactSpring('easeInOut');
      expect(typeof easing).toBe('function');
    });

    it('should fallback to easeInOut for unknown easing', () => {
      const easing = EasingMapper.mapReactSpring('unknown-easing');
      expect(typeof easing).toBe('function');
    });
  });

  describe('Generic Map Function', () => {
    it('should map CSS easing correctly', () => {
      const easing = EasingMapper.map('ease-in-out', 'css');
      expect(typeof easing).toBe('function');
    });

    it('should map Framer Motion easing correctly', () => {
      const easing = EasingMapper.map('easeInOut', 'framer-motion');
      expect(typeof easing).toBe('function');
    });

    it('should map GSAP easing correctly', () => {
      const easing = EasingMapper.map('power1.inOut', 'gsap');
      expect(typeof easing).toBe('function');
    });

    it('should map React Spring easing correctly', () => {
      const easing = EasingMapper.map('easeInOut', 'react-spring');
      expect(typeof easing).toBe('function');
    });

    it('should fallback to easeInOut for unknown library', () => {
      const easing = EasingMapper.map('easeInOut', 'unknown-library');
      expect(typeof easing).toBe('function');
    });
  });

  describe('Easing Function Name Generation', () => {
    it('should return linear for linear', () => {
      const name = EasingMapper.getEasingFunctionName('linear');
      expect(name).toBe('linear');
    });

    it('should return easeIn for ease-in', () => {
      const name = EasingMapper.getEasingFunctionName('ease-in');
      expect(name).toBe('easeIn');
    });

    it('should return easeOut for ease-out', () => {
      const name = EasingMapper.getEasingFunctionName('ease-out');
      expect(name).toBe('easeOut');
    });

    it('should return easeInOut for ease-in-out', () => {
      const name = EasingMapper.getEasingFunctionName('ease-in-out');
      expect(name).toBe('easeInOut');
    });

    it('should return easeInOut for ease', () => {
      const name = EasingMapper.getEasingFunctionName('ease');
      expect(name).toBe('easeInOut');
    });

    it('should return circIn for circIn', () => {
      const name = EasingMapper.getEasingFunctionName('circIn');
      expect(name).toBe('circIn');
    });

    it('should return circOut for circOut', () => {
      const name = EasingMapper.getEasingFunctionName('circOut');
      expect(name).toBe('circOut');
    });

    it('should return circInOut for circInOut', () => {
      const name = EasingMapper.getEasingFunctionName('circInOut');
      expect(name).toBe('circInOut');
    });

    it('should return backIn for backIn', () => {
      const name = EasingMapper.getEasingFunctionName('backIn');
      expect(name).toBe('backIn');
    });

    it('should return backOut for backOut', () => {
      const name = EasingMapper.getEasingFunctionName('backOut');
      expect(name).toBe('backOut');
    });

    it('should return backInOut for backInOut', () => {
      const name = EasingMapper.getEasingFunctionName('backInOut');
      expect(name).toBe('backInOut');
    });

    it('should return easeInOut for unknown easing', () => {
      const name = EasingMapper.getEasingFunctionName('unknown');
      expect(name).toBe('easeInOut');
    });
  });

  describe('Easing Code Generation', () => {
    it('should generate code for linear easing', () => {
      const code = EasingMapper.generateEasingCode('linear', 'css');
      expect(code).toBe('{ easing: linear }');
    });

    it('should generate code for easeIn easing', () => {
      const code = EasingMapper.generateEasingCode('easeIn', 'framer-motion');
      expect(code).toBe('{ easing: easeIn }');
    });

    it('should generate code for easeInOut easing', () => {
      const code = EasingMapper.generateEasingCode('easeInOut', 'gsap');
      expect(code).toBe('{ easing: easeInOut }');
    });

    it('should generate code for circOut easing', () => {
      const code = EasingMapper.generateEasingCode('circOut', 'framer-motion');
      expect(code).toBe('{ easing: circOut }');
    });
  });
});
