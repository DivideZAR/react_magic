import { useMemo, useState, useEffect } from 'react';

interface ThumbnailCache {
  [frame: number]: string;
}

export const useThumbnailGenerator = (
  durationInFrames: number,
  thumbnailInterval: number = 5,
  width: number = 100,
  height: number = 56
) => {
  const [cache, setCache] = useState<ThumbnailCache>({});

  // Generate thumbnails for all frames at the specified interval
  const generateThumbnails = useMemo(() => {
    const thumbnails: ThumbnailCache = {};

    for (let frame = 0; frame <= durationInFrames; frame += thumbnailInterval) {
      // In a real implementation, this would capture the actual frame
      // For now, we'll generate a placeholder SVG
      const hue = (frame / durationInFrames) * 360;
      thumbnails[frame] =
        `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="hsl(${hue}, 70%, 50%)"/><text x="${width / 2}" y="${height / 2}" font-size="12" text-anchor="middle" dominant-baseline="middle" fill="white">${frame}</text></svg>`;
    }

    return thumbnails;
  }, [durationInFrames, thumbnailInterval, width, height]);

  // Update cache when memoized thumbnails change
  useEffect(() => {
    setCache(generateThumbnails);
  }, [generateThumbnails]);

  const getThumbnail = (frame: number): string => {
    // Round to nearest interval to find closest cached thumbnail
    const roundedFrame = Math.round(frame / thumbnailInterval) * thumbnailInterval;
    return cache[roundedFrame] || cache[0] || '';
  };

  const preloadThumbnails = async (frames: number[]) => {
    // In a real implementation, this would pre-render frames
    // For now, we'll just ensure they're in the cache
    const newCache = { ...cache };
    let updated = false;

    for (const frame of frames) {
      if (!(frame in newCache)) {
        const hue = (frame / durationInFrames) * 360;
        newCache[frame] =
          `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="hsl(${hue}, 70%, 50%)"/><text x="${width / 2}" y="${height / 2}" font-size="12" text-anchor="middle" dominant-baseline="middle" fill="white">${frame}</text></svg>`;
        updated = true;
      }
    }

    if (updated) {
      setCache(newCache);
    }
  };

  return {
    getThumbnail,
    preloadThumbnails,
    thumbnailCount: Object.keys(cache).length,
    cache,
  };
};
