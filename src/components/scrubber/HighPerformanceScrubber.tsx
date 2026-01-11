import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useCurrentFrame, useVideoConfig, continueRender, waitForRender } from 'remotion';

export interface ScrubberProps {
  durationInFrames: number;
  fps: number;
  thumbnailInterval?: number; // Interval in frames to generate thumbnails
  onFrameChange?: (frame: number) => void;
  children?: React.ReactNode;
}

export const HighPerformanceScrubber: React.FC<ScrubberProps> = ({
  durationInFrames,
  fps,
  thumbnailInterval = 5,
  onFrameChange,
  children,
}) => {
  const [currentTime, setCurrentTime] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [thumbnails, setThumbnails] = useState<Map<number, string>>(new Map());
  const [isLoading, setIsLoading] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  const scrubberRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);

  // Use Remotion's current frame when available
  const remotionFrame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Sync with Remotion's frame when not scrubbing
  useEffect(() => {
    if (!isScrubbing) {
      setCurrentTime(remotionFrame);
    }
  }, [remotionFrame, isScrubbing]);

  // Generate thumbnails for scrubbing preview
  const generateThumbnails = useCallback(async () => {
    if (thumbnails.size > 0) return; // Already generated

    setIsLoading(true);
    const newThumbnails = new Map<number, string>();

    // In a real implementation, this would capture frames from the animation
    // For now, we'll simulate by generating placeholder thumbnails
    for (let frame = 0; frame <= durationInFrames; frame += thumbnailInterval) {
      // This is a placeholder - in a real implementation, we would capture
      // the actual frame content and convert to a data URL
      newThumbnails.set(
        frame,
        `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="56"><rect width="100" height="56" fill="%23${((Math.random() * 0x1000000) | 0).toString(16).padStart(6, '0')}"/><text x="50" y="30" font-size="12" text-anchor="middle" fill="white">${frame}</text></svg>`
      );
    }

    setThumbnails(newThumbnails);
    setIsLoading(false);
  }, [durationInFrames, thumbnailInterval, thumbnails.size]);

  useEffect(() => {
    generateThumbnails();
  }, [generateThumbnails]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsScrubbing(true);
    handleScrub(e);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsScrubbing(true);
    handleScrubTouch(e);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isScrubbing) {
      handleScrubFromEvent(e);
    }
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (isScrubbing && e.touches.length > 0) {
      handleScrubFromTouchEvent(e.touches[0]);
    }
  };

  const handleMouseUp = () => {
    setIsScrubbing(false);
  };

  const handleScrub = (e: React.MouseEvent) => {
    if (!scrubberRef.current) return;

    const rect = scrubberRef.current.getBoundingClientRect();
    const position = (e.clientX - rect.left) / rect.width;
    const newTime = Math.floor(position * durationInFrames);

    setCurrentTime(Math.max(0, Math.min(newTime, durationInFrames)));
    onFrameChange?.(newTime);
  };

  const handleScrubTouch = (e: React.TouchEvent) => {
    if (!scrubberRef.current || !e.touches[0]) return;

    const rect = scrubberRef.current.getBoundingClientRect();
    const position = (e.touches[0].clientX - rect.left) / rect.width;
    const newTime = Math.floor(position * durationInFrames);

    setCurrentTime(Math.max(0, Math.min(newTime, durationInFrames)));
    onFrameChange?.(newTime);
  };

  const handleScrubFromEvent = (e: MouseEvent) => {
    if (!scrubberRef.current) return;

    const rect = scrubberRef.current.getBoundingClientRect();
    const position = (e.clientX - rect.left) / rect.width;
    const newTime = Math.floor(position * durationInFrames);

    setCurrentTime(Math.max(0, Math.min(newTime, durationInFrames)));
    onFrameChange?.(newTime);
  };

  const handleScrubFromTouchEvent = (touch: Touch) => {
    if (!scrubberRef.current) return;

    const rect = scrubberRef.current.getBoundingClientRect();
    const position = (touch.clientX - rect.left) / rect.width;
    const newTime = Math.floor(position * durationInFrames);

    setCurrentTime(Math.max(0, Math.min(newTime, durationInFrames)));
    onFrameChange?.(newTime);
  };

  // Add event listeners for mouse/touch interactions
  useEffect(() => {
    if (isScrubbing) {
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
  }, [isScrubbing]);

  // Format time for display
  const formatTime = (frame: number) => {
    const seconds = Math.floor(frame / fps);
    const remainingFrames = frame % fps;
    return `${seconds.toString().padStart(2, '0')}:${remainingFrames.toString().padStart(2, '0')}`;
  };

  // Calculate playhead position
  const playheadPosition = (currentTime / durationInFrames) * 100;

  return (
    <div className="high-performance-scrubber" style={{ fontFamily: 'Arial, sans-serif' }}>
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
          <select
            value={playbackSpeed}
            onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
            style={{ padding: '5px' }}
          >
            <option value={0.25}>0.25x</option>
            <option value={0.5}>0.5x</option>
            <option value={1}>1x (Normal)</option>
            <option value={2}>2x</option>
            <option value={4}>4x</option>
          </select>
        </div>
      </div>

      <div
        ref={scrubberRef}
        className="scrubber-track"
        style={{
          position: 'relative',
          height: '120px',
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
        {/* Thumbnail previews along the timeline */}
        <div style={{ display: 'flex', height: '100%', alignItems: 'center' }}>
          {Array.from(thumbnails.entries()).map(([frame, thumbnail]) => {
            const position = (frame / durationInFrames) * 100;
            return (
              <div
                key={frame}
                style={{
                  position: 'absolute',
                  left: `${position}%`,
                  transform: 'translateX(-50%)',
                  textAlign: 'center',
                  width: '80px',
                }}
              >
                <div
                  style={{
                    width: '60px',
                    height: '34px',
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
        Frame: {currentTime} of {durationInFrames}
      </div>

      {/* Children content - typically the animation being scrubbed */}
      <div className="scrubber-content" style={{ marginTop: '10px' }}>
        {children}
      </div>
    </div>
  );
};
