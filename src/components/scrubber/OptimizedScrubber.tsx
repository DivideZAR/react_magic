import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useScrubber } from './ScrubberContext';
import { useThumbnailGenerator } from './useThumbnailGenerator';
import { useScrubberKeyboardControls } from './useScrubberKeyboardControls';

export interface OptimizedScrubberProps {
  thumbnailInterval?: number;
  thumbnailWidth?: number;
  thumbnailHeight?: number;
  children?: React.ReactNode;
}

export const OptimizedScrubber: React.FC<OptimizedScrubberProps> = ({
  thumbnailInterval = 5,
  thumbnailWidth = 80,
  thumbnailHeight = 45,
  children,
}) => {
  const { currentTime, durationInFrames, fps, setCurrentTime, setIsScrubbing, formatTime } =
    useScrubber();

  const [isScrubbingLocal, setIsScrubbingLocal] = useState(false);
  const scrubberRef = useRef<HTMLDivElement>(null);

  // Use the thumbnail generator
  const { getThumbnail, preloadThumbnails } = useThumbnailGenerator(
    durationInFrames,
    thumbnailInterval,
    thumbnailWidth,
    thumbnailHeight
  );

  // Enable keyboard controls
  useScrubberKeyboardControls();

  // Preload thumbnails around current position for smoother scrubbing
  useEffect(() => {
    if (isScrubbingLocal) {
      // Preload thumbnails around current position
      const framesToPreload = [];
      for (let i = -10; i <= 10; i++) {
        const frame = currentTime + i * thumbnailInterval;
        if (frame >= 0 && frame <= durationInFrames) {
          framesToPreload.push(frame);
        }
      }
      preloadThumbnails(framesToPreload);
    }
  }, [currentTime, isScrubbingLocal, preloadThumbnails]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsScrubbingLocal(true);
    setIsScrubbing(true);
    handleScrub(e);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsScrubbingLocal(true);
    setIsScrubbing(true);
    handleScrubTouch(e);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isScrubbingLocal) {
      handleScrubFromEvent(e);
    }
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (isScrubbingLocal && e.touches.length > 0) {
      handleScrubFromTouchEvent(e.touches[0]);
    }
  };

  const handleMouseUp = () => {
    setIsScrubbingLocal(false);
    setIsScrubbing(false);
  };

  const handleScrub = (e: React.MouseEvent) => {
    if (!scrubberRef.current) return;

    const rect = scrubberRef.current.getBoundingClientRect();
    const position = (e.clientX - rect.left) / rect.width;
    const newTime = Math.floor(position * durationInFrames);

    setCurrentTime(Math.max(0, Math.min(newTime, durationInFrames)));
  };

  const handleScrubTouch = (e: React.TouchEvent) => {
    if (!scrubberRef.current || !e.touches[0]) return;

    const rect = scrubberRef.current.getBoundingClientRect();
    const position = (e.touches[0].clientX - rect.left) / rect.width;
    const newTime = Math.floor(position * durationInFrames);

    setCurrentTime(Math.max(0, Math.min(newTime, durationInFrames)));
  };

  const handleScrubFromEvent = (e: MouseEvent) => {
    if (!scrubberRef.current) return;

    const rect = scrubberRef.current.getBoundingClientRect();
    const position = (e.clientX - rect.left) / rect.width;
    const newTime = Math.floor(position * durationInFrames);

    setCurrentTime(Math.max(0, Math.min(newTime, durationInFrames)));
  };

  const handleScrubFromTouchEvent = (touch: Touch) => {
    if (!scrubberRef.current) return;

    const rect = scrubberRef.current.getBoundingClientRect();
    const position = (touch.clientX - rect.left) / rect.width;
    const newTime = Math.floor(position * durationInFrames);

    setCurrentTime(Math.max(0, Math.min(newTime, durationInFrames)));
  };

  // Add event listeners for mouse/touch interactions
  useEffect(() => {
    if (isScrubbingLocal) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove, { passive: false });
      window.addEventListener('touchend', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isScrubbingLocal]);

  // Calculate visible thumbnails around current position
  const startFrame = Math.max(0, currentTime - 30);
  const endFrame = Math.min(durationInFrames, currentTime + 30);

  const visibleThumbnails = [];
  for (let frame = startFrame; frame <= endFrame; frame += thumbnailInterval) {
    visibleThumbnails.push(frame);
  }

  // Calculate playhead position
  const playheadPosition = (currentTime / durationInFrames) * 100;

  return (
    <div className="optimized-scrubber" style={{ fontFamily: 'Arial, sans-serif' }}>
      <div
        className="scrubber-header"
        style={{
          padding: '10px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div className="time-display" style={{ fontWeight: 'bold' }}>
          {formatTime(currentTime)} / {formatTime(durationInFrames)}
        </div>
        <div className="controls" style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setCurrentTime((prev) => Math.max(0, prev - 1))}
            disabled={currentTime <= 0}
            style={{ padding: '5px 10px' }}
          >
            ← Prev Frame
          </button>
          <button
            onClick={() => setCurrentTime((prev) => Math.min(durationInFrames, prev + 1))}
            disabled={currentTime >= durationInFrames}
            style={{ padding: '5px 10px' }}
          >
            Next Frame →
          </button>
        </div>
      </div>

      <div
        ref={scrubberRef}
        className="scrubber-track"
        style={{
          position: 'relative',
          height: `${thumbnailHeight + 30}px`,
          backgroundColor: '#f0f0f0',
          border: '1px solid #ccc',
          cursor: 'pointer',
          overflowX: 'auto',
          display: 'flex',
          alignItems: 'center',
        }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        {/* Visible thumbnails around current position */}
        <div
          style={{
            display: 'flex',
            height: '100%',
            alignItems: 'center',
            position: 'relative',
            left: '50%',
            transform: 'translateX(-50%)',
          }}
        >
          {visibleThumbnails.map((frame) => {
            const position = (frame / durationInFrames) * 100;
            const thumbnail = getThumbnail(frame);

            return (
              <div
                key={frame}
                style={{
                  position: 'absolute',
                  left: `${position}%`,
                  transform: 'translateX(-50%)',
                  textAlign: 'center',
                  width: `${thumbnailWidth + 10}px`,
                }}
              >
                <div
                  style={{
                    width: `${thumbnailWidth}px`,
                    height: `${thumbnailHeight}px`,
                    backgroundImage: `url('${thumbnail}')`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    border: frame === currentTime ? '2px solid red' : '1px solid #999',
                    borderRadius: '4px',
                    margin: '0 auto',
                  }}
                />
                <div style={{ fontSize: '10px', marginTop: '4px' }}>{formatTime(frame)}</div>
              </div>
            );
          })}
        </div>

        {/* Playhead */}
        <div
          className="playhead"
          style={{
            position: 'absolute',
            left: `${playheadPosition}%`,
            top: 0,
            width: '2px',
            height: '100%',
            backgroundColor: 'red',
            zIndex: 10,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: '-4px',
              width: '10px',
              height: '10px',
              backgroundColor: 'red',
              borderRadius: '50%',
            }}
          />
        </div>
      </div>

      {/* Frame number display */}
      <div
        className="current-frame-display"
        style={{
          textAlign: 'center',
          padding: '10px',
          fontSize: '18px',
          fontWeight: 'bold',
          backgroundColor: '#eef2f7',
        }}
      >
        Frame: {currentTime} of {durationInFrames} | Position:{' '}
        {((currentTime / durationInFrames) * 100).toFixed(1)}%
      </div>

      {/* Children content - typically the animation being scrubbed */}
      <div className="scrubber-content" style={{ marginTop: '10px' }}>
        {children}
      </div>
    </div>
  );
};
