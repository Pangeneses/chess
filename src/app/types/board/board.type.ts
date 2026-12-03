import * as THREE from 'three';

import { Color, PieceType } from '@app/types/chess/chess.type';

export type Glow = 'none' | 'selected' | 'target' | 'legal' | 'illegal';

export interface GlowSetting { color: number; intensity: number; }

export interface Promotion { color: Color; type: PieceType; file: number; rank: number; }

export interface Tile { root: THREE.Object3D; materials: THREE.MeshStandardMaterial[]; }

export interface Tween { obj: THREE.Object3D; from: THREE.Vector3; to: THREE.Vector3; t: number; arc: number; done: () => void; }
