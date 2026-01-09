import React from 'react';
import { useTrail, animated } from '@react-spring/web';

export const TrailExample = () => {
  const [trail, api] = useTrail(3, () => ({
    from: { opacity: 0, x: 20 },
    to: { opacity: 1, x: 0 },
    config: { mass: 5, tension: 2000, friction: 200 },
  }));

  return (
    <div className="trails-main">
      <div>
        {trail.map((style, index) => (
          <animated.div key={index} style={style} className="trails-text">
            Item {index + 1}
          </animated.div>
        ))}
      </div>
    </div>
  );
};
