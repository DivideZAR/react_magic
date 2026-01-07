import type {
  ParsedAnimation,
  AnimationType,
  TransformationResult,
} from './types';
import { EasingMapper } from './easing';

export class AnimationConverter {
  private fps: number;

  constructor(fps: number = 30) {
    this.fps = fps;
  }

  convert(animations: ParsedAnimation[]): TransformationResult {
    if (animations.length === 0) {
      return {
        originalCode: '',
        transformedCode: '',
        changes: [],
        warnings: [],
      };
    }

    const changes: string[] = [];
    const warnings: string[] = [];
    let code = '';

    animations.forEach((animation, index) => {
      const result = this.convertSingleAnimation(animation, index);
      code += result.code;
      changes.push(...result.changes);
      warnings.push(...result.warnings);
    });

    return {
      originalCode: code,
      transformedCode: code,
      changes,
      warnings,
    };
  }

  private convertSingleAnimation(
    animation: ParsedAnimation,
    index: number
  ): { code: string; changes: string[]; warnings: string[] } {
    const changes: string[] = [];
    const warnings: string[] = [];
    let code = '';

    const frameCount = Math.floor(
      (animation.config.duration / 1000) * this.fps
    );
    const delayFrames = Math.floor(
      ((animation.config.delay || 0) / 1000) * this.fps
    );

    const easing = EasingMapper.map(
      animation.config.easing as string,
      animation.library
    );
    const easingCode = EasingMapper.generateEasingCode(
      animation.config.easing as string,
      animation.library
    );

    switch (animation.type) {
      case 'fade':
        code = this.convertFadeAnimation(
          animation,
          frameCount,
          delayFrames,
          easingCode
        );
        changes.push(
          `Converted fade animation for ${animation.target} to Remotion interpolate()`
        );
        break;

      case 'slide':
        code = this.convertSlideAnimation(
          animation,
          frameCount,
          delayFrames,
          easingCode
        );
        changes.push(
          `Converted slide animation for ${animation.target} to Remotion interpolate()`
        );
        break;

      case 'scale':
        code = this.convertScaleAnimation(
          animation,
          frameCount,
          delayFrames,
          easingCode
        );
        changes.push(
          `Converted scale animation for ${animation.target} to Remotion interpolate()`
        );
        break;

      case 'rotate':
        code = this.convertRotateAnimation(
          animation,
          frameCount,
          delayFrames,
          easingCode
        );
        changes.push(
          `Converted rotate animation for ${animation.target} to Remotion interpolate()`
        );
        break;

      case 'keyframe':
        code = this.convertKeyframeAnimation(
          animation,
          frameCount,
          delayFrames
        );
        changes.push(
          `Converted keyframe animation for ${animation.target} to Remotion interpolate()`
        );
        warnings.push(
          `Keyframe animation converted. Verify the interpolation points.`
        );
        break;

      case 'custom':
        code = this.convertCustomAnimation(
          animation,
          frameCount,
          delayFrames,
          easingCode
        );
        changes.push(
          `Converted custom animation for ${animation.target} to Remotion`
        );
        warnings.push(
          `Custom animation converted. Manual review recommended.`
        );
        break;

      default:
        warnings.push(
          `Unsupported animation type: ${animation.type} for ${animation.target}`
        );
    }

    return { code, changes, warnings };
  }

  private convertFadeAnimation(
    animation: ParsedAnimation,
    frameCount: number,
    delayFrames: number,
    easingCode: string
  ): string {
    const opacityProp = animation.properties.find((p) => p.name === 'opacity');
    const fromValue = animation.library === 'framer-motion' ? 0 : 1;
    const toValue = opacityProp?.value as number;

    return `const frame = useCurrentFrame();
const opacity = interpolate(frame, [${delayFrames}, ${delayFrames + frameCount}], [${fromValue}, ${toValue}], ${easingCode});
`;
  }

  private convertSlideAnimation(
    animation: ParsedAnimation,
    frameCount: number,
    delayFrames: number,
    easingCode: string
  ): string {
    const xProp = animation.properties.find((p) => p.name === 'x');
    const yProp = animation.properties.find((p) => p.name === 'y');

    let code = `const frame = useCurrentFrame();
`;

    if (xProp) {
      const fromValue = animation.library === 'framer-motion' ? 0 : 100;
      const toValue = xProp.value as number;
      code += `const x = interpolate(frame, [${delayFrames}, ${delayFrames + frameCount}], [${fromValue}, ${toValue}], ${easingCode});\n`;
    }

    if (yProp) {
      const fromValue = animation.library === 'framer-motion' ? 0 : 100;
      const toValue = yProp.value as number;
      code += `const y = interpolate(frame, [${delayFrames}, ${delayFrames + frameCount}], [${fromValue}, ${toValue}], ${easingCode});\n`;
    }

    code += `const transform = \`\${x !== undefined ? 'translateX(' + x + 'px)' : ''} \${y !== undefined ? 'translateY(' + y + 'px)' : ''}\`.trim();
`;

    return code;
  }

  private convertScaleAnimation(
    animation: ParsedAnimation,
    frameCount: number,
    delayFrames: number,
    easingCode: string
  ): string {
    const scaleProp = animation.properties.find((p) => p.name === 'scale');
    const fromValue = animation.library === 'framer-motion' ? 1 : 0;
    const toValue = scaleProp?.value as number;

    return `const frame = useCurrentFrame();
const scale = interpolate(frame, [${delayFrames}, ${delayFrames + frameCount}], [${fromValue}, ${toValue}], ${easingCode});
const transform = \`scale(\${scale})\`;
`;
  }

  private convertRotateAnimation(
    animation: ParsedAnimation,
    frameCount: number,
    delayFrames: number,
    easingCode: string
  ): string {
    const rotateProp = animation.properties.find(
      (p) => p.name === 'rotate' || p.name === 'rotation'
    );
    const fromValue = animation.library === 'framer-motion' ? 0 : 360;
    const toValue = rotateProp?.value as number;

    return `const frame = useCurrentFrame();
const rotation = interpolate(frame, [${delayFrames}, ${delayFrames + frameCount}], [${fromValue}, ${toValue}], ${easingCode});
const transform = \`rotate(\${rotation}deg)\`;
`;
  }

  private convertKeyframeAnimation(
    animation: ParsedAnimation,
    frameCount: number,
    delayFrames: number
  ): string {
    const keyframes = animation.keyframes;
    if (!keyframes || keyframes.length === 0) {
      return this.convertCustomAnimation(
        animation,
        frameCount,
        delayFrames,
        '{ easing: easeInOut }'
      );
    }

    const inputRange: number[] = [];
    const outputRange: (string | number)[] = [];

    keyframes.forEach((kf) => {
      const frame = delayFrames + Math.floor(kf.offset * frameCount);
      inputRange.push(frame);
      Object.keys(kf.properties).forEach((key) => {
        const value = kf.properties[key];
        if (key === 'opacity') {
          outputRange.push(value as number);
        } else if (key === 'transform') {
          outputRange.push(`translateX(${value}px)`);
        }
      });
    });

    const prop = animation.properties[0];
    if (prop.name === 'opacity') {
      return `const frame = useCurrentFrame();
const value = interpolate(frame, [${inputRange.join(', ')}], [${outputRange.join(', ')}], { extrapolateRight: 'clamp' });
`;
    }

    return `const frame = useCurrentFrame();
const value = interpolate(frame, [${inputRange.join(', ')}], [${outputRange.join(', ')}], { extrapolateRight: 'clamp' });
`;
  }

  private convertCustomAnimation(
    animation: ParsedAnimation,
    frameCount: number,
    delayFrames: number,
    easingCode: string
  ): string {
    let code = `const frame = useCurrentFrame();
`;
    const inputRange = `[${delayFrames}, ${delayFrames + frameCount}]`;

    animation.properties.forEach((prop, index) => {
      const outputValue = typeof prop.value === 'number' ? prop.value : `"${prop.value}"`;
      const outputRange = `[0, ${outputValue}]`;
      code += `const ${prop.name} = interpolate(frame, ${inputRange}, ${outputRange}, ${easingCode});\n`;
    });

    return code;
  }

  generateImportStatements(animations: ParsedAnimation[]): string {
    const imports = new Set<string>();
    imports.add("import { useCurrentFrame } from 'remotion'");

    const hasInterpolate = animations.some(
      (a) => !['slide', 'scale', 'rotate'].includes(a.type)
    );
    if (hasInterpolate) {
      imports.add("import { interpolate } from 'remotion'");
    }

    const easings = new Set<string>();
    animations.forEach((animation) => {
      const easingName = EasingMapper.getEasingFunctionName(
        animation.config.easing as string
      );
      if (easingName !== 'linear') {
        easings.add(easingName);
      }
    });

    if (easings.size > 0) {
      imports.add(
        `import { ${Array.from(easings).join(', ')} } from 'remotion'`
      );
    }

    return Array.from(imports).join('\n') + '\n';
  }

  generateCompositionWrapper(
    componentName: string,
    animations: ParsedAnimation[],
    originalCode: string
  ): string {
    const imports = this.generateImportStatements(animations);
    const converterCode = this.convert(animations).transformedCode;

    return `${imports}

export const ${componentName}: React.FC = () => {
  ${converterCode}

  return (
    ${this.replaceAnimationsInJSX(originalCode, animations)}
  );
};
`;
  }

  private replaceAnimationsInJSX(
    originalCode: string,
    animations: ParsedAnimation[]
  ): string {
    let code = originalCode;

    animations.forEach((animation) => {
      switch (animation.library) {
        case 'framer-motion':
          code = this.replaceFramerMotion(code, animation);
          break;
        case 'css':
          code = this.replaceCSSAnimations(code, animation);
          break;
        case 'gsap':
          code = this.replaceGSAPAnimations(code, animation);
          break;
        case 'react-spring':
          code = this.replaceReactSpringAnimations(code, animation);
          break;
      }
    });

    return code;
  }

  private replaceFramerMotion(
    code: string,
    animation: ParsedAnimation
  ): string {
    const motionRegex = /<motion\.(\w+)([\s\S]*?)>/g;
    return code.replace(motionRegex, (_match, tagName, rest) => {
      const styles: string[] = [];

      animation.properties.forEach((prop) => {
        if (prop.name === 'opacity') {
          styles.push(`opacity={opacity}`);
        } else if (prop.name === 'x') {
          styles.push(`transform={\`translateX(\${x}px)\`}`);
        } else if (prop.name === 'y') {
          styles.push(`transform={\`translateY(\${y}px)\`}`);
        } else if (prop.name === 'scale') {
          styles.push(`transform={transform}`);
        } else if (prop.name === 'rotate' || prop.name === 'rotation') {
          styles.push(`transform={transform}`);
        }
      });

      const styleAttr = styles.length > 0 ? ` ${styles.join(' ')}` : '';
      return `<${tagName}${styleAttr}${rest}>`;
    });
  }

  private replaceCSSAnimations(code: string, animation: ParsedAnimation): string {
    const animationRegex = /animation:\s*[^;]+;/g;
    return code.replace(animationRegex, '');
  }

  private replaceGSAPAnimations(code: string, animation: ParsedAnimation): string {
    return code.replace(/gsap\.(to|from)\([^)]+\);?/g, '');
  }

  private replaceReactSpringAnimations(
    code: string,
    animation: ParsedAnimation
  ): string {
    const animatedRegex = /<animated\.(\w+)([\s\S]*?)>/g;
    return code.replace(animatedRegex, (_match, tagName, rest) => {
      const styles: string[] = [];

      animation.properties.forEach((prop) => {
        if (prop.name === 'opacity') {
          styles.push(`style={{ opacity }}`);
        }
      });

      const styleAttr = styles.length > 0 ? ` ${styles.join(' ')}` : '';
      return `<${tagName}${styleAttr}${rest}>`;
    });
  }
}
