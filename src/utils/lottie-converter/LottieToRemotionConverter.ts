import { interpolate } from 'remotion';

export interface LottieLayer {
  nm: string; // name
  ty: number; // type (0=shape, 1=image, 2=precomp, 3=solid, 4=null, 5=text)
  ks?: LottieTransform; // transform
  shapes?: LottieShape[];
  ip: number; // in point (start time in frames)
  op: number; // out point (end time in frames)
  st: number; // start time offset
  hd?: boolean; // hidden
}

export interface LottieTransform {
  a: LottieProperty; // anchor point
  p: LottieProperty; // position
  s: LottieProperty; // scale
  r?: LottieProperty; // rotation
  rx?: LottieProperty; // 3D rotation x
  ry?: LottieProperty; // 3D rotation y
  rz?: LottieProperty; // 3D rotation z
  o: LottieProperty; // opacity
  sk?: LottieProperty; // skew
  sa?: LottieProperty; // skew axis
}

export interface LottieProperty {
  k: number[] | LottieKeyframe[] | number; // value or keyframes
  a?: number; // 0 if not animated, 1 if animated
  ix?: number; // index
}

export interface LottieKeyframe {
  t: number; // time
  s?: number[]; // start value
  e?: number[]; // end value
  o?: LottieBezier; // out tangent
  i?: LottieBezier; // in tangent
  h?: number; // hold (0=bezier, 1=hold)
  to?: number[]; // spatial out tangent
  ti?: number[]; // spatial in tangent
}

export interface LottieBezier {
  x: number[] | number; // x coordinate
  y: number[] | number; // y coordinate
}

export interface LottieShape {
  ty: string; // type (gr=group, sh=shape, fl=fill, st=stroke, tr=transform)
  nm?: string; // name
  it?: LottieShape[]; // items (for groups)
  c?: LottieProperty; // color (for fills)
  o?: LottieProperty; // opacity
  w?: LottieProperty; // width (for strokes)
  hd?: boolean; // hidden
}

export interface LottieAnimationData {
  ip: number; // in point (start time in frames)
  op: number; // out point (end time in frames)
  fr: number; // frame rate
  w: number; // width
  h: number; // height
  layers: LottieLayer[];
  assets?: any[];
}

export interface RemotionAnimation {
  component: string;
  props: Record<string, any>;
  keyframes: RemotionKeyframe[];
  durationInFrames: number;
  fps: number;
}

export interface RemotionKeyframe {
  frame: number;
  properties: Record<string, any>;
}

export interface LottieConversionOptions {
  fps?: number;
  width?: number;
  height?: number;
  includeMetadata?: boolean;
}

export class LottieToRemotionConverter {
  /**
   * Converts a Lottie JSON animation to Remotion-compatible code
   */
  static convert(lottieJson: LottieAnimationData, options: LottieConversionOptions = {}): RemotionAnimation[] {
    const fps = options.fps || lottieJson.fr || 30;
    const width = options.width || lottieJson.w || 1920;
    const height = options.height || lottieJson.h || 1080;
    
    const animations: RemotionAnimation[] = [];
    
    // Process each layer in the Lottie animation
    for (const layer of lottieJson.layers) {
      if (layer.hd) continue; // Skip hidden layers
      
      const animation = this.processLayer(layer, lottieJson, fps, width, height);
      if (animation) {
        animations.push(animation);
      }
    }
    
    return animations;
  }

  /**
   * Processes a single Lottie layer and converts it to Remotion animation
   */
  private static processLayer(
    layer: LottieLayer,
    lottieData: LottieAnimationData,
    fps: number,
    width: number,
    height: number
  ): RemotionAnimation | null {
    // Calculate the duration for this layer
    const durationInFrames = layer.op - layer.ip;
    
    // Extract transform properties
    const keyframes: RemotionKeyframe[] = [];
    
    // Process position, scale, rotation, and opacity
    if (layer.ks) {
      const transform = layer.ks;
      
      // Create keyframes based on the animation duration
      for (let frame = 0; frame <= durationInFrames; frame++) {
        const properties: Record<string, any> = {};
        
        // Process position
        if (transform.p) {
          const posValue = this.getValueAtFrame(transform.p, frame, layer.st);
          if (Array.isArray(posValue) && posValue.length >= 2) {
            properties.x = posValue[0];
            properties.y = posValue[1];
          }
        }
        
        // Process scale
        if (transform.s) {
          const scaleValue = this.getValueAtFrame(transform.s, frame, layer.st);
          if (Array.isArray(scaleValue) && scaleValue.length >= 2) {
            properties.scaleX = scaleValue[0] / 100; // Lottie uses percentages
            properties.scaleY = scaleValue[1] / 100;
          }
        }
        
        // Process rotation
        if (transform.r) {
          const rotValue = this.getValueAtFrame(transform.r, frame, layer.st);
          if (typeof rotValue === 'number') {
            properties.rotation = rotValue;
          }
        }
        
        // Process opacity
        if (transform.o) {
          const opacityValue = this.getValueAtFrame(transform.o, frame, layer.st);
          if (typeof opacityValue === 'number') {
            properties.opacity = opacityValue / 100; // Lottie uses percentages
          }
        }
        
        keyframes.push({
          frame,
          properties
        });
      }
    }
    
    // Determine the component type based on layer type
    let component = 'div'; // default
    switch (layer.ty) {
      case 0: // Shape layer
        component = 'LottieShapeLayer';
        break;
      case 1: // Image layer
        component = 'LottieImageLayer';
        break;
      case 3: // Solid layer
        component = 'LottieSolidLayer';
        break;
      case 4: // Null layer
        component = 'LottieNullLayer';
        break;
      case 5: // Text layer
        component = 'LottieTextLayer';
        break;
      default:
        component = 'LottieGenericLayer';
    }
    
    return {
      component,
      props: {
        name: layer.nm,
        width,
        height,
        layerType: layer.ty
      },
      keyframes,
      durationInFrames,
      fps
    };
  }

  /**
   * Gets the value of a Lottie property at a specific frame
   */
  private static getValueAtFrame(property: LottieProperty, frame: number, startTime: number): number | number[] {
    // If it's not animated, return the static value
    if (!property.a || property.a === 0) {
      return Array.isArray(property.k) ? [...property.k as number[]] : property.k as number;
    }
    
    // If it's animated, process keyframes
    if (Array.isArray(property.k) && property.k.length > 0 && typeof property.k[0] === 'object') {
      const keyframes = property.k as LottieKeyframe[];
      
      // Find the keyframes that surround the current frame
      let startKeyframe: LottieKeyframe | null = null;
      let endKeyframe: LottieKeyframe | null = null;
      
      for (let i = 0; i < keyframes.length - 1; i++) {
        if (frame + startTime >= keyframes[i].t && frame + startTime <= keyframes[i + 1].t) {
          startKeyframe = keyframes[i];
          endKeyframe = keyframes[i + 1];
          break;
        }
      }
      
      // If we found surrounding keyframes, interpolate
      if (startKeyframe && endKeyframe && startKeyframe.s && endKeyframe.s) {
        const startFrame = startKeyframe.t - startTime;
        const endFrame = endKeyframe.t - startTime;
        
        if (frame >= startFrame && frame <= endFrame) {
          const progress = (frame - startFrame) / (endFrame - startFrame);
          
          // Linear interpolation for simplicity (could be enhanced with bezier curves)
          if (Array.isArray(startKeyframe.s) && Array.isArray(endKeyframe.s)) {
            const result: number[] = [];
            for (let i = 0; i < startKeyframe.s.length; i++) {
              result.push(startKeyframe.s[i] + (endKeyframe.s[i] - startKeyframe.s[i]) * progress);
            }
            return result;
          } else if (typeof startKeyframe.s === 'number' && typeof endKeyframe.s === 'number') {
            return startKeyframe.s + (endKeyframe.s - startKeyframe.s) * progress;
          }
        }
        
        // If frame is after the last keyframe, return the last value
        if (frame > endFrame) {
          return Array.isArray(endKeyframe.s) ? [...endKeyframe.s] : endKeyframe.s;
        }
      }
      
      // If no surrounding keyframes found, return the first keyframe value
      if (keyframes[0] && keyframes[0].s) {
        return Array.isArray(keyframes[0].s) ? [...keyframes[0].s] : keyframes[0].s;
      }
    }
    
    // Fallback to static value
    return Array.isArray(property.k) ? [...property.k as number[]] : property.k as number;
  }

  /**
   * Generates Remotion code from the converted animation data
   */
  static generateRemotionCode(animations: RemotionAnimation[]): string {
    let code = `import React from 'react';\n`;
    code += `import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';\n\n`;
    
    code += `export const LottieAnimation: React.FC = () => {\n`;
    code += `  const frame = useCurrentFrame();\n`;
    code += `  const { fps } = useVideoConfig();\n\n`;
    
    // Generate code for each animation
    for (let i = 0; i < animations.length; i++) {
      const anim = animations[i];
      code += `  // Animation for layer ${i}\n`;
      code += `  const layer${i}Props = (() => {\n`;
      code += `    const keyframes = ${JSON.stringify(anim.keyframes, null, 4)};\n`;
      code += `    \n`;
      code += `    // Find the current keyframe values\n`;
      code += `    let currentProps = {};\n`;
      code += `    for (let i = 0; i < keyframes.length - 1; i++) {\n`;
      code += `      if (frame >= keyframes[i].frame && frame <= keyframes[i + 1].frame) {\n`;
      code += `        const startFrame = keyframes[i].frame;\n`;
      code += `        const endFrame = keyframes[i + 1].frame;\n`;
      code += `        const progress = (frame - startFrame) / (endFrame - startFrame);\n`;
      code += `        \n`;
      code += `        // Interpolate between keyframes\n`;
      code += `        const startProps = keyframes[i].properties;\n`;
      code += `        const endProps = keyframes[i + 1].properties;\n`;
      code += `        \n`;
      code += `        const interpolatedProps = {};\n`;
      code += `        Object.keys(startProps).forEach(key => {\n`;
      code += `          if (typeof startProps[key] === 'number' && typeof endProps[key] === 'number') {\n`;
      code += `            interpolatedProps[key] = startProps[key] + (endProps[key] - startProps[key]) * progress;\n`;
      code += `          } else {\n`;
      code += `            interpolatedProps[key] = frame < endFrame ? startProps[key] : endProps[key];\n`;
      code += `          }\n`;
      code += `        });\n`;
      code += `        \n`;
      code += `        currentProps = interpolatedProps;\n`;
      code += `        break;\n`;
      code += `      }\n`;
      code += `    }\n`;
      code += `    \n`;
      code += `    return currentProps;\n`;
      code += `  })();\n\n`;
    }
    
    code += `  return (\n`;
    code += `    <div style={{ position: 'relative', width: '100%', height: '100%' }}>\n`;
    
    // Add elements for each animation
    for (let i = 0; i < animations.length; i++) {
      code += `      <div\n`;
      code += `        key="layer${i}"\n`;
      code += `        style={{\n`;
      code += `          position: 'absolute',\n`;
      code += `          left: layer${i}Props.x,\n`;
      code += `          top: layer${i}Props.y,\n`;
      code += `          transform: \`translate(\${layer${i}Props.x || 0}px, \${layer${i}Props.y || 0}px) \${layer${i}Props.rotation ? \`rotate(\${layer${i}Props.rotation}deg) \` : ''}scale(\${layer${i}Props.scaleX || 1}, \${layer${i}Props.scaleY || 1})\`,\n`;
      code += `          opacity: layer${i}Props.opacity,\n`;
      code += `        }}\n`;
      code += `      >\n`;
      code += `        {/* Layer ${i} content */}\n`;
      code += `        <div>Layer {i}</div>\n`;
      code += `      </div>\n`;
    }
    
    code += `    </div>\n`;
    code += `  );\n`;
    code += `};\n`;
    
    return code;
  }
}