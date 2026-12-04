import { Injectable } from '@angular/core';

import { LogicService } from '../logic/logic.service';

import { Move, Piece, PieceType, Square, Undo } from '@app/types/chess/chess.type';
import { Color } from '@app/types/chess/chess.type';

import { ROOK, BISHOP, KNIGHT, ALL } from '@app/types/chess/chess.type';

export const VALUE: Record<PieceType, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 1000 };

export const MATE = 100000;

@Injectable({ providedIn: 'root' })
export class OpponentService {
  private board: Piece[][] = [];
  private turn: Color = 'w';
  private castling = '';
  private enPassant: Square = { file: -1, rank: -1 };

  private bestScore = -Infinity;
  private bestMove: Move[] = [];
  depth = 1;

  constructor(private logic: LogicService) {}

  async choose(): Promise<Move> {
    this.board = this.logic.board.map((row) => row.map((p) => ({ ...p })));
    this.turn = this.logic.turn;
    this.castling = this.logic.castling;
    this.enPassant = { ...this.logic.enPassant };

    this.bestScore = -Infinity;
    this.bestMove = [];

    const moves = this.allMoves();

    console.time('think');
    for (const m of moves) {
      const u = this.make(m);
      if (this.attacked(this.king(u.turn), this.turn)) {
        this.unmake(m, u);
        continue;
      }
      const s = this.search(this.depth, -Infinity, Infinity);
      this.unmake(m, u);
      if (s > this.bestScore) {
        this.bestMove = [];
        this.bestScore = s;
        this.bestMove.push(m);
      } else if (s === this.bestScore) {
        this.bestMove.push(m);
      } else {
      }
    }
    console.timeEnd('think');

    return this.bestMove[Math.floor(Math.random() * this.bestMove.length)];
  }

  walk(r: number, f: number, dirs: number[][], max: number): Move[] {
    const moves: Move[] = [];

    for (const [df, dr] of dirs) {
      for (let i = 1; i <= max; i++) {
        const r2 = r + dr * i;
        const f2 = f + df * i;
        if (r2 < 0 || r2 > 7 || f2 < 0 || f2 > 7) break;

        const target = this.board[r2][f2];
        if (target.color === '') {
          moves.push({
            from: { file: f, rank: r },
            to: { file: f2, rank: r2 },
            promotion: '',
            castle: false,
            enPassant: false,
          });
          continue;
        }
        if (target.color !== this.turn)
          moves.push({
            from: { file: f, rank: r },
            to: { file: f2, rank: r2 },
            promotion: '',
            castle: false,
            enPassant: false,
          });
        break;
      }
    }
    return moves;
  }

  pawn(r: number, f: number): Move[] {
    const moves: Move[] = [];

    const dir = this.turn === 'w' ? 1 : -1;

    if (r + dir >= 0 && r + dir <= 7 && this.board[r + dir][f].type === '') {
      moves.push({
        from: { file: f, rank: r },
        to: { file: f, rank: r + dir },
        promotion: r + dir === 0 ? 'q' : r + dir === 7 ? 'q' : '',
        castle: false,
        enPassant: false,
      });
      if ((this.turn === 'w' ? r === 1 : r === 6) && this.board[r + 2 * dir][f].type === '') {
        moves.push({
          from: { file: f, rank: r },
          to: { file: f, rank: r + 2 * dir },
          promotion: '',
          castle: false,
          enPassant: false,
        });
      }
    }

    for (const df of [-1, 1]) {
      const r2 = r + dir;
      const f2 = f + df;
      if (0 > r2 || r2 > 7 || 0 > f2 || f2 > 7) continue;
      if (this.board[r2][f2].color !== '' && this.board[r2][f2].color !== this.turn) {
        moves.push({
          from: { file: f, rank: r },
          to: { file: f2, rank: r2 },
          promotion: r2 === 0 ? 'q' : r2 === 7 ? 'q' : '',
          castle: false,
          enPassant: false,
        });
      } else if (f2 === this.enPassant.file && r2 === this.enPassant.rank) {
        moves.push({
          from: { file: f, rank: r },
          to: { file: f2, rank: r2 },
          promotion: '',
          castle: false,
          enPassant: true,
        });
      }
    }

    return moves;
  }

  castles(r: number, f: number): Move[] {
    const moves: Move[] = [];
    const [king, queen] = this.turn === 'w' ? ['K', 'Q'] : ['k', 'q'];
    const empty = (file: number) => this.board[r][file].color === '';

    const foe: Color = this.turn === 'w' ? 'b' : 'w';
    const safe = (file: number) => !this.attacked({ file, rank: r }, foe);

    if (this.castling.includes(king) && empty(5) && empty(6) && safe(4) && safe(5) && safe(6)) {
      moves.push({
        from: { file: f, rank: r },
        to: { file: 6, rank: r },
        promotion: '',
        castle: true,
        enPassant: false,
      });
    }

    if (
      this.castling.includes(queen) &&
      empty(1) &&
      empty(2) &&
      empty(3) &&
      safe(4) &&
      safe(3) &&
      safe(2)
    ) {
      moves.push({
        from: { file: f, rank: r },
        to: { file: 2, rank: r },
        promotion: '',
        castle: true,
        enPassant: false,
      });
    }

    return moves;
  }

  attacked(sq: Square, by: Color): boolean {
    const pr = sq.rank + (by === 'w' ? -1 : 1);
    for (const df of [-1, 1]) {
      const pf = sq.file + df;
      if (pr < 0 || pr > 7 || pf < 0 || pf > 7) continue;
      const p = this.board[pr][pf];
      if (p.color === by && p.type === 'p') return true;
    }

    return (
      this.hits(sq, ROOK, 7, 'rq', by) ||
      this.hits(sq, BISHOP, 7, 'bq', by) ||
      this.hits(sq, KNIGHT, 1, 'n', by) ||
      this.hits(sq, ALL, 1, 'k', by)
    );
  }

  hits(sq: Square, dirs: number[][], max: number, types: string, by: Color): boolean {
    for (const [df, dr] of dirs) {
      for (let i = 1; i <= max; i++) {
        const r2 = sq.rank + dr * i;
        const f2 = sq.file + df * i;
        if (r2 < 0 || r2 > 7 || f2 < 0 || f2 > 7) break;
        const p = this.board[r2][f2];
        if (p.color === '') continue;
        if (p.color === by && types.includes(p.type)) return true;
        break;
      }
    }
    return false;
  }

  king(color: Color): Square {
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        if (this.board[r][f].type === 'k' && this.board[r][f].color === color) return { file: f, rank: r };
      }
    }
    return { file: -1, rank: -1 };
  }

  allMoves(): Move[] {
    let moves: Move[] = [];

    for (let r = 0; r < this.board.length; r++) {
      for (let f = 0; f < this.board[r].length; f++) {
        if (this.board[r][f].color !== this.turn) continue;

        switch (this.board[r][f].type) {
          case 'r':
            moves.push(...this.walk(r, f, ROOK, 7));
            break;
          case 'b':
            moves.push(...this.walk(r, f, BISHOP, 7));
            break;
          case 'n':
            moves.push(...this.walk(r, f, KNIGHT, 1));
            break;
          case 'q':
            moves.push(...this.walk(r, f, ALL, 7));
            break;
          case 'k':
            moves.push(...this.walk(r, f, ALL, 1));
            moves.push(...this.castles(r, f));
            break;
          case 'p':
            moves.push(...this.pawn(r, f));
            break;
        }
      }
    }

    moves.sort((a, b) => this.order(b) - this.order(a));
    return moves;
  }

  order(m: Move): number {
    const victim = m.enPassant ? 'p' : this.board[m.to.rank][m.to.file].type;
    if (victim === '') return 0; // not a capture
    const attacker = this.board[m.from.rank][m.from.file].type as PieceType;
    return 10000 + VALUE[victim as PieceType] * 10 - VALUE[attacker];
  }

  search(depth: number, alpha: number, beta: number): number {
    if (depth == 0) return this.score();

    const moves = this.allMoves();
    let best = this.turn === 'w' ? Infinity : -Infinity;
    let legal = 0;

    for (const m of moves) {
      const u = this.make(m);
      if (this.attacked(this.king(u.turn), this.turn)) {   // mover left its own king in check
        this.unmake(m, u);
        continue;
      }
      legal++;
      const s = this.search(depth - 1, alpha, beta);
      this.unmake(m, u);

      if (this.turn === 'w') {
        if (s < best) best = s;
        beta = Math.min(beta, best);
      } else {
        if (s > best) best = s;
        alpha = Math.max(alpha, best);
      }
      if (alpha >= beta) break;
    }

    if (legal === 0) {
      const foe: Color = this.turn === 'w' ? 'b' : 'w';
      if (!this.attacked(this.king(this.turn), foe)) return 0;           // stalemate
      return this.turn === 'w' ? MATE + depth : -(MATE + depth);         // checkmate
    }

    return best;
  }

  make(m: Move): Undo {
    const at = m.enPassant ? { file: m.to.file, rank: m.from.rank } : m.to;

    let u: Undo = {
      captured: { ...this.board[at.rank][at.file] },
      castling: this.castling,
      enPassant: { ...this.enPassant },
      turn: this.turn,
    };

    this.board[m.to.rank][m.to.file] = this.board[m.from.rank][m.from.file];

    this.board[m.from.rank][m.from.file] = { type: '', color: '' };
    if (m.enPassant) this.board[at.rank][at.file] = { type: '', color: '' };

    if (m.castle) {
      const [rookFrom, rookTo] = m.to.file === 6 ? [7, 5] : [0, 3];
      this.board[m.to.rank][rookFrom] = { type: '', color: '' };
      this.board[m.to.rank][rookTo] = { type: 'r', color: this.turn };
    }

    this.turn = this.turn === 'w' ? 'b' : 'w';

    if (m.promotion !== '') this.board[m.to.rank][m.to.file] = { color: u.turn, type: m.promotion };

    for (const sq of [m.from, m.to]) {
      if (sq.rank === 0 && sq.file === 4)
        this.castling = this.castling.replace('K', '').replace('Q', '');
      if (sq.rank === 7 && sq.file === 4)
        this.castling = this.castling.replace('k', '').replace('q', '');
      if (sq.rank === 0 && sq.file === 0) this.castling = this.castling.replace('Q', '');
      if (sq.rank === 0 && sq.file === 7) this.castling = this.castling.replace('K', '');
      if (sq.rank === 7 && sq.file === 0) this.castling = this.castling.replace('q', '');
      if (sq.rank === 7 && sq.file === 7) this.castling = this.castling.replace('k', '');
    }

    const moved = this.board[m.to.rank][m.to.file];
    this.enPassant =
      moved.type === 'p' && Math.abs(m.to.rank - m.from.rank) === 2
        ? { file: m.from.file, rank: (m.from.rank + m.to.rank) / 2 }
        : { file: -1, rank: -1 };

    return u;
  }

  unmake(m: Move, u: Undo) {
    const at = m.enPassant ? { file: m.to.file, rank: m.from.rank } : m.to;

    this.board[m.from.rank][m.from.file] = this.board[m.to.rank][m.to.file];
    this.board[m.to.rank][m.to.file] = { type: '', color: '' };
    this.board[at.rank][at.file] = u.captured;

    if (m.castle) {
      const [rookFrom, rookTo] = m.to.file === 6 ? [7, 5] : [0, 3];
      this.board[m.to.rank][rookTo] = { type: '', color: '' };
      this.board[m.to.rank][rookFrom] = { type: 'r', color: u.turn };
    }

    this.castling = u.castling;
    this.enPassant = { ...u.enPassant };
    this.turn = u.turn;

    if (m.promotion !== '') this.board[m.from.rank][m.from.file] = { color: u.turn, type: 'p' };
  }

  score(): number {
    let s = 0;
    for (let r = 0; r < this.board.length; r++) {
      for (let f = 0; f < this.board[r].length; f++) {
        if (this.board[r][f].color !== '')
          s +=
            (this.board[r][f].color === 'b' ? 1 : -1) * VALUE[this.board[r][f].type as PieceType];
      }
    }
    return s;
  }
}
