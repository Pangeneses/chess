import { Component, AfterViewInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';

import * as THREE from 'three';
import { OrbitControls } from 'three-stdlib';

import { OpponentService } from '@app/service/opponent/opponent.service';
import { FactoryService } from '../../service/factory/factory.service';
import { LoaderService } from '@app/service/loader/loader.service';
import { ControlsService } from '@app/service/controls/controls.service';
import { BoardService } from '@app/service/board/board.service';

import { StoredCamera } from '@app/types/camera/camera.type';
import { StoredRenderer } from '@app/types/renderer/renderer.type';

@Component({
  selector: 'app-component-chess',
  templateUrl: './chess.component.html',
  styleUrl: './chess.component.scss',
})
export class ChessComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private lastTime = performance.now();
  private running = false;

  // Local references populated by subscriptions
  private renderer: StoredRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private cameras: StoredCamera[] = [];
  private mixers: THREE.AnimationMixer[] = [];
  private controls: OrbitControls | null = null;
  levels = [
    { label: 'Beginner', depth: 1 },
    { label: 'Intermediate', depth: 3 },
    { label: 'Advanced', depth: 5 },
  ];
  level = 0;
  message = '';

  constructor(
    private loader: LoaderService,
    private factory: FactoryService,
    private controller: ControlsService,
    private board: BoardService,
    private opponent: OpponentService,
  ) {}

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    this.loader.load(width, height, canvas);

    // Subscribe to renderer
    this.factory.renderer$.subscribe((stored) => {
      this.renderer = stored ?? null;
    });

    // Subscribe to scene
    this.factory.scene$.subscribe((scene) => {
      this.scene = scene;
    });

    // Subscribe to cameras
    this.factory.camera$.subscribe((cams) => {
      this.cameras = cams.map((c) => c);
    });

    // Subscribe to mixers (if you add mixerSubject later)
    // this.factory.mixers$.subscribe(m => this.mixers = m);

    this.controller.controls$.subscribe(c => this.controls = c);

    this.board.message$.subscribe((m) => (this.message = m));

    this.startMessagePump();
  }

  ngOnDestroy(): void {
    this.running = false;
  }

  startMessagePump() {
    if (this.running) return;
    this.running = true;

    this.controller.createControls(this.cameras[0].instance, this.renderer!.instance);

    const loop = () => {
      if (!this.running) return;
      requestAnimationFrame(loop);

      const now = performance.now();
      const delta = Math.min((now - this.lastTime) / 1000, 0.05);   // a long stall (AI thinking) mustn't skip animations
      this.lastTime = now;

      // Update mixers
      this.mixers.forEach((m) => m.update(delta));

      // Piece move animations
      this.board.update(delta);

      // Update controls
      if (this.controls) {
        this.controls.update();
      }

      // Render
      if (this.renderer && this.scene && this.cameras.length > 0) {
        this.renderer.instance.render(this.scene, this.cameras[0].instance);
      }
    };

    loop();
  }

  cycleLevel() {
    this.level = (this.level + 1) % this.levels.length;
    this.opponent.depth = this.levels[this.level].depth;
  }

  restart() {
    this.board.restart();
    this.loader.loadPieces();
  }
}
