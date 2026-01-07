import React from 'react';
import { Composition } from 'remotion';
import { HelloWorld2D } from './animations/2d/HelloWorld2D';
import { SpinningSquare2D } from './animations/2d/SpinningSquare2D';
import { TextFadeIn2D } from './animations/2d/TextFadeIn2D';
import { RotatingCube3D } from './animations/3d/RotatingCube3D';
import { FloatingSphere3D } from './animations/3d/FloatingSphere3D';
import { TextAnimation3D } from './animations/3d/TextAnimation3D';
import { ModelLoader3D } from './animations/3d/ModelLoader3D';
import { ParticleEffect3D } from './animations/3d/ParticleEffect3D';
import { CameraAnimation3D } from './animations/3d/CameraAnimation3D';
import { MaterialAnimation3D } from './animations/3d/MaterialAnimation3D';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="HelloWorld2D"
        component={HelloWorld2D}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="SpinningSquare2D"
        component={SpinningSquare2D}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="TextFadeIn2D"
        component={TextFadeIn2D}
        durationInFrames={120}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="RotatingCube3D"
        component={RotatingCube3D}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="FloatingSphere3D"
        component={FloatingSphere3D}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="TextAnimation3D"
        component={TextAnimation3D}
        durationInFrames={120}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ModelLoader3D"
        component={ModelLoader3D}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ParticleEffect3D"
        component={ParticleEffect3D}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="CameraAnimation3D"
        component={CameraAnimation3D}
        durationInFrames={120}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="MaterialAnimation3D"
        component={MaterialAnimation3D}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
