import * as THREE from 'three';

export interface ThreeCamera {
  // Camera type
  type: 'perspective' | 'orthographic';

  // Shared transform
  position?: [number, number, number];
  rotation?: [number, number, number]; // radians
  lookAt?: [number, number, number];

  // PerspectiveCamera
  fov?: number;               // default 50
  near?: number;              // default 0.1
  far?: number;               // default 2000

  // OrthographicCamera
  left?: number;
  right?: number;
  top?: number;
  bottom?: number;

  // Controls (optional)
  enableControls?: boolean;
  controlsTarget?: [number, number, number];
  minDistance?: number;
  maxDistance?: number;
  enableDamping?: boolean;
  dampingFactor?: number;
}

export interface StoredCamera {
  config: ThreeCamera;
  instance: THREE.Camera;
}
