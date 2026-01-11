import { useEffect } from 'react';
import { useScrubber } from './ScrubberContext';

export const useScrubberKeyboardControls = () => {
  const { 
    currentTime, 
    durationInFrames, 
    goToFrame, 
    goToNextFrame, 
    goToPrevFrame,
    setIsScrubbing
  } = useScrubber();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent scrolling when using arrow keys
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
      }

      switch (e.key) {
        // Frame-by-frame navigation
        case 'ArrowLeft':
          if (e.altKey) {
            // Jump back 10 frames
            goToFrame(Math.max(0, currentTime - 10));
          } else {
            goToPrevFrame();
          }
          break;
          
        case 'ArrowRight':
          if (e.altKey) {
            // Jump forward 10 frames
            goToFrame(Math.min(durationInFrames, currentTime + 10));
          } else {
            goToNextFrame();
          }
          break;
          
        // Jump to start/end
        case 'Home':
          goToFrame(0);
          break;
          
        case 'End':
          goToFrame(durationInFrames);
          break;
          
        // Toggle scrubbing mode
        case ' ':
          if (e.target instanceof HTMLElement && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
            e.preventDefault();
            setIsScrubbing(prev => !prev);
          }
          break;
          
        // Speed controls
        case '1':
          // This would connect to playback speed controls if implemented
          break;
          
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [currentTime, durationInFrames, goToFrame, goToNextFrame, goToPrevFrame, setIsScrubbing]);
};