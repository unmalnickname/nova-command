/**
 * Tetris Game Types & Constants
 * Retro-style Tetris implementation for Nova Command
 */

// ============================================
// TETROMINO DEFINITIONS
// ============================================

export type TetrominoType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L'

export interface Position {
  x: number
  y: number
}

export interface Tetromino {
  type: TetrominoType
  shape: number[][]
  position: Position
  color: string
}

// Classic Tetris colors (NES palette)
export const TETROMINO_COLORS: Record<TetrominoType, string> = {
  I: '#00f0f0', // Cyan
  O: '#f0f000', // Yellow
  T: '#a000f0', // Purple
  S: '#00f000', // Green
  Z: '#f00000', // Red
  J: '#0000f0', // Blue
  L: '#f0a000', // Orange
}

// Tetromino shapes (rotation state 0)
export const TETROMINO_SHAPES: Record<TetrominoType, number[][]> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
}

// ============================================
// GAME CONFIGURATION
// ============================================

export const BOARD_WIDTH = 10
export const BOARD_HEIGHT = 20
export const CELL_SIZE = 28 // pixels

// Scoring (NES Tetris style)
export const POINTS = {
  SINGLE: 100,
  DOUBLE: 300,
  TRIPLE: 500,
  TETRIS: 800,
  SOFT_DROP: 1,
  HARD_DROP: 2,
}

// Level speed (ms per drop)
export const LEVEL_SPEEDS = [
  800, 720, 630, 550, 470, 380, 300, 220, 130, 100,
  80, 80, 80, 70, 70, 70, 50, 50, 50, 30,
]

// ============================================
// GAME STATE
// ============================================

export type CellValue = TetrominoType | null

export type Board = CellValue[][]

export interface GameState {
  board: Board
  currentPiece: Tetromino | null
  nextPiece: Tetromino | null
  heldPiece: TetrominoType | null
  canHold: boolean
  score: number
  level: number
  lines: number
  gameOver: boolean
  isPaused: boolean
  isPlaying: boolean
}

export type GameAction =
  | { type: 'MOVE_LEFT' }
  | { type: 'MOVE_RIGHT' }
  | { type: 'MOVE_DOWN' }
  | { type: 'HARD_DROP' }
  | { type: 'ROTATE_CW' }
  | { type: 'ROTATE_CCW' }
  | { type: 'HOLD' }
  | { type: 'TICK' }
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'RESET' }

// ============================================
// HELPER FUNCTIONS
// ============================================

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_HEIGHT }, () =>
    Array.from({ length: BOARD_WIDTH }, () => null)
  )
}

export function getRandomTetromino(): Tetromino {
  const types: TetrominoType[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L']
  const type = types[Math.floor(Math.random() * types.length)]
  return {
    type,
    shape: TETROMINO_SHAPES[type].map((row) => [...row]),
    position: { x: Math.floor(BOARD_WIDTH / 2) - 1, y: 0 },
    color: TETROMINO_COLORS[type],
  }
}

export function rotateCW(shape: number[][]): number[][] {
  const n = shape.length
  const rotated: number[][] = Array.from({ length: n }, () => Array(n).fill(0))
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      rotated[x][n - 1 - y] = shape[y][x]
    }
  }
  return rotated
}

export function rotateCCW(shape: number[][]): number[][] {
  const n = shape.length
  const rotated: number[][] = Array.from({ length: n }, () => Array(n).fill(0))
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      rotated[n - 1 - x][y] = shape[y][x]
    }
  }
  return rotated
}

export function getLevelSpeed(level: number): number {
  return LEVEL_SPEEDS[Math.min(level, LEVEL_SPEEDS.length - 1)]
}

export function calculateScore(linesCleared: number, level: number): number {
  const basePoints = [0, POINTS.SINGLE, POINTS.DOUBLE, POINTS.TRIPLE, POINTS.TETRIS]
  return basePoints[linesCleared] * (level + 1)
}
