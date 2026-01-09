export type AnimationLibrary = 'css' | 'framer-motion' | 'gsap' | 'react-spring' | 'none';

export type AnimationType =
  | 'fade'
  | 'slide'
  | 'scale'
  | 'rotate'
  | 'translate'
  | 'custom'
  | 'keyframe'
  | 'transition';

export type EasingFunction =
  | 'linear'
  | 'ease'
  | 'ease-in'
  | 'ease-out'
  | 'ease-in-out'
  | 'easeIn'
  | 'easeOut'
  | 'easeInOut'
  | 'circIn'
  | 'circOut'
  | 'circInOut'
  | 'backIn'
  | 'backOut'
  | 'backInOut'
  | 'elasticIn'
  | 'elasticOut'
  | 'elasticInOut'
  | 'bounceIn'
  | 'bounceOut'
  | 'bounceInOut';

export interface AnimationProperty {
  name: string;
  value: number | string | number[];
  unit?: string;
}

export interface Keyframe {
  offset: number;
  properties: Record<string, string | number>;
}

export interface AnimationConfig {
  duration: number;
  easing: EasingFunction | string;
  delay?: number;
  repeat?: number;
  yoyo?: boolean;
}

export interface ParsedAnimation {
  library: AnimationLibrary;
  type: AnimationType;
  target: string;
  properties: AnimationProperty[];
  config: AnimationConfig;
  keyframes?: Keyframe[];
  location: {
    file: string;
    line: number;
    column: number;
  };
}

export interface FileAnalysisResult {
  file: string;
  animations: ParsedAnimation[];
  hasAnimations: boolean;
  requiresRemotion: boolean;
  warnings: string[];
}

export interface MigrationOptions {
  input: string;
  output: string;
  type?: AnimationLibrary;
  dryRun?: boolean;
  interactive?: boolean;
  diff?: boolean;
  fps?: number;
  overwrite?: boolean;
}

export interface MigrationResult {
  success: boolean;
  filesProcessed: number;
  filesMigrated: number;
  errors: string[];
  warnings: string[];
  report: FileAnalysisResult[];
}

export interface TransformationResult {
  originalCode: string;
  transformedCode: string;
  changes: string[];
  warnings: string[];
}
