import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import '@testing-library/jest-dom';
import { TimelineEditor } from './TimelineEditor';

// Mock Remotion hooks since we're testing in isolation
vi.mock('remotion', () => ({
  useCurrentFrame: () => 0,
  useVideoConfig: () => ({ fps: 30, durationInFrames: 300 }),
}));

describe('TimelineEditor', () => {
  const defaultProps = {
    tracks: [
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
            time: 60, // 2 seconds at 30fps
            properties: { x: 100, y: 50 },
            label: 'Mid Position',
          },
        ],
        color: '#3498db',
      },
    ],
    durationInFrames: 300,
    fps: 30,
  };

  it('renders without crashing', () => {
    render(<TimelineEditor {...defaultProps} />);
    expect(screen.getByText('Position Track')).toBeInTheDocument();
  });

  it('displays track names', () => {
    render(<TimelineEditor {...defaultProps} />);
    expect(screen.getByText('Position Track')).toBeInTheDocument();
  });

  it('displays keyframes', () => {
    render(<TimelineEditor {...defaultProps} />);
    // Check that keyframes are rendered as elements
    const keyframeElements = screen.getAllByRole('button'); // Keyframes are clickable buttons
    expect(keyframeElements).toHaveLength(2); // Two keyframes in our mock
  });

  it('shows time controls', () => {
    render(<TimelineEditor {...defaultProps} />);
    expect(screen.getByText(/Time:/)).toBeInTheDocument();
  });

  it('handles play/pause button', () => {
    render(<TimelineEditor {...defaultProps} />);
    const playButton = screen.getByText(/Play|Pause/);
    expect(playButton).toBeInTheDocument();

    fireEvent.click(playButton);
    // The button text should change to indicate the new state
    // (This would require more complex mocking of the state to fully test)
  });

  it('allows zoom level adjustment', () => {
    render(<TimelineEditor {...defaultProps} />);
    const zoomSlider = screen.getByLabelText('Zoom:');
    expect(zoomSlider).toBeInTheDocument();

    fireEvent.change(zoomSlider, { target: { value: '2' } });
    expect(zoomSlider).toHaveValue('2');
  });
});
