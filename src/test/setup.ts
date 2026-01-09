import { expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';
import { ResizeObserver } from '@juggle/resize-observer';

// Polyfill ResizeObserver for JSDOM test environment
global.ResizeObserver = ResizeObserver;

// Extend Vitest's expect with Testing Library matchers
expect.extend(matchers);

afterEach(() => {
  cleanup();
});
