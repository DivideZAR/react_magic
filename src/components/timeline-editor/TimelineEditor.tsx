import React, { useState, useEffect, useCallback } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export interface Keyframe {
  id: string;
  time: number; // in frames
  properties: Record<string, any>;
  label?: string;
}

export interface TimelineTrack {
  id: string;
  name: string;
  keyframes: Keyframe[];
  color: string;
}

export interface TimelineEditorProps {
  tracks: TimelineTrack[];
  onTracksChange?: (tracks: TimelineTrack[]) => void;
  durationInFrames: number;
  fps: number;
}

export const TimelineEditor: React.FC<TimelineEditorProps> = ({
  tracks,
  onTracksChange,
  durationInFrames,
  fps,
}) => {
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);
  const [selectedKeyframe, setSelectedKeyframe] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  // Use Remotion's current frame when available
  const remotionFrame = useCurrentFrame();
  const { fps: remotionFps } = useVideoConfig();

  // Sync with Remotion's frame when in preview
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Only update when not manually scrubbing
      setCurrentTime(remotionFrame);
    }
  }, [remotionFrame]);

  const handleAddKeyframe = (trackId: string) => {
    if (!onTracksChange) return;

    const newKeyframe: Keyframe = {
      id: `kf_${Date.now()}`,
      time: currentTime,
      properties: {},
      label: `Keyframe at ${Math.round(currentTime / fps)}s`,
    };

    const updatedTracks = tracks.map((track) =>
      track.id === trackId
        ? { ...track, keyframes: [...track.keyframes, newKeyframe].sort((a, b) => a.time - b.time) }
        : track
    );

    onTracksChange(updatedTracks);
  };

  const handleDeleteKeyframe = (trackId: string, keyframeId: string) => {
    if (!onTracksChange) return;

    const updatedTracks = tracks.map((track) =>
      track.id === trackId
        ? { ...track, keyframes: track.keyframes.filter((kf) => kf.id !== keyframeId) }
        : track
    );

    onTracksChange(updatedTracks);
    if (selectedKeyframe === keyframeId) {
      setSelectedKeyframe(null);
    }
  };

  const handleTimeChange = (newTime: number) => {
    if (newTime >= 0 && newTime <= durationInFrames) {
      setCurrentTime(newTime);
    }
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleScrub = (time: number) => {
    handleTimeChange(time);
  };

  // Calculate pixels per second for the timeline display
  const pixelsPerSecond = 100 * zoomLevel;
  const totalTimeSeconds = durationInFrames / fps;
  const totalWidth = pixelsPerSecond * totalTimeSeconds;

  return (
    <div className="timeline-editor" style={{ fontFamily: 'Arial, sans-serif' }}>
      <div className="timeline-controls">
        <button onClick={handlePlayPause}>{isPlaying ? '⏸ Pause' : '▶ Play'}</button>
        <div className="time-display">
          Time: {Math.floor(currentTime / fps)}s {currentTime % fps}f
        </div>
        <div className="zoom-control">
          <label htmlFor="zoom-slider">Zoom:</label>
          <input
            id="zoom-slider"
            type="range"
            min="0.5"
            max="3"
            step="0.1"
            value={zoomLevel}
            onChange={(e) => setZoomLevel(parseFloat(e.target.value))}
          />
          <span>{zoomLevel.toFixed(1)}x</span>
        </div>
      </div>

      <div className="timeline-header">
        <div className="track-names" style={{ minWidth: '150px' }}></div>
        <div
          className="timeline-ruler"
          style={{
            width: `${totalWidth}px`,
            height: '30px',
            position: 'relative',
            border: '1px solid #ccc',
            overflowX: 'auto',
          }}
        >
          {/* Time markers */}
          {Array.from({ length: Math.ceil(totalTimeSeconds) + 1 }).map((_, i) => (
            <div
              key={`marker-${i}`}
              style={{
                position: 'absolute',
                left: `${i * pixelsPerSecond}px`,
                top: 0,
                height: '100%',
                borderLeft: '1px solid #ddd',
              }}
            >
              <span style={{ fontSize: '10px', paddingLeft: '2px' }}>{i}s</span>
            </div>
          ))}
        </div>
      </div>

      <div className="timeline-tracks" style={{ display: 'flex', flexDirection: 'column' }}>
        {tracks.map((track) => (
          <TimelineTrackRow
            key={track.id}
            track={track}
            currentTime={currentTime}
            selectedTrack={selectedTrack}
            selectedKeyframe={selectedKeyframe}
            onSelectTrack={() => setSelectedTrack(track.id)}
            onSelectKeyframe={setSelectedKeyframe}
            onAddKeyframe={() => handleAddKeyframe(track.id)}
            onDeleteKeyframe={handleDeleteKeyframe}
            onScrub={handleScrub}
            pixelsPerSecond={pixelsPerSecond}
            fps={fps}
          />
        ))}
      </div>

      <div
        className="playhead"
        style={{
          position: 'absolute',
          left: `${(currentTime / fps) * pixelsPerSecond}px`,
          top: '60px',
          width: '2px',
          height: 'calc(100% - 60px)',
          backgroundColor: 'red',
          zIndex: 10,
        }}
      ></div>
    </div>
  );
};

interface TimelineTrackRowProps {
  track: TimelineTrack;
  currentTime: number;
  selectedTrack: string | null;
  selectedKeyframe: string | null;
  onSelectTrack: () => void;
  onSelectKeyframe: (id: string) => void;
  onAddKeyframe: () => void;
  onDeleteKeyframe: (trackId: string, keyframeId: string) => void;
  onScrub: (time: number) => void;
  pixelsPerSecond: number;
  fps: number;
}

const TimelineTrackRow: React.FC<TimelineTrackRowProps> = ({
  track,
  currentTime,
  selectedTrack,
  selectedKeyframe,
  onSelectTrack,
  onSelectKeyframe,
  onAddKeyframe,
  onDeleteKeyframe,
  onScrub,
  pixelsPerSecond,
  fps,
}) => {
  return (
    <div
      className="track-row"
      style={{
        display: 'flex',
        borderBottom: '1px solid #eee',
        backgroundColor: selectedTrack === track.id ? '#f0f8ff' : 'white',
        height: '60px',
      }}
      onClick={onSelectTrack}
    >
      <div
        className="track-name"
        style={{
          minWidth: '150px',
          padding: '10px',
          backgroundColor: track.color + '20', // Lightened color
          borderRight: '1px solid #eee',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span>{track.name}</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddKeyframe();
          }}
        >
          + KF
        </button>
      </div>

      <div
        className="track-timeline"
        style={{
          position: 'relative',
          flex: 1,
          height: '100%',
          cursor: 'pointer',
        }}
        onClick={(e) => {
          // Calculate time based on click position
          const rect = e.currentTarget.getBoundingClientRect();
          const position = e.clientX - rect.left;
          const timeInSeconds = position / pixelsPerSecond;
          const timeInFrames = Math.round(timeInSeconds * fps);
          onScrub(timeInFrames);
        }}
      >
        {/* Keyframes */}
        {track.keyframes.map((keyframe) => {
          const position = (keyframe.time / fps) * pixelsPerSecond;
          return (
            <div
              key={keyframe.id}
              className={`keyframe ${selectedKeyframe === keyframe.id ? 'selected' : ''}`}
              style={{
                position: 'absolute',
                left: `${position - 5}px`,
                top: '50%',
                transform: 'translateY(-50%)',
                width: '10px',
                height: '10px',
                backgroundColor: selectedKeyframe === keyframe.id ? 'red' : track.color,
                borderRadius: '50%',
                cursor: 'pointer',
                border: selectedKeyframe === keyframe.id ? '2px solid white' : '1px solid black',
                zIndex: 5,
              }}
              onClick={(e) => {
                e.stopPropagation();
                onSelectKeyframe(keyframe.id);
              }}
            />
          );
        })}

        {/* Line connecting keyframes */}
        {track.keyframes.length > 1 &&
          track.keyframes
            .sort((a, b) => a.time - b.time)
            .map((keyframe, idx, arr) => {
              if (idx === arr.length - 1) return null;

              const currentPosition = (keyframe.time / fps) * pixelsPerSecond;
              const nextPosition = (arr[idx + 1].time / fps) * pixelsPerSecond;

              return (
                <div
                  key={`line-${keyframe.id}`}
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: `${currentPosition}px`,
                    width: `${nextPosition - currentPosition}px`,
                    height: '2px',
                    backgroundColor: track.color + '80', // Semi-transparent
                    transform: 'translateY(-50%)',
                  }}
                />
              );
            })}
      </div>
    </div>
  );
};
