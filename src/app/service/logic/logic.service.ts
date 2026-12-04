import { Injectable } from '@angular/core';

import {
  Color,
  Move,
  Piece,
  PieceType,
  Square,
  BLANK_PIECE,
  NO_SQUARE,
  START,
  ROOK,
  BISHOP,
  KNIGHT,
  ALL
} from '@app/types/chess/chess.type';

@Injectable({ providedIn: 'root' })
export class LogicService {
  board: Piece[][] = [];
  turn: Color = 'w';
  castling = 'KQkq';
  enPassant: Square = { ...NO_SQUARE };
  lastMove: Move = {
    from: { ...NO_SQUARE },
    to: { ...NO_SQUARE },
    promotion: '',
    castle: false,
    enPassant: false,
  };

  constructor() {
    this.reset();
  }

  reset(fen: string = START) {
    const [placement, turn, castling, ep] = fen.split(' ');

    // FEN lists rank 8 first — reverse so board[0] is rank 1
    this.board = placement.split('/').reverse().map((row) => {
      const out: Piece[] = [];
      for (const c of row) {
        if (/\d/.test(c)) for (let i = 0; i < +c; i++) out.push({ ...BLANK_PIECE });
        else out.push({ color: c === c.toUpperCase() ? 'w' : 'b', type: c.toLowerCase() as PieceType });
      }
      return out;
    });
    this.turn = turn as Color;
    this.castling = castling === '-' ? '' : castling;
    this.enPassant = ep === '-' ? { ...NO_SQUARE } : this.square(ep);
    this.lastMove = { from: { ...NO_SQUARE }, to: { ...NO_SQUARE }, promotion: '', castle: false, enPassant: false };
  }
  
  // 'e2' → { file: 4, rank: 1 } — matches the tiles' userData names
  square(name: string): Square {
    return { file: name.charCodeAt(0) - 97, rank: +name[1] - 1 };
  }

  at(sq: Square): Piece {
    if (!this.onBoard(sq)) return { ...BLANK_PIECE };
    return this.board[sq.rank][sq.file];
  }

  // play a move by tile names; false if it isn't legal
  move(from: string, to: string): boolean {
    const t = this.square(to);
    const m = this.moves(this.square(from)).find(
      (x) => x.to.file === t.file && x.to.rank === t.rank,
    );
    if (!m) return false;
    this.apply(m);
    this.lastMove = m;
    return true;
  }

  // every legal move for the piece on `from` (empty if it isn't that side's turn)
  moves(from: Square): Move[] {
    const p = this.at(from);
    if (p.color !== this.turn) return [];
    const foe: Color = p.color === 'w' ? 'b' : 'w';
    return this.pseudo(from).filter((m) => {
      const saved = this.snapshot();
      this.apply(m);
      const safe = !this.attacked(this.find('k', p.color as Color), foe);
      this.restore(saved);
      return safe;
    });
  }

  // 'play' | 'check' | 'checkmate' | 'stalemate' for the side to move
  status(): string {
    const foe: Color = this.turn === 'w' ? 'b' : 'w';
    const inCheck = this.attacked(this.find('k', this.turn), foe);
    let any = false;
    for (let r = 0; r < 8 && !any; r++)
      for (let f = 0; f < 8 && !any; f++) any = this.moves({ file: f, rank: r }).length > 0;
    if (any) return inCheck ? 'check' : 'play';
    return inCheck ? 'checkmate' : 'stalemate';
  }

  // ── move generation ──────────────────────────────────────────────────────

  // moves ignoring check. attacksOnly: squares this piece attacks (pawn diagonals, no castling)
  private pseudo(from: Square, attacksOnly = false): Move[] {
    const p = this.at(from);
    const moves: Move[] = [];
    const add = (to: Square, extra: Partial<Move> = {}) =>
      moves.push({ from, to, promotion: '', castle: false, enPassant: false, ...extra });
    const empty = (sq: Square) => this.at(sq).color === '';
    const enemy = (sq: Square) => !empty(sq) && this.at(sq).color !== p.color;

    const slide = (dirs: number[][], max: number) => {
      for (const [df, dr] of dirs) {
        for (let i = 1; i <= max; i++) {
          const to = { file: from.file + df * i, rank: from.rank + dr * i };
          if (!this.onBoard(to)) break;
          if (empty(to)) {
            add(to);
            continue;
          }
          if (enemy(to)) add(to);
          break;
        }
      }
    };

    switch (p.type) {
      case 'r':
        slide(ROOK, 7);
        break;
      case 'b':
        slide(BISHOP, 7);
        break;
      case 'q':
        slide(ALL, 7);
        break;
      case 'n':
        slide(KNIGHT, 1);
        break;
      case 'k':
        slide(ALL, 1);
        if (!attacksOnly) this.castles(from, add);
        break;
      case 'p': {
        const dir = p.color === 'w' ? 1 : -1;
        const last = p.color === 'w' ? 7 : 0;
        const start = p.color === 'w' ? 1 : 6;
        for (const df of [-1, 1]) {
          const to = { file: from.file + df, rank: from.rank + dir };
          if (!this.onBoard(to)) continue;
          if (attacksOnly || enemy(to)) add(to, { promotion: to.rank === last ? 'q' : '' });
          else if (to.file === this.enPassant.file && to.rank === this.enPassant.rank)
            add(to, { enPassant: true });
        }
        if (attacksOnly) break;
        const one = { file: from.file, rank: from.rank + dir };
        if (this.onBoard(one) && empty(one)) {
          add(one, { promotion: one.rank === last ? 'q' : '' });
          const two = { file: from.file, rank: from.rank + 2 * dir };
          if (from.rank === start && empty(two)) add(two);
        }
        break;
      }
    }
    return moves;
  }

  private castles(from: Square, add: (to: Square, extra: Partial<Move>) => void) {
    const p = this.at(from);
    const r = from.rank;
    const foe: Color = p.color === 'w' ? 'b' : 'w';
    if (this.attacked(from, foe)) return;
    const [king, queen] = p.color === 'w' ? ['K', 'Q'] : ['k', 'q'];
    const free = (files: number[]) =>
      files.every((f) => this.at({ file: f, rank: r }).color === '');
    const safe = (files: number[]) => files.every((f) => !this.attacked({ file: f, rank: r }, foe));
    if (this.castling.includes(king) && free([5, 6]) && safe([5, 6]))
      add({ file: 6, rank: r }, { castle: true });
    if (this.castling.includes(queen) && free([1, 2, 3]) && safe([2, 3]))
      add({ file: 2, rank: r }, { castle: true });
  }

  private attacked(sq: Square, by: Color): boolean {
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        if (this.board[r][f].color !== by) continue;
        if (
          this.pseudo({ file: f, rank: r }, true).some(
            (m) => m.to.file === sq.file && m.to.rank === sq.rank,
          )
        )
          return true;
      }
    }
    return false;
  }

  // ── applying moves ───────────────────────────────────────────────────────

  private apply(m: Move) {
    const p = this.at(m.from);
    this.board[m.to.rank][m.to.file] =
      m.promotion !== '' ? { color: p.color, type: m.promotion } : p;
    this.board[m.from.rank][m.from.file] = { ...BLANK_PIECE };
    if (m.enPassant) this.board[m.from.rank][m.to.file] = { ...BLANK_PIECE };
    if (m.castle) {
      const [rookFrom, rookTo] = m.to.file === 6 ? [7, 5] : [0, 3];
      this.board[m.to.rank][rookTo] = this.board[m.to.rank][rookFrom];
      this.board[m.to.rank][rookFrom] = { ...BLANK_PIECE };
    }
    // castling rights go when a king or rook leaves its square, or a rook is captured on it
    for (const sq of [m.from, m.to]) {
      if (sq.rank === 0 && sq.file === 4) this.castling = this.castling.replace(/[KQ]/g, '');
      if (sq.rank === 7 && sq.file === 4) this.castling = this.castling.replace(/[kq]/g, '');
      if (sq.rank === 0 && sq.file === 7) this.castling = this.castling.replace('K', '');
      if (sq.rank === 0 && sq.file === 0) this.castling = this.castling.replace('Q', '');
      if (sq.rank === 7 && sq.file === 7) this.castling = this.castling.replace('k', '');
      if (sq.rank === 7 && sq.file === 0) this.castling = this.castling.replace('q', '');
    }
    this.enPassant =
      p.type === 'p' && Math.abs(m.to.rank - m.from.rank) === 2
        ? { file: m.from.file, rank: (m.from.rank + m.to.rank) / 2 }
        : { ...NO_SQUARE };
    this.turn = this.turn === 'w' ? 'b' : 'w';
  }

  private find(type: PieceType, color: Color): Square {
    for (let r = 0; r < 8; r++)
      for (let f = 0; f < 8; f++) {
        const p = this.board[r][f];
        if (p.type === type && p.color === color) return { file: f, rank: r };
      }
    return { ...NO_SQUARE };
  }

  private onBoard(sq: Square): boolean {
    return sq.file >= 0 && sq.file < 8 && sq.rank >= 0 && sq.rank < 8;
  }

  private snapshot() {
    return {
      board: this.board.map((row) => row.map((p) => ({ ...p }))),
      turn: this.turn,
      castling: this.castling,
      enPassant: { ...this.enPassant },
    };
  }

  private restore(s: ReturnType<LogicService['snapshot']>) {
    this.board = s.board;
    this.turn = s.turn;
    this.castling = s.castling;
    this.enPassant = s.enPassant;
  }
}
