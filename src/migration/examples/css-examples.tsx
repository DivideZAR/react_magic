import React from 'react';

export const CSSFadeIn: React.FC = () => {
  return (
    <div
      style={{
        animation: 'fadeIn 2s ease-in-out',
      }}
    >
      This is a CSS fade-in animation
    </div>
  );
};

export const CSSSlideIn: React.FC = () => {
  return (
    <div
      style={{
        animation: 'slideIn 1.5s ease-out',
      }}
    >
      This is a CSS slide-in animation
    </div>
  );
};

export const CSSScaleUp: React.FC = () => {
  return (
    <div
      style={{
        animation: 'scaleUp 1s ease-in-out',
      }}
    >
      This is a CSS scale-up animation
    </div>
  );
};

export const CSSRotate: React.FC = () => {
  return (
    <div
      style={{
        animation: 'rotate 2s ease-in-out infinite',
      }}
    >
      This is a CSS rotate animation
    </div>
  );
};

export const CSSKeyframesExample: React.FC = () => {
  return (
    <div
      style={{
        fontSize: 24,
      }}
    >
      This component references CSS @keyframes animations. Note: The tool detects these but requires
      manual conversion.
    </div>
  );
};

export const CSSTransitionExample: React.FC = () => {
  const [hovered, setHovered] = React.useState(false);

  return (
    <div
      style={{
        transition: 'all 0.3s ease',
        transform: hovered ? 'scale(1.1)' : 'scale(1)',
        cursor: 'pointer',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      This div uses CSS transitions (detected with warning)
    </div>
  );
};

export const CSSMultipleAnimations: React.FC = () => {
  return (
    <div
      style={{
        animation: 'fadeIn 2s ease-in, slideIn 1.5s ease-out',
      }}
    >
      This has multiple CSS animations
    </div>
  );
};

export const CSSAnimationWithDelay: React.FC = () => {
  return (
    <div
      style={{
        animation: 'fadeIn 1s ease-in 0.5s both',
      }}
    >
      This animation has a 0.5s delay
    </div>
  );
};
