export { Fade } from './components/Fade';
export { Scale } from './components/Scale';
export { Slide } from './components/Slide';
export { AnimatedText } from './components/AnimatedText';

export { useAnimation, useLoopingAnimation, useBounce } from './hooks/useAnimation';

export {
  fade,
  fadeIn,
  fadeOut,
  scaleIn,
  scaleOut,
  slideIn,
  slideOut,
  rotateIn,
  easeInOut,
  easeOut,
  easeIn,
} from './utils/animation';

export {
  renderVideo,
  listCompositions,
  validateOutputPath,
  createOutputDirectory,
} from './utils/converter';

export {
  render2DAnimation,
  render2DAnimationSimple,
  list2DAnimations,
} from './converters/2dConverter';

export {
  render3DAnimation,
  render3DAnimationSimple,
  list3DAnimations,
} from './converters/3dConverter';

export type {
  VideoConfig,
  AnimationConfig,
  ConverterOptions,
  FrameProps,
  Composition,
} from './types';

export { RemotionRoot } from './Root';

export { HelloWorld2D } from './animations/2d/HelloWorld2D';
export { SpinningSquare2D } from './animations/2d/SpinningSquare2D';
export { TextFadeIn2D } from './animations/2d/TextFadeIn2D';

export { RotatingCube3D } from './animations/3d/RotatingCube3D';
export { FloatingSphere3D } from './animations/3d/FloatingSphere3D';
export { TextAnimation3D } from './animations/3d/TextAnimation3D';
