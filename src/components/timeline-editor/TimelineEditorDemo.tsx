import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { TimelineEditor } from './TimelineEditor';
import { TimelineEditorProvider, useTimelineEditorContext } from './TimelineEditorContext';

// Example component that uses the timeline editor
const TimelineEditorDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();

  // Use the timeline editor context
  const { tracks, currentTime, getInterpolatedValues, play, pause, seekTo } =
    useTimelineEditorContext();

  // Get interpolated values for the current frame
  const values = getInterpolatedValues();

  // Extract animation values for our demo element
  const positionTrackX = values['track-1_x'] ?? 0;
  const positionTrackY = values['track-1_y'] ?? 0;
  const opacityTrack = values['track-2_opacity'] ?? 1;

  return (
    <AbsoluteFill
      style={{ backgroundColor: 'white', justifyContent: 'center', alignItems: 'center' }}
    >
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        {/* Animated element */}
        <div
          style={{
            position: 'absolute',
            left: `${50 + positionTrackX / 10}px`,
            top: `${50 + positionTrackY / 10}px`,
            width: '100px',
            height: '100px',
            backgroundColor: 'blue',
            opacity: opacityTrack,
            borderRadius: '10px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            color: 'white',
            fontSize: '24px',
          }}
        >
          {Math.round(frame / fps)}s
        </div>

        {/* Timeline editor controls */}
        <div
          style={{
            position: 'absolute',
            bottom: '20px',
            left: '20px',
            right: '20px',
            height: '200px',
          }}
        >
          <TimelineEditor
            tracks={tracks}
            onTracksChange={() => {}} // We'll handle changes through context
            durationInFrames={durationInFrames}
            fps={fps}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Wrapper component that sets up the context
export const TimelineEditorComposition: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();

  return (
    <TimelineEditorProvider durationInFrames={durationInFrames} fps={fps}>
      <TimelineEditorDemo />
    </TimelineEditorProvider>
  );
};

export default TimelineEditorComposition;
