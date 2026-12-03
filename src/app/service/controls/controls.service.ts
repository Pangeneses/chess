import { Injectable, OnInit } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

import * as THREE from 'three';
import { OrbitControls } from 'three-stdlib';

import { FactoryService } from '../factory/factory.service';

@Injectable({
  providedIn: 'root',
})
export class ControlsService {
  private controlsSubject = new BehaviorSubject<OrbitControls | null>(null);
  controls$ = this.controlsSubject.asObservable();

  private raycasterSubject = new BehaviorSubject<THREE.Raycaster | null>(null);
  raycaster$ = this.raycasterSubject.asObservable();

  private pointerSubject = new BehaviorSubject<THREE.Vector2 | null>(null);
  pointer$ = this.pointerSubject.asObservable();

  private tileSubject = new BehaviorSubject<string>('');
  tile$ = this.tileSubject.asObservable();

  private clickSubject = new Subject<string>();
  click$ = this.clickSubject.asObservable();

  private shiftDown = false;
  private downAt = new THREE.Vector2();

  constructor(private factory: FactoryService) {
    this.raycasterSubject.next(new THREE.Raycaster());
    this.pointerSubject.next(new THREE.Vector2());

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Control') {
        this.shiftDown = true;
        this.updateControlState();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.key === 'Control') {
        this.shiftDown = false;
        this.updateControlState();
      }
    });
    
    window.addEventListener('blur', () => {
      this.shiftDown = false;
      this.updateControlState();
    });
    window.addEventListener('pointermove', (e) => this.updatePointer(e));

    // a click is a press + release on the canvas that didn't drag (and isn't an Alt-orbit)
    window.addEventListener('pointerdown', (e) => this.downAt.set(e.clientX, e.clientY));
    window.addEventListener('pointerup', (e) => {
      const renderer = this.factory.webGL()?.instance;
      if (!renderer || e.target !== renderer.domElement || this.shiftDown) return;
      if (this.downAt.distanceTo(new THREE.Vector2(e.clientX, e.clientY)) > 5) return;
      this.updatePointer(e);   // touch has no pointermove before the tap
      this.clickSubject.next(this.tileSubject.value);
    });

    this.pointer$.subscribe(() => {
      const hit = this.raycastTiles();
      if (hit) {
        this.tileSubject.next(hit.userData['name']);
      } else {
        this.tileSubject.next('');
      }
    });
  }

  private updatePointer(event: PointerEvent) {
    const renderer = this.factory.webGL()?.instance;
    if (!renderer) return;

    const rect = renderer.domElement.getBoundingClientRect();

    const pointer = new THREE.Vector2();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.pointerSubject.next(pointer);
  }

  private updateControlState() {
    const controls = this.controlsSubject.value;
    if (!controls) return;

    const active = this.shiftDown;
    controls.enableRotate = active;
    controls.enablePan = active;
    controls.enableZoom = active;
  }

  createControls(camera: THREE.Camera, renderer: THREE.WebGLRenderer) {
    const controls = new OrbitControls(
      camera as THREE.PerspectiveCamera | THREE.OrthographicCamera,
      renderer.domElement,
    );

    controls.enableDamping = true;
    controls.dampingFactor = 0.1;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableRotate = false;

    this.controlsSubject.next(controls);
  }

  raycastTiles() {
    const raycaster = this.raycasterSubject.value;
    const pointer = this.pointerSubject.value;
    const camera = this.factory.camera(0)?.instance;
    const tileGroup = this.factory.group();
    const pieceGroup = this.factory.pieceGroup();

    if (!raycaster || !pointer || !camera || !tileGroup) return null;

    raycaster.setFromCamera(pointer, camera);

    // pieces carry their square in userData.name, so pointing at a piece = pointing at its tile
    const hits = raycaster.intersectObjects([...tileGroup.children, ...pieceGroup.children], true);
    if (hits.length === 0) return null;

    // climb to the root we added to a group; GLTF also puts mesh names in userData.name
    let obj: THREE.Object3D | null = hits[0].object;
    while (obj && obj.parent !== tileGroup && obj.parent !== pieceGroup) {
      obj = obj.parent;
    }

    return obj;
  }
}
