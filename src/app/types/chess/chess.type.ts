export type Color = 'w' | 'b';

export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';

export interface Piece {
  color: Color | '';
  type: PieceType | '';
}

export interface Square {
  file: number;
  rank: number;
} // 0–7, a1 = { file: 0, rank: 0 }

export interface Move {
  from: Square;
  to: Square;
  promotion: PieceType | '';
  castle: boolean;
  enPassant: boolean;
}

export interface Undo {
  captured: Piece;
  castling: string;
  enPassant: Square;
  turn: Color;
}

export const BLANK_PIECE: Piece = { color: '', type: '' };

export const NO_SQUARE: Square = { file: -1, rank: -1 };

export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const ROOK = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

export const BISHOP = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

export const KNIGHT = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
];

export const ALL = [...ROOK, ...BISHOP];
