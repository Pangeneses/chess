import { Injectable } from '@angular/core';
import { BehaviorSubject, filter } from 'rxjs';

import * as THREE from 'three';
import { DRACOLoader, GLTFLoader, KTX2Loader } from 'three-stdlib';

import { ThreeRenderer, StoredRenderer } from '@app/types/renderer/renderer.type';
import { ThreeLight, StoredLight } from '@app/types/light/light.type';
import { ThreeCamera, StoredCamera } from '@app/types/camera/camera.type';
import { ThreeAsset, StoredAsset } from '@app/types/asset/asset.type';

@Injectable({
  providedIn: 'root',
})
export class FactoryService {
  private sceneSubject = new BehaviorSubject<THREE.Scene>(new THREE.Scene());
  scene$ = this.sceneSubject.asObservable();

  sceneReady$ = this.scene$.pipe(filter((scene) => !!scene));

  private rendererSubject = new BehaviorSubject<StoredRenderer | null>(null);
  renderer$ = this.rendererSubject.asObservable();

  rendererReady$ = this.renderer$.pipe(filter((r) => !!r));

  private lightSubject = new BehaviorSubject<StoredLight[]>([]);
  light$ = this.lightSubject.asObservable();

  private cameraSubject = new BehaviorSubject<StoredCamera[]>([]);
  camera$ = this.cameraSubject.asObservable();

  private assetSubject = new BehaviorSubject<StoredAsset[]>([]);
  asset$ = this.assetSubject.asObservable();

  private tileGroupSubject = new BehaviorSubject<THREE.Group>(new THREE.Group());
  tileGroup$ = this.tileGroupSubject.asObservable();

  private pieceGroupSubject = new BehaviorSubject<THREE.Group>(new THREE.Group());
  pieceGroup$ = this.pieceGroupSubject.asObservable();

  constructor() {
    const group = new THREE.Group();
    this.tileGroupSubject.next(group);
    this.scene.add(group);

    const pieces = new THREE.Group();
    this.pieceGroupSubject.next(pieces);
    this.scene.add(pieces);
  }

  get scene(): THREE.Scene {
    return this.sceneSubject.value;
  }

  webGL(): StoredRenderer | null {
    return this.rendererSubject.value;
  }

  light(i: number): StoredLight | null {
    return this.lightSubject.value[i];
  }

  camera(i: number): StoredCamera | null {
    return this.cameraSubject.value[i];
  }

  asset(id: string): StoredAsset | null {
    for (let asset of this.assetSubject.value) {
      if (asset.config.id === id) return asset;
    }
    return null;
  }

  group(): THREE.Group | null {
    return this.tileGroupSubject.value;
  }

  pieceGroup(): THREE.Group {
    return this.pieceGroupSubject.value;
  }

  clearScene() {
    const scene = this.sceneSubject.value;
    while (scene.children.length > 0) {
      scene.remove(scene.children[0]);
    }

    this.lightSubject.next([]);
    this.cameraSubject.next([]);
    this.assetSubject.next([]);
  }

  createRenderer(config: ThreeRenderer, canvas: HTMLCanvasElement) {
    let renderer: THREE.WebGLRenderer = new THREE.WebGLRenderer({
      canvas,
      antialias: config.antialias ?? true,
      alpha: config.alpha ?? false,
      preserveDrawingBuffer: config.preserveDrawingBuffer ?? false,
    });

    if (config.width && config.height) {
      renderer.setSize(config.width, config.height);
    }

    if (config.pixelRatio) {
      renderer.setPixelRatio(config.pixelRatio);
    }

    if (config.clearColor !== undefined) {
      renderer.setClearColor(config.clearColor, config.clearAlpha ?? 1);
    }

    renderer.outputColorSpace = config.outputColorSpace ?? THREE.SRGBColorSpace;
    renderer.toneMapping = config.toneMapping ?? THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = config.toneMappingExposure ?? 1.0;

    renderer.shadowMap.enabled = config.shadowEnabled ?? false;
    renderer.shadowMap.type = config.shadowType ?? THREE.PCFSoftShadowMap;

    renderer.localClippingEnabled = config.localClippingEnabled ?? false;

    renderer.sortObjects = config.sortObjects ?? true;

    renderer.debug.checkShaderErrors = config.checkShaderErrors ?? true;

    this.rendererSubject.next({ config: config, instance: renderer });

    if (config.dracoDecoderPath) {
      const draco = new DRACOLoader();
      draco.setDecoderPath(config.dracoDecoderPath);
      this.loader.setDRACOLoader(draco);
    }

    if (config.ktx2TranscoderPath && this.rendererSubject.value) {
      const ktx2 = new KTX2Loader()
        .setTranscoderPath(config.ktx2TranscoderPath)
        .detectSupport(renderer);
      this.loader.setKTX2Loader(ktx2);
    }
  }

  createLight(config: ThreeLight) {
    let current = this.lightSubject.value;

    switch (config.type) {
      case 'ambient':
        let light: THREE.Light = new THREE.AmbientLight(config.color, config.intensity);
        this.lightSubject.next([...current, { config: config, instance: light }]);
        this.scene.add(light);
        break;

      case 'directional':
        const d = new THREE.DirectionalLight(config.color, config.intensity);
        if (config.position) d.position.set(...config.position);
        if (config.castShadow) {
          const cam = d.shadow.camera as THREE.OrthographicCamera;
          cam.left = -0.4;
          cam.right = 0.4;
          cam.top = 0.4;
          cam.bottom = -0.4;
          cam.near = 0.1;
          cam.far = 30;
          cam.updateProjectionMatrix();
          d.castShadow = true;
          d.shadow.mapSize.set(config.shadowResolution ?? 1024, config.shadowResolution ?? 1024);
          d.shadow.bias = config.shadowBias ?? -0.0001;
        }
        if (config.target) {
          d.target.position.set(...config.target);
          this.scene.add(d.target);   // three only tracks a moved target if it's in the scene
        }
        this.lightSubject.next([...current, { config: config, instance: d }]);
        this.scene.add(d);
        break;

      case 'point':
        const p = new THREE.PointLight(
          config.color,
          config.intensity,
          config.distance,
          config.decay,
        );
        if (config.position) p.position.set(...config.position);
        this.lightSubject.next([...current, { config: config, instance: p }]);
        this.scene.add(p);
        break;

      case 'spot':
        const s = new THREE.SpotLight(config.color, config.intensity);
        if (config.position) s.position.set(...config.position);
        s.angle = config.angle ?? Math.PI / 6;
        s.penumbra = config.penumbra ?? 0.2;
        if (config.castShadow) {
          s.castShadow = true;
          s.shadow.mapSize.set(config.shadowResolution ?? 1024, config.shadowResolution ?? 1024);
          s.shadow.bias = config.shadowBias ?? -0.0001;
        }
        this.lightSubject.next([...current, { config: config, instance: s }]);
        this.scene.add(s);
        break;

      case 'hemisphere':
        const h = new THREE.HemisphereLight(
          config.color,
          config.groundColor ?? 0x444444,
          config.intensity,
        );
        this.lightSubject.next([...current, { config: config, instance: h }]);
        this.scene.add(h);
        break;
    }
  }

  createCamera(config: ThreeCamera, aspect: number) {
    let camera: THREE.Camera;

    if (config.type === 'perspective') {
      camera = new THREE.PerspectiveCamera(
        config.fov ?? 50,
        aspect,
        config.near ?? 0.1,
        config.far ?? 2000,
      );
    } else {
      camera = new THREE.OrthographicCamera(
        config.left ?? -1,
        config.right ?? 1,
        config.top ?? 1,
        config.bottom ?? -1,
        config.near ?? 0.1,
        config.far ?? 2000,
      );
    }

    if (config.position) camera.position.set(...config.position);
    if (config.rotation) camera.rotation.set(...config.rotation);
    if (config.lookAt) camera.lookAt(...config.lookAt);

    const current = this.cameraSubject.value;
    this.cameraSubject.next([...current, { config: config, instance: camera }]);

    this.scene.add(camera);
  }

  private loader = new GLTFLoader();

  createAsset(config: ThreeAsset) {
    this.loader.load(config.path, (gltf) => {
      let asset = gltf.scene;

      if (config.position) asset.position.set(...config.position);
      if (config.rotation) asset.rotation.set(...config.rotation);
      if (config.scale) {
        Array.isArray(config.scale)
          ? asset.scale.set(...config.scale)
          : asset.scale.setScalar(config.scale);
      }

      asset.traverse((child: any) => {
        if (child.isMesh) {
          child.castShadow = config.castShadow ?? false;
          child.receiveShadow = config.receiveShadow ?? false;
        }
      });

      if (config.playAnimation && gltf.animations.length > 0) {
        const mixer = new THREE.AnimationMixer(asset);
        const clip = gltf.animations[config.animationIndex ?? 0];
        const action = mixer.clipAction(clip);
        action.timeScale = config.animationSpeed ?? 1.0;
        action.play();
      }

      const current = this.assetSubject.value;
      this.assetSubject.next([...current, { config, instance: asset }]);

      if (config.onLoaded) {
        config.onLoaded(asset);
      } else {
        this.scene.add(asset);
      }
    });
  }
}
