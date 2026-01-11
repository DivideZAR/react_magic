# Timeline Editor for React Magic

The Timeline Editor is a visual tool for adjusting keyframes and sequence duration without code. It provides a familiar timeline interface similar to professional animation software, allowing users to manipulate animations visually.

## Features

- **Visual Timeline Interface**: Drag-and-drop interface for managing keyframes
- **Multi-track Support**: Handle multiple animation properties simultaneously
- **Playback Controls**: Play, pause, and scrub through animations
- **Zoom Functionality**: Adjust timeline density for detailed editing
- **Real-time Preview**: See changes reflected immediately in the preview
- **Frame-based Editing**: Works with Remotion's frame-based animation system

## Components

### TimelineEditor
The main visual component that displays the timeline interface with tracks and keyframes.

### useTimelineEditor
Custom hook that manages the state and logic for the timeline editor, including:
- Track management (add, update, delete)
- Keyframe management (add, update, delete)
- Playback controls (play, pause, seek)
- Value interpolation between keyframes

### TimelineEditorContext
Context provider that makes timeline editor functionality available throughout the component tree.

## Usage

### Basic Setup

```tsx
import { TimelineEditorProvider } from './TimelineEditorContext';
import { TimelineEditor } from './TimelineEditor';

const MyAnimation = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const { tracks } = useTimelineEditorContext();
  
  return (
    <TimelineEditorProvider durationInFrames={durationInFrames} fps={fps}>
      <div>
        {/* Your animated content */}
        <TimelineEditor
          tracks={tracks}
          durationInFrames={durationInFrames}
          fps={fps}
        />
      </div>
    </TimelineEditorProvider>
  );
};
```

### Managing Animation Values

The timeline editor calculates interpolated values between keyframes:

```tsx
const { getInterpolatedValues } = useTimelineEditorContext();
const values = getInterpolatedValues();

// Access interpolated values
const positionX = values['track-1_x'];
const opacity = values['track-2_opacity'];
```

## API

### TimelineEditor Props
- `tracks`: Array of timeline tracks to display
- `onTracksChange`: Callback when tracks are modified
- `durationInFrames`: Total duration of the animation in frames
- `fps`: Frames per second of the animation

### Timeline Track Structure
```ts
interface TimelineTrack {
  id: string;
  name: string;
  keyframes: Keyframe[];
  color: string; // Color for the track in the UI
}
```

### Keyframe Structure
```ts
interface Keyframe {
  id: string;
  time: number; // Time in frames
  properties: Record<string, any>; // Animation properties
  label?: string; // Optional label for the keyframe
}
```

## Integration with Remotion

The timeline editor is designed to work seamlessly with Remotion's frame-based animation system:

- Uses `useCurrentFrame()` and `useVideoConfig()` for synchronization
- Converts time values to frame values using the FPS
- Provides interpolated values that can be used directly in Remotion animations

## Keyboard Shortcuts

- Spacebar: Play/pause playback
- Left/Right arrows: Seek backward/forward by one frame
- Shift + Left/Right: Seek backward/forward by one second

## Future Enhancements

- Copy/paste keyframes between tracks
- Animation curve visualization
- Batch keyframe operations
- Import/export timeline configurations
- Advanced easing function controls
- Layer grouping and hierarchy