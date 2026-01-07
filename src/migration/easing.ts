import type { EasingFunction } from './types';

const linear = (t: number): number => t;

const easeIn = (t: number): number => t * t;

const easeOut = (t: number): number => t * (2 - t);

const easeInOut = (t: number): number => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

const circIn = (t: number): number => -(Math.sqrt(1 - t * t) - 1);

const circOut = (t: number): number => Math.sqrt(1 - (t - 1) * (t - 1));

const circInOut = (t: number): number => t < 0.5
  ? -0.5 * (Math.sqrt(1 - 4 * t * t) - 1)
  : 0.5 * (Math.sqrt(1 - Math.pow(-2 * t + 2, 2)) + 1);

const backIn = (t: number): number => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return c3 * t * t * t - c1 * t * t;
};

const backOut = (t: number): number => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const backInOut = (t: number): number => {
  const c1 = 1.70158;
  const c2 = c1 * 1.525;
  return t < 0.5
    ? (Math.pow(2 * t, 2) * ((c2 + 1) * 2 * t - c2)) / 2
    : (Math.pow(2 * t - 2, 2) * ((c2 + 1) * (t * 2 - 2) + c2) + 2) / 2;
};

const CSS_TO_REMOTION: Record<string, (t: number) => number> = {
  'linear': linear,
  'ease': easeInOut,
  'ease-in': easeIn,
  'ease-out': easeOut,
  'ease-in-out': easeInOut,
  'cubic-bezier(0.4, 0, 0.2, 1)': easeInOut,
  'cubic-bezier(0.25, 0.46, 0.45, 0.94)': easeIn,
  'cubic-bezier(0.55, 0.055, 0.675, 0.19)': easeOut,
};

const FRAMER_MOTION_TO_REMOTION: Record<string, (t: number) => number> = {
  'linear': linear,
  'easeIn': easeIn,
  'easeOut': easeOut,
  'easeInOut': easeInOut,
  'circIn': circIn,
  'circOut': circOut,
  'circInOut': circInOut,
  'backIn': backIn,
  'backOut': backOut,
  'backInOut': backInOut,
  'anticipate': backIn,
};

const GSAP_TO_REMOTION: Record<string, (t: number) => number> = {
  'none': linear,
  'power1.in': easeIn,
  'power1.out': easeOut,
  'power1.inOut': easeInOut,
  'power2.in': easeIn,
  'power2.out': easeOut,
  'power2.inOut': easeInOut,
  'power3.in': easeIn,
  'power3.out': easeOut,
  'power3.inOut': easeInOut,
  'power4.in': easeIn,
  'power4.out': easeOut,
  'power4.inOut': easeInOut,
  'sine.in': easeIn,
  'sine.out': easeOut,
  'sine.inOut': easeInOut,
  'circ.in': circIn,
  'circ.out': circOut,
  'circ.inOut': circInOut,
  'back.in': backIn,
  'back.out': backOut,
  'back.inOut': backInOut,
};

const REACT_SPRING_TO_REMOTION: Record<string, (t: number) => number> = {
  'linear': linear,
  'easeIn': easeIn,
  'easeOut': easeOut,
  'easeInOut': easeInOut,
};

export class EasingMapper {
  static mapCSS(cssEasing: string): (t: number) => number {
    const normalized = cssEasing.toLowerCase().replace(/\s+/g, '-');
    return (
      CSS_TO_REMOTION[normalized] ||
      CSS_TO_REMOTION[cssEasing] ||
      easeInOut
    );
  }

  static mapFramerMotion(motionEasing: string): (t: number) => number {
    return FRAMER_MOTION_TO_REMOTION[motionEasing] || easeInOut;
  }

  static mapGSAP(gsapEasing: string): (t: number) => number {
    return GSAP_TO_REMOTION[gsapEasing] || easeInOut;
  }

  static mapReactSpring(springEasing: string): (t: number) => number {
    return REACT_SPRING_TO_REMOTION[springEasing] || easeInOut;
  }

  static map(
    easing: string,
    library: string
  ): (t: number) => number {
    switch (library) {
      case 'css':
        return this.mapCSS(easing);
      case 'framer-motion':
        return this.mapFramerMotion(easing);
      case 'gsap':
        return this.mapGSAP(easing);
      case 'react-spring':
        return this.mapReactSpring(easing);
      default:
        return easeInOut;
    }
  }

  static getEasingFunctionName(easing: EasingFunction | string): string {
    const easingMap: Record<string, string> = {
      'linear': 'linear',
      'ease': 'easeInOut',
      'ease-in': 'easeIn',
      'ease-out': 'easeOut',
      'ease-in-out': 'easeInOut',
      'easeIn': 'easeIn',
      'easeOut': 'easeOut',
      'easeInOut': 'easeInOut',
      'circIn': 'circIn',
      'circOut': 'circOut',
      'circInOut': 'circInOut',
      'backIn': 'backIn',
      'backOut': 'backOut',
      'backInOut': 'backInOut',
    };

    return easingMap[easing as string] || 'easeInOut';
  }

  static generateEasingCode(
    easing: string,
    library: string
  ): string {
    const easingFn = this.getEasingFunctionName(easing);
    return `{ easing: ${easingFn} }`;
  }
}
