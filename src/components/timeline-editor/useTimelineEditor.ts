import { useState, useEffect } from 'react';
import { interpolate } from 'remotion';
import { Keyframe, TimelineTrack } from './TimelineEditor';

export interface AnimationState {
  tracks: TimelineTrack[];
  currentTime: number;
  isPlaying: boolean;
}

export const useTimelineEditor = (durationInFrames: number, fps: number) => {
  const [tracks, setTracks] = useState<TimelineTrack[]>([]);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Initialize with sample tracks if none exist
  useEffect(() => {
    if (tracks.length === 0) {
      setTracks([
        {
          id: 'track-1',
          name: 'Position Track',
          keyframes: [
            {
              id: 'kf-1',
              time: 0,
              properties: { x: 0, y: 0 },
              label: 'Start Position',
            },
            {
              id: 'kf-2',
              time: fps * 2, // 2 seconds
              properties: { x: 100, y: 50 },
              label: 'Mid Position',
            },
            {
              id: 'kf-3',
              time: fps * 4, // 4 seconds
              properties: { x: 200, y: 0 },
              label: 'End Position',
            },
          ],
          color: '#3498db',
        },
        {
          id: 'track-2',
          name: 'Opacity Track',
          keyframes: [
            {
              id: 'kf-4',
              time: 0,
              properties: { opacity: 0 },
              label: 'Hidden',
            },
            {
              id: 'kf-5',
              time: fps * 1, // 1 second
              properties: { opacity: 1 },
              label: 'Visible',
            },
            {
              id: 'kf-6',
              time: fps * 4, // 4 seconds
              properties: { opacity: 0.5 },
              label: 'Semi-transparent',
            },
          ],
          color: '#e74c3c',
        },
      ]);
    }
  }, [tracks.length, fps]);

  // Playback simulation
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          const nextTime = prev + 1;
          if (nextTime >= durationInFrames) {
            setIsPlaying(false);
            return durationInFrames;
          }
          return nextTime;
        });
      }, 1000 / fps); // Match the FPS
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, durationInFrames, fps]);

  const addTrack = (track: Omit<TimelineTrack, 'id'>) => {
    const newTrack: TimelineTrack = {
      ...track,
      id: `track-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    };
    setTracks([...tracks, newTrack]);
  };

  const updateTrack = (trackId: string, updatedTrack: Partial<TimelineTrack>) => {
    setTracks(
      tracks.map((track) => (track.id === trackId ? { ...track, ...updatedTrack } : track))
    );
  };

  const deleteTrack = (trackId: string) => {
    setTracks(tracks.filter((track) => track.id !== trackId));
  };

  const addKeyframe = (trackId: string, keyframe: Omit<Keyframe, 'id'>) => {
    const newKeyframe: Keyframe = {
      ...keyframe,
      id: `kf-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    };

    setTracks(
      tracks.map((track) =>
        track.id === trackId
          ? {
              ...track,
              keyframes: [...track.keyframes, newKeyframe].sort((a, b) => a.time - b.time),
            }
          : track
      )
    );
  };

  const updateKeyframe = (
    trackId: string,
    keyframeId: string,
    updatedKeyframe: Partial<Keyframe>
  ) => {
    setTracks(
      tracks.map((track) => {
        if (track.id === trackId) {
          return {
            ...track,
            keyframes: track.keyframes.map((kf) =>
              kf.id === keyframeId ? { ...kf, ...updatedKeyframe } : kf
            ),
          };
        }
        return track;
      })
    );
  };

  const deleteKeyframe = (trackId: string, keyframeId: string) => {
    setTracks(
      tracks.map((track) =>
        track.id === trackId
          ? { ...track, keyframes: track.keyframes.filter((kf) => kf.id !== keyframeId) }
          : track
      )
    );
  };

  const play = () => setIsPlaying(true);
  const pause = () => setIsPlaying(false);
  const stop = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };
  const seekTo = (time: number) => {
    if (time >= 0 && time <= durationInFrames) {
      setCurrentTime(time);
    }
  };

  // Calculate interpolated values for all tracks at the current time
  const getInterpolatedValues = () => {
    const values: Record<string, any> = {};

    tracks.forEach((track) => {
      track.keyframes.forEach((kf, idx) => {
        // Find the next keyframe to interpolate towards
        const nextKf = track.keyframes[idx + 1];

        if (nextKf && currentTime >= kf.time && currentTime <= nextKf.time) {
          // Interpolate between current and next keyframe
          const progress = (currentTime - kf.time) / (nextKf.time - kf.time);

          // Interpolate each property
          Object.entries(kf.properties).forEach(([prop, startValue]) => {
            const endValue = nextKf.properties[prop];

            if (typeof startValue === 'number' && typeof endValue === 'number') {
              const interpolatedValue = startValue + (endValue - startValue) * progress;
              values[`${track.id}_${prop}`] = interpolatedValue;
            } else {
              // For non-numeric values, use the start value until the next keyframe
              values[`${track.id}_${prop}`] = currentTime < nextKf.time ? startValue : endValue;
            }
          });
        } else if (currentTime >= kf.time && !nextKf) {
          // If this is the last keyframe, use its values
          Object.entries(kf.properties).forEach(([prop, value]) => {
            values[`${track.id}_${prop}`] = value;
          });
        } else if (currentTime <= kf.time && idx === 0) {
          // If this is the first keyframe and we're before it, use its values
          Object.entries(kf.properties).forEach(([prop, value]) => {
            values[`${track.id}_${prop}`] = value;
          });
        }
      });
    });

    return values;
  };

  return {
    tracks,
    currentTime,
    isPlaying,
    addTrack,
    updateTrack,
    deleteTrack,
    addKeyframe,
    updateKeyframe,
    deleteKeyframe,
    play,
    pause,
    stop,
    seekTo,
    getInterpolatedValues,
  };
};
