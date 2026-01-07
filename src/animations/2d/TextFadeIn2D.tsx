import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, Sequence } from 'remotion';
import { Fade } from '../../components/Fade';
import { AnimatedText } from '../../components/AnimatedText';

export const TextFadeIn2D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: '#16213e',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: '60px',
      }}
    >
      <Fade inFrame={0} duration={30}>
        <AnimatedText
          text="Welcome to"
          fontSize={80}
          color="#e94560"
          fontFamily="sans-serif"
          inFrame={0}
          duration={30}
        />
      </Fade>

      <Sequence from={30}>
        <Fade inFrame={30} duration={30}>
          <AnimatedText
            text="React Magic"
            fontSize={120}
            color="#fff"
            fontFamily="sans-serif"
            inFrame={30}
            duration={30}
          />
        </Fade>
      </Sequence>

      <Sequence from={60}>
        <Fade inFrame={60} duration={30}>
          <AnimatedText
            text="2D Animation System"
            fontSize={60}
            color="#0f3460"
            fontFamily="sans-serif"
            inFrame={60}
            duration={30}
          />
        </Fade>
      </Sequence>

      <div style={{ position: 'absolute', bottom: 50, right: 50 }}>
        <AnimatedText
          text={`Frame: ${frame}`}
          fontSize={30}
          color="#fff"
          fontFamily="monospace"
          opacity={0.7}
        />
      </div>
    </div>
  );
};
