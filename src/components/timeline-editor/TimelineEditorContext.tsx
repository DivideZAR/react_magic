import React, { createContext, useContext, ReactNode } from 'react';
import { useTimelineEditor, AnimationState } from './useTimelineEditor';

interface TimelineEditorContextType extends ReturnType<typeof useTimelineEditor> {
  durationInFrames: number;
  fps: number;
}

const TimelineEditorContext = createContext<TimelineEditorContextType | undefined>(undefined);

interface TimelineEditorProviderProps {
  children: ReactNode;
  durationInFrames: number;
  fps: number;
}

export const TimelineEditorProvider: React.FC<TimelineEditorProviderProps> = ({
  children,
  durationInFrames,
  fps,
}) => {
  const timelineEditor = useTimelineEditor(durationInFrames, fps);

  return (
    <TimelineEditorContext.Provider value={{ ...timelineEditor, durationInFrames, fps }}>
      {children}
    </TimelineEditorContext.Provider>
  );
};

export const useTimelineEditorContext = (): TimelineEditorContextType => {
  const context = useContext(TimelineEditorContext);
  if (!context) {
    throw new Error('useTimelineEditorContext must be used within a TimelineEditorProvider');
  }
  return context;
};
