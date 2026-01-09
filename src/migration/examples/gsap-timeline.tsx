import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export const TimelineExample: React.FC = () => {
  const boxRef = useRef(null);
  const circleRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline();

    // Box animation: Slide right then rotate
    tl.to(boxRef.current, {
      x: 200,
      duration: 1,
      ease: 'power1.inOut',
    }).to(boxRef.current, {
      rotation: 360,
      duration: 1,
    });

    // Circle animation: Fade in then scale (staggered slightly by logic, but here sequential in timeline)
    tl.to('.circle', {
      opacity: 1,
      duration: 0.5,
    }).to('.circle', {
      scale: 1.5,
      duration: 0.5,
    });
  }, []);

  return (
    <div style={{ padding: 50 }}>
      <div ref={boxRef} className="box" style={{ width: 50, height: 50, background: 'red' }} />
      <div
        ref={circleRef}
        className="circle"
        style={{ width: 50, height: 50, background: 'blue', borderRadius: '50%', opacity: 0 }}
      />
    </div>
  );
};
