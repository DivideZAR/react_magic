import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MultiFormatExporter, ExportOptions } from './MultiFormatExporter';

// Mock Three.js
vi.mock('three', async () => {
  const actual = await import('three');

  class MockScene {
    children: any[] = [];
    traverse = vi.fn();
    clone = vi.fn().mockImplementation(() => ({
      traverse: vi.fn(),
      children: [],
      add: vi.fn(),
      remove: vi.fn(),
    }));
    add = vi.fn();
    remove = vi.fn();
  }

  return {
    ...actual,
    Scene: MockScene,
    Camera: class Camera {},
    Object3D: class Object3D {
      visible = true;
    },
  };
});

// Mock Three.js exporters
vi.mock('three/addons/exporters/GLTFExporter.js', () => ({
  GLTFExporter: class {
    parse = vi.fn().mockImplementation((input, onDone, onError, options) => {
      // Simulate successful export
      setTimeout(() => onDone(new ArrayBuffer(1024)), 0);
    });
  },
}));

vi.mock('three/addons/exporters/OBJExporter.js', () => ({
  OBJExporter: class {
    parse = vi.fn().mockReturnValue('mock obj content');
  },
}));

describe('MultiFormatExporter', () => {
  let exporter: MultiFormatExporter;

  beforeEach(() => {
    exporter = new MultiFormatExporter();
  });

  afterEach(() => {
    exporter.dispose();
  });

  it('should initialize without errors', () => {
    expect(exporter).toBeInstanceOf(MultiFormatExporter);
  });

  it('should export to GLB format', async () => {
    const mockScene: any = { clone: vi.fn().mockReturnValue({}) };
    const mockCamera: any = {};

    const options: ExportOptions = {
      format: 'glb',
      frame: 30,
      includeAnimations: false,
    };

    const result = await exporter.exportScene({
      scene: mockScene,
      camera: mockCamera,
      frame: 30,
      options,
    });

    expect(result.success).toBe(true);
    expect(result.format).toBe('glb');
    expect(result.frame).toBe(30);
    expect(result.data).toBeInstanceOf(ArrayBuffer);
  });

  it('should export to GLTF format', async () => {
    const mockScene: any = { clone: vi.fn().mockReturnValue({}) };
    const mockCamera: any = {};

    const options: ExportOptions = {
      format: 'gltf',
      frame: 60,
      includeAnimations: true,
    };

    const result = await exporter.exportScene({
      scene: mockScene,
      camera: mockCamera,
      frame: 60,
      options,
    });

    expect(result.success).toBe(true);
    expect(result.format).toBe('gltf');
    expect(result.frame).toBe(60);
  });

  it('should export to OBJ format', async () => {
    const mockScene: any = { clone: vi.fn().mockReturnValue({}) };
    const mockCamera: any = {};

    const options: ExportOptions = {
      format: 'obj',
      frame: 45,
      onlyVisible: true,
    };

    const result = await exporter.exportScene({
      scene: mockScene,
      camera: mockCamera,
      frame: 45,
      options,
    });

    if (!result.success) {
      console.error('Export failed:', result.errors);
      throw new Error(`Export failed: ${result.errors?.join(', ')}`);
    }

    expect(result.success).toBe(true);
    expect(result.format).toBe('obj');
    expect(result.frame).toBe(45);
    expect(result.data).toBe('mock obj content');
  });

  it('should handle export errors', async () => {
    const mockScene: any = { clone: vi.fn().mockReturnValue({}) };
    const mockCamera: any = {};

    // Create an exporter with a failing GLTF exporter
    const failingExporter = new MultiFormatExporter();
    failingExporter['gltfExporter'].parse = vi.fn().mockImplementation((input, onDone, onError) => {
      setTimeout(() => onError(new Error('Mock export error')), 0);
    });

    const options: ExportOptions = {
      format: 'glb',
      frame: 10,
      includeAnimations: false,
    };

    const result = await failingExporter.exportScene({
      scene: mockScene,
      camera: mockCamera,
      frame: 10,
      options,
    });

    expect(result.success).toBe(false);
    expect(result.format).toBe('glb');
    expect(result.frame).toBe(10);
    expect(result.errors).toBeDefined();
    expect(result.errors?.length).toBeGreaterThan(0);
  });

  it('should return correct file extensions', () => {
    expect(MultiFormatExporter.getFileExtension('gltf')).toBe('.gltf');
    expect(MultiFormatExporter.getFileExtension('glb')).toBe('.glb');
    expect(MultiFormatExporter.getFileExtension('obj')).toBe('.obj');
  });

  it('should prepare scene for export respecting visibility option', () => {
    const mockScene: any = {
      clone: vi.fn().mockReturnValue({ traverse: vi.fn() }),
    };

    const options: ExportOptions = {
      format: 'obj',
      frame: 0,
      onlyVisible: true,
    };

    // This should not throw an error
    const preparedScene = exporter['prepareSceneForExport'](mockScene, options);
    expect(preparedScene).toBeDefined();
  });
});
