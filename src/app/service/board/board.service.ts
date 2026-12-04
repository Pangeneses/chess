import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject, distinctUntilChanged } from 'rxjs';

import * as THREE from 'three';

import { FactoryService } from '../factory/factory.service';
import { ControlsService } from '../controls/controls.service';
import { LogicService } from '../logic/logic.service';
import { OpponentService } from '../opponent/opponent.service';

import { Color, PieceType, Square } from '@app/types/chess/chess.type';
import { Glow, GlowSetting, Promotion, Tile, Tween } from '@app/types/board/board.type';

const FILES = 'abcdefgh';
const MOVE_TIME = 0.35; // seconds per move
const LIFT = 0.01; // arc height for sliding pieces
const HOP = 0.04; // arc height for knights

const GLOW: Record<Glow, GlowSetting> = {
  none: { color: 0x000000, intensity: 0 },
  selected: { color: 0xffc000, intensity: 0.5 },
  target: { color: 0x00ff40, intensity: 0.2 }, // legal squares while a piece is selected
  legal: { color: 0x00ff40, intensity: 0.9 }, // hovered + legal
  illegal: { color: 0xff1010, intensity: 0.9 }, // hovered + not legal
};

@Injectable({ providedIn: 'root' })
export class BoardService {
  private tiles = new Map<string, Tile>();
  private pieces = new Map<string, THREE.Object3D>();
  private tweens: Tween[] = [];

  private selected = '';
  private targets: string[] = [];
  private hovered = '';

  private promotionSubject = new Subject<Promotion>();
  promotion$ = this.promotionSubject.asObservable();

  private statusSubject = new BehaviorSubject<string>('play');
  status$ = this.statusSubject.asObservable();

  private messageSubject = new BehaviorSubject<string>('Your move');
  message$ = this.messageSubject.asObservable();

  private game = 0; // bumped on restart so a pending computer move from the old game is ignored

  constructor(
    private factory: FactoryService,
    private logic: LogicService,
    private controls: ControlsService,
    private opponent: OpponentService,
  ) {
    this.controls.tile$.pipe(distinctUntilChanged()).subscribe((name) => {
      this.hovered = name;
      this.paint();
    });
    this.controls.click$.subscribe((name) => this.click(name));
  }

  // ── registration (called by LoaderService) ───────────────────────────────

  addTile(name: string, root: THREE.Object3D) {
    const materials: THREE.MeshStandardMaterial[] = [];
    root.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      // own copies so tinting one tile never bleeds into another
      const own = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map((m) =>
        m.clone(),
      );
      mesh.material = Array.isArray(mesh.material) ? own : own[0];
      for (const m of own) {
        const std = m as THREE.MeshStandardMaterial;
        if (!std.emissive) continue;
        std.userData['emissive'] = std.emissive.getHex();
        std.userData['emissiveIntensity'] = std.emissiveIntensity;
        materials.push(std);
      }
    });
    this.tiles.set(name, { root, materials });
  }

  addPiece(name: string, root: THREE.Object3D) {
    root.userData = { ...root.userData, name }; // raycast resolves a piece to its square
    this.pieces.set(name, root);
    this.factory.pieceGroup().add(root);
  }

  // ── per-frame ────────────────────────────────────────────────────────────

  update(delta: number) {
    for (const tw of [...this.tweens]) {
      tw.t = Math.min(1, tw.t + delta / MOVE_TIME);
      const e = tw.t < 0.5 ? 2 * tw.t * tw.t : 1 - Math.pow(-2 * tw.t + 2, 2) / 2;
      tw.obj.position.lerpVectors(tw.from, tw.to, e);
      tw.obj.position.y += Math.sin(Math.PI * tw.t) * tw.arc;
      if (tw.t < 1) continue;
      this.tweens.splice(this.tweens.indexOf(tw), 1);
      tw.done();
    }
  }

  // ── input ────────────────────────────────────────────────────────────────

  private click(name: string) {
    if (this.tweens.length > 0) return;
    if (name === '') return this.select('');
    if (this.selected !== '' && this.targets.includes(name)) return this.play(this.selected, name);
    const p = this.logic.at(this.logic.square(name));
    this.select(p.color === this.logic.turn && name !== this.selected ? name : '');
  }

  private select(name: string) {
    this.selected = name;
    this.targets =
      name === '' ? [] : this.logic.moves(this.logic.square(name)).map((m) => this.name(m.to));
    this.paint();
  }

  private play(from: string, to: string) {
    if (!this.logic.move(from, to)) return this.select('');
    const m = this.logic.lastMove;
    const moved = this.logic.at(m.to);

    // pull the victim out of the map now, remove it from the scene when the attacker lands
    const victimAt = m.enPassant ? this.name({ file: m.to.file, rank: m.from.rank }) : to;
    const victim = this.pieces.get(victimAt);
    this.pieces.delete(victimAt);

    if (m.castle) {
      const [rookFrom, rookTo] = m.to.file === 6 ? [7, 5] : [0, 3];
      this.slide(
        this.name({ file: rookFrom, rank: m.to.rank }),
        this.name({ file: rookTo, rank: m.to.rank }),
        LIFT,
        () => {},
      );
    }

    this.slide(from, to, moved.type === 'n' ? HOP : LIFT, () => {
      if (victim) this.factory.pieceGroup().remove(victim);
      if (this.logic.turn === 'b' && ['play', 'check'].includes(this.logic.status())) {
        const game = this.game;
        setTimeout(() => {
          if (game !== this.game) return;
          this.opponent.choose().then((m) => {
            if (game !== this.game) return;
            this.play(this.name(m.from), this.name(m.to));
          });
        }, 50);
      }
      if (m.promotion === '') return;
      const pawn = this.pieces.get(to);
      if (pawn) this.factory.pieceGroup().remove(pawn);
      this.pieces.delete(to);
      this.promotionSubject.next({
        color: moved.color as Color,
        type: m.promotion as PieceType,
        file: m.to.file,
        rank: m.to.rank,
      });
    });

    this.select('');
    this.statusSubject.next(this.logic.status());
    this.announce();
  }

  restart() {
    this.game++;
    this.tweens = [];
    this.factory.pieceGroup().clear();   // every piece model, including any mid-capture
    this.pieces.clear();
    this.logic.reset();
    this.select('');
    this.statusSubject.next('play');
    this.announce();
  }

  private announce() {
    const s = this.logic.status();
    let msg = '';
    if (s === 'checkmate') msg = this.logic.turn === 'b' ? 'Checkmate — you win' : 'Checkmate — computer wins';
    else if (s === 'stalemate') msg = 'Stalemate — draw';
    else if (this.logic.turn === 'b') msg = 'Computer is thinking…';
    else msg = s === 'check' ? 'Check — your move' : 'Your move';
    this.messageSubject.next(msg);
  }

  private slide(from: string, to: string, arc: number, done: () => void) {
    const obj = this.pieces.get(from);
    const tile = this.tiles.get(to);
    if (!obj || !tile) return done();
    this.pieces.delete(from);
    this.pieces.set(to, obj);
    obj.userData['name'] = to;
    const target = new THREE.Vector3(tile.root.position.x, obj.position.y, tile.root.position.z);
    this.tweens.push({ obj, from: obj.position.clone(), to: target, t: 0, arc, done });
  }

  // ── highlighting ─────────────────────────────────────────────────────────

  private paint() {
    for (const [name, tile] of this.tiles) this.glow(tile, this.glowFor(name));
  }

  private glowFor(name: string): Glow {
    if (this.selected === '') return 'none';
    if (name === this.selected) return 'selected';
    if (name === this.hovered) return this.targets.includes(name) ? 'legal' : 'illegal';
    return this.targets.includes(name) ? 'target' : 'none';
  }

  private glow(tile: Tile, g: Glow) {
    for (const m of tile.materials) {
      if (g === 'none') {
        m.emissive.setHex(m.userData['emissive']);
        m.emissiveIntensity = m.userData['emissiveIntensity'];
      } else {
        m.emissive.setHex(GLOW[g].color);
        m.emissiveIntensity = GLOW[g].intensity;
      }
    }
  }

  private name(sq: Square): string {
    return FILES[sq.file] + (sq.rank + 1);
  }
}
