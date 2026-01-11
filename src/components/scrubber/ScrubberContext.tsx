import React, { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

interface ScrubberContextType {
  currentTime: number;
  durationInFrames: number;
  fps: number;
  isScrubbing: boolean;
  setCurrentTime: (time: number) => void;
  setIsScrubbing: (scrubbing: boolean) => void;
  goToFrame: (frame: number) => void;
  goToNextFrame: () => void;
  goToPrevFrame: () => void;
  formatTime: (frame: number) => string;
}

const ScrubberContext = createContext<ScrubberContextType | undefined>(undefined);

interface ScrubberProviderProps {
  children: ReactNode;
  initialTime?: number;
  durationInFrames: number;
  fps: number;
}

export const ScrubberProvider: React.FC<ScrubberProviderProps> = ({
  children,
  initialTime = 0,
  durationInFrames,
  fps
}) => {
  const [currentTime, setCurrentTime] = useState(initialTime);
  const [isScrubbing, setIsScrubbing] = useState(false);
  
  // Sync with Remotion's current frame when not scrubbing
  const remotionFrame = useCurrentFrame();
  useEffect(() => {
    if (!isScrubbing) {
      setCurrentTime(remotionFrame);
    }
  }, [remotionFrame, isScrubbing]);

  const goToFrame = (frame: number) => {
    const clampedFrame = Math.max(0, Math.min(frame, durationInFrames));
    setCurrentTime(clampedFrame);
  };

  const goToNextFrame = () => {
    setCurrentTime(prev => Math.min(prev + 1, durationInFrames));
  };

  const goToPrevFrame = () => {
    setCurrentTime(prev => Math.max(prev - 1, 0));
  };

  const formatTime = (frame: number): string => {
    const seconds = Math.floor(frame / fps);
    const remainingFrames = frame % fps;
    return `${seconds.toString().padStart(2, '0')}:${remainingFrames.toString().padStart(2, '0')}`;
  };

  const contextValue: ScrubberContextType = {
    currentTime,
    durationInFrames,
    fps,
    isScrubbing,
    setCurrentTime,
    setIsScrubbing,
    goToFrame,
    goToNextFrame,
    goToPrevFrame,
    formatTime
  };

  return (
    <ScrubberContext.Provider value={contextValue}>
      {children}
    </ScrubberContext.Provider>
  );
};

export const useScrubber = (): ScrubberContextType => {
  const context = useContext(ScrubberContext);
  if (!context) {
    throw new Error('useScrubber must be used within a ScrubberProvider');
  }
  return context;
};