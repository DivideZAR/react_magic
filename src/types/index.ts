export interface VideoConfig {
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
}

export interface AnimationConfig {
  name: string;
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
}

export interface ConverterOptions {
  compositionName: string;
  outputPath: string;
  codec?: 'h264' | 'h265' | 'prores';
  quality?: number;
  overwrite?: boolean;
  imageSequence?: boolean;
}

export interface FrameProps {
  frame: number;
  fps: number;
  durationInFrames: number;
}

export interface Composition {
  id: string;
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  component: React.FC;
  defaultProps?: Record<string, unknown>;
}
