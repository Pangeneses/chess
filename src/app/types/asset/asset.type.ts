import * as THREE from 'three';

export interface ThreeAsset {
  // Required
  id: string;                     // Unique ID for referencing the model
  path: string;                   // Path to .gltf / .glb in /assets
  type?: 'gltf' | 'glb';          // Optional, defaults to gltf

  // Transform
  position?: [number, number, number];
  rotation?: [number, number, number];  // In radians
  scale?: number | [number, number, number];

  // Shadows
  castShadow?: boolean;
  receiveShadow?: boolean;

  // Optional animation settings
  playAnimation?: boolean;
  animationIndex?: number;        // Which animation to play
  animationSpeed?: number;        // 1.0 = normal speed

  // Optional DRACO compression
  dracoDecoderPath?: string;

  // Optional KTX2 texture compression
  ktx2TranscoderPath?: string;

  // Optional callback after load
  onLoaded?: (model: THREE.Object3D) => void;
}

export interface StoredAsset {
  config: ThreeAsset;
  instance: THREE.Object3D;
}
