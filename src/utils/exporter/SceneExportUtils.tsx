import { useEffect, useRef } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { MultiFormatExporter, ExportOptions, ExportResult } from './MultiFormatExporter';
import * as THREE from 'three';

export interface ExportTriggerOptions extends ExportOptions {
  triggerFrame: number; // The frame at which to trigger the export
  onExportComplete?: (result: ExportResult) => void;
  onExportError?: (error: Error) => void;
}

/**
 * Custom hook to trigger exports at specific frames
 */
export const useFrameExport = (options: ExportTriggerOptions) => {
  const { triggerFrame, onExportComplete, onExportError, ...exportOptions } = options;
  const frame = useCurrentFrame();
  const hasExported = useRef(false);

  useEffect(() => {
    if (frame === triggerFrame && !hasExported.current) {
      hasExported.current = true;
      // Note: In a real implementation, we would need access to the Three.js scene
      // This is a simplified version that shows the concept
      console.log(`Export triggered at frame ${frame}`);
    }
  }, [frame, triggerFrame]);
};

/**
 * Component wrapper that enables exporting for Three.js scenes
 */
export interface SceneExporterProps {
  children: React.ReactNode;
  exportOptions?: ExportOptions;
  captureRef?: React.RefObject<THREE.Scene>;
  enabled?: boolean;
}

export const SceneExporter: React.FC<SceneExporterProps> = ({
  children,
  exportOptions,
  captureRef,
  enabled = true,
}) => {
  if (!enabled) {
    return <>{children}</>;
  }

  // In a real implementation, this would capture the scene at specific frames
  // and trigger the export process
  return <>{children}</>;
};

/**
 * Utility function to download exported data as a file
 */
export const downloadExportData = (
  data: ArrayBuffer | string,
  filename: string,
  mimeType?: string
) => {
  let blob: Blob;

  if (data instanceof ArrayBuffer) {
    blob = new Blob([data], { type: mimeType || 'application/octet-stream' });
  } else {
    blob = new Blob([data], { type: mimeType || 'text/plain' });
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

/**
 * Utility function to save exported data to a file
 */
export const saveExportToFile = async (
  data: ArrayBuffer | string,
  filepath: string,
  options?: { overwrite?: boolean }
): Promise<boolean> => {
  // This would require Node.js fs module in a real implementation
  // For browser environments, we'd use the downloadExportData function
  console.warn('saveExportToFile requires Node.js environment');
  return false;
};

/**
 * Hook to manage export queue
 */
export interface QueuedExport {
  id: string;
  frame: number;
  options: ExportOptions;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result?: ExportResult;
  timestamp: number;
}

export const useExportQueue = () => {
  const [queue, setQueue] = React.useState<QueuedExport[]>([]);
  const [activeExports, setActiveExports] = React.useState<string[]>([]);

  const addToQueue = (frame: number, options: ExportOptions) => {
    const newExport: QueuedExport = {
      id: `export-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      frame,
      options,
      status: 'pending',
      timestamp: Date.now(),
    };

    setQueue((prev) => [...prev, newExport]);
  };

  const processNext = async () => {
    const pending = queue.find((item) => item.status === 'pending');
    if (!pending || activeExports.includes(pending.id)) return;

    setActiveExports((prev) => [...prev, pending.id]);

    // Update status to processing
    setQueue((prev) =>
      prev.map((item) => (item.id === pending.id ? { ...item, status: 'processing' } : item))
    );

    try {
      // In a real implementation, this would call the actual export function
      // with access to the Three.js scene
      console.log(`Processing export for frame ${pending.frame}`);

      // Simulate export result
      const result: ExportResult = {
        success: true,
        format: pending.options.format,
        frame: pending.frame,
        data: new ArrayBuffer(0), // Placeholder
      };

      setQueue((prev) =>
        prev.map((item) =>
          item.id === pending.id ? { ...item, status: 'completed', result } : item
        )
      );
    } catch (error) {
      setQueue((prev) =>
        prev.map((item) =>
          item.id === pending.id
            ? {
                ...item,
                status: 'failed',
                result: {
                  success: false,
                  format: pending.options.format,
                  frame: pending.frame,
                  errors: [(error as Error).message],
                },
              }
            : item
        )
      );
    } finally {
      setActiveExports((prev) => prev.filter((id) => id !== pending.id));
    }
  };

  // Process queue items
  useEffect(() => {
    if (queue.some((item) => item.status === 'pending')) {
      processNext();
    }
  }, [queue]);

  return {
    queue,
    addToQueue,
    processNext,
    activeExports,
  };
};

// Need to define React here since it's used in the hook
declare const React: any;
