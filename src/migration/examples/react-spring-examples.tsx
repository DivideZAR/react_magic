import React from 'react';

// Note: These are example files showing original animation code
// In a real project, these would have actual imports

export const SpringFadeIn: React.FC = () => {
  const props = { opacity: 1 };

  return (
    <div style={props}>
      This is a React Spring fade-in animation
    </div>
  );
};

export const SpringSlideIn: React.FC = () => {
  const props = { x: 0 };

  return (
    <div style={{ transform: `translateX(${props.x}px)` }}>
      This is a React Spring slide-in animation
    </div>
  );
};

export const SpringScaleUp: React.FC = () => {
  const props = { scale: 1.5 };

  return (
    <div style={{ transform: `scale(${props.scale})` }}>
      This is a React Spring scale-up animation with physics
    </div>
  );
};

export const SpringMultipleProps: React.FC = () => {
  const props = {
    opacity: 1,
    x: 0,
    scale: 1,
  };

  return (
    <div
      style={{
        opacity: props.opacity,
        transform: `translateX(${props.x}px) scale(${props.scale})`,
      }}
    >
      This is a React Spring animation with multiple properties
    </div>
  );
};

export const SpringWithDelay: React.FC = () => {
  const props = { opacity: 1 };

  return (
    <div style={props}>
      This is a React Spring animation with delay
    </div>
  );
};
