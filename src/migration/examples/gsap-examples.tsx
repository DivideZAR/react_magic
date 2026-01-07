import React, { useEffect, useRef } from 'react';

// Note: These are example files showing original animation code
// In a real project, these would have actual imports

export const GSAPFadeIn: React.FC = () => {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.to(elementRef.current, {
      opacity: 1,
      duration: 2,
      ease: 'power1.inOut',
    });
  }, []);

  return (
    <div ref={elementRef} style={{ opacity: 0 }}>
      This is a GSAP fade-in animation
    </div>
  );
};

export const GSAPSlideIn: React.FC = () => {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.fromTo(
      elementRef.current,
      { x: -100 },
      {
        x: 0,
        duration: 1.5,
        ease: 'power2.out',
      }
    );
  }, []);

  return <div ref={elementRef}>This is a GSAP slide-in animation</div>;
};

export const GSAPScaleUp: React.FC = () => {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.to(elementRef.current, {
      scale: 1.5,
      duration: 1,
      ease: 'back.out(1.7)',
    });
  }, []);

  return <div ref={elementRef}>This is a GSAP scale-up animation</div>;
};

export const GSAPRotate: React.FC = () => {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.to(elementRef.current, {
      rotation: 360,
      duration: 2,
      ease: 'power1.inOut',
    });
  }, []);

  return <div ref={elementRef}>This is a GSAP rotate animation</div>;
};

export const GSAPTimelineExample: React.FC = () => {
  const box1Ref = useRef<HTMLDivElement>(null);
  const box2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tl = gsap.timeline();
    tl.to(box1Ref.current, {
      x: 100,
      duration: 1,
      ease: 'power1.inOut',
    })
      .to(
        box2Ref.current,
        {
          y: 50,
          duration: 1,
          ease: 'power1.inOut',
        },
        '-=0.5'
      );
  }, []);

  return (
    <div>
      <div ref={box1Ref}>Box 1</div>
      <div ref={box2Ref}>Box 2</div>
    </div>
  );
};
