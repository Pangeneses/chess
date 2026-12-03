import * as THREE from 'three';

export interface ThreeRenderer {
  // Canvas & DOM
  domElement?: HTMLCanvasElement;
  antialias?: boolean;
  alpha?: boolean;
  preserveDrawingBuffer?: boolean;

  // Size & resolution
  pixelRatio?: number;
  width?: number;
  height?: number;

  // Background
  clearColor?: THREE.Color | string | number;
  clearAlpha?: number;

  // Render behavior
  autoClear?: boolean;
  autoClearColor?: boolean;
  autoClearDepth?: boolean;
  autoClearStencil?: boolean;

  // Tone mapping & color space
  outputColorSpace?: THREE.ColorSpace;
  toneMapping?: THREE.ToneMapping;
  toneMappingExposure?: number;

  // Shadows
  shadowEnabled?: boolean;
  shadowType?: THREE.ShadowMapType;

  // Clipping
  localClippingEnabled?: boolean;
  clippingPlanes?: THREE.Plane[];

  // Sorting
  sortObjects?: boolean;

  // Debug / info
  checkShaderErrors?: boolean;

  dracoDecoderPath?: string;
  ktx2TranscoderPath?: string;
}

export interface StoredRenderer {
  config: ThreeRenderer;
  instance: THREE.WebGLRenderer;
}
