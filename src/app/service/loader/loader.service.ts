import { Injectable } from '@angular/core';

import * as THREE from 'three';

import { FactoryService } from '../factory/factory.service';
import { LogicService } from '../logic/logic.service';

import { Color, PieceType } from '@app/types/chess/chess.type';
import { BoardService } from '../board/board.service';

import { ThreeCamera } from '@app/types/camera/camera.type';

const FILES = 'abcdefgh';
const PIECE_MODEL: Record<PieceType, string> = {
  p: 'Pond',
  n: 'Knight',
  b: 'Bishop',
  r: 'Rook',
  q: 'Queen',
  k: 'King',
};

@Injectable({
  providedIn: 'root',
})
export class LoaderService {
  tileGroup: THREE.Group | null = null;

  constructor(
    public factory: FactoryService,
    private logic: LogicService,
    private board: BoardService,
  ) {
    this.factory.tileGroup$.subscribe((tileGroup) => {
      if (!tileGroup) return;
      this.tileGroup = tileGroup;
    });

    this.board.promotion$.subscribe((p) => this.loadPiece(p.color, p.type, p.file, p.rank));
  }

  load(width: number, height: number, canvas: HTMLCanvasElement) {
    this.loadRenderer(width, height, canvas);
    this.loadLights();
    this.loadCameras(width, height);
    this.loadAssets();
  }

  loadRenderer(width: number, height: number, canvas: HTMLCanvasElement) {
    this.factory.createRenderer(
      {
        antialias: true,
        clearColor: 0x505050,
        toneMapping: THREE.ACESFilmicToneMapping,
        shadowEnabled: true,
        width: width,
        height: height,
        alpha: true,
        clearAlpha: 0,
        dracoDecoderPath: '/public/draco/',
        ktx2TranscoderPath: '/public/basis/',
      },
      canvas,
    );
  }

  loadLights() {
    this.factory.createLight({
      type: 'directional',
      color: 0xffffff,
      intensity: 1.2,
      position: [5, 10, 5],
      target: [0, 0, 0.2],
      castShadow: true,
      shadowResolution: 2048,
    });

    this.factory.createLight({
      type: 'directional',
      color: 0xffffff,
      intensity: 1.2,
      position: [-5, 10, -5],
      target: [0, 0, 0.2],
      castShadow: true,
      shadowResolution: 2048,
    });

    this.factory.createLight({
      type: 'hemisphere',
      color: 0xffffff,
      groundColor: 0x444444,
      intensity: 1.5,
    });
  }

  loadCameras(width: number, height: number) {
    const cameraConfig: ThreeCamera = {
      type: 'perspective',
      fov: 60,
      near: 0.1,
      far: 1000,
      position: [0.5, 0.5, 0.5],
      lookAt: [0.1, 0, 0.1],
      enableControls: true,
      controlsTarget: [0, 1, 0],
    };

    this.factory.createCamera(cameraConfig, width / height);
  }

  loadAssets() {
    this.factory.createAsset({
      id: 'chessboard',
      path: '/public/models/chessboard/Frame.glb',
      type: 'glb',
      position: [0, 0, 0],
      scale: 1.2,
      castShadow: true,
      receiveShadow: true,
      playAnimation: false,
    });

    // 64 tiles
    for (let file = 0; file < 8; file++) {
      for (let rank = 0; rank < 8; rank++) {
        const name = FILES[file] + (rank + 1);
        this.factory.createAsset({
          id: name.toUpperCase(),
          path: `/public/models/chessboard/${name.toUpperCase()}.glb`,
          type: 'glb',
          position: this.world(file, rank, 0),
          scale: 1.2,
          castShadow: true,
          receiveShadow: true,
          playAnimation: false,
          onLoaded: (asset) => {
            asset.userData = { name, file, rank };
            this.tileGroup?.add(asset);
            this.board.addTile(name, asset);
          },
        });
      }
    }

    // pieces — wherever the board state says they are
    this.loadPieces();
  }

  loadPieces() {
    for (let rank = 0; rank < 8; rank++) {
      for (let file = 0; file < 8; file++) {
        const p = this.logic.board[rank][file];
        if (p.color === '') continue;
        this.loadPiece(p.color, p.type as PieceType, file, rank);
      }
    }
  }

  // one piece on a square — used for the starting position and for promotions
  loadPiece(color: Color, type: PieceType, file: number, rank: number) {
    const colour = color === 'w' ? 'White' : 'Black';
    const model = PIECE_MODEL[type];
    const name = FILES[file] + (rank + 1);
    this.factory.createAsset({
      id: `${color}${type}${name}`,
      path: `/public/models/${colour.toLowerCase()}${model.toLowerCase()}/${colour}${model}.glb`,
      type: 'glb',
      position: this.world(file, rank, 0.055),
      scale: 0.6,
      rotation: type === 'n' && color === 'w' ? [0, Math.PI, 0] : undefined,
      castShadow: true,
      playAnimation: false,
      onLoaded: (asset) => this.board.addPiece(name, asset),
    });
  }

  // square → world position on the board
  world(file: number, rank: number, y: number): [number, number, number] {
    return [-0.231 + file * 0.066, y, 0.231 - rank * 0.066];
  }
}
