import * as THREE from 'three';

export interface ThreeLight {
  index?: number;  

  // Common to all lights
  type: 'ambient' | 'directional' | 'point' | 'spot' | 'hemisphere';
  color?: THREE.Color | string | number;
  intensity?: number;

  // Position (for non-ambient lights)
  position?: [number, number, number];

  // DirectionalLight + SpotLight
  castShadow?: boolean;
  shadowResolution?: number; // e.g., 1024, 2048
  shadowBias?: number;

  // DirectionalLight only
  target?: [number, number, number];

  // PointLight only
  distance?: number;
  decay?: number;

  // SpotLight only
  angle?: number;
  penumbra?: number;

  // HemisphereLight only
  groundColor?: THREE.Color | string | number;
}

export interface StoredLight {
  config: ThreeLight;
  instance: THREE.Light;
}
