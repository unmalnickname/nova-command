/**
 * Tetris Game Logic Hook
 * Complete game state management with useReducer
 */

import { useReducer, useCallback, useEffect, useRef } from 'react'
import {
  type GameState,
  type GameAction,
  type Board,
  type Tetromino,
  BOARD_WIDTH,
  BOARD_HEIGHT,
  TETROMINO_SHAPES,
  TETROMINO_COLORS,
  createEmptyBoard,
  getRandomTetromino,
  rotateCW,
  rotateCCW,
  getLevelSpeed,
  calculateScore,
  POINTS,
} from './types'

// ============================================
// COLLISION DETECTION
// ============================================

function isValidPosition(board: Board, piece: Tetromino): boolean {
  for (let y = 0; y < piece.shape.length; y++) {
    for (let x = 0; x < piece.shape[y].length; x++) {
      if (piece.shape[y][x]) {
        const newX = piece.position.x + x
        const newY = piece.position.y + y

        // Check boundaries
        if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) {
          return false
        }

        // Check collision with placed pieces (ignore if above board)
        if (newY >= 0 && board[newY][newX] !== null) {
          return false
        }
      }
    }
  }
  return true
}

// ============================================
// PIECE PLACEMENT & LINE CLEARING
// ============================================

function placePiece(board: Board, piece: Tetromino): Board {
  const newBoard = board.map((row) => [...row])
  for (let y = 0; y < piece.shape.length; y++) {
    for (let x = 0; x < piece.shape[y].length; x++) {
      if (piece.shape[y][x]) {
        const boardY = piece.position.y + y
        const boardX = piece.position.x + x
        if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
          newBoard[boardY][boardX] = piece.type
        }
      }
    }
  }
  return newBoard
}

function clearLines(board: Board): { newBoard: Board; linesCleared: number } {
  const newBoard = board.filter((row) => row.some((cell) => cell === null))
  const linesCleared = BOARD_HEIGHT - newBoard.length

  // Add empty rows at the top
  while (newBoard.length < BOARD_HEIGHT) {
    newBoard.unshift(Array(BOARD_WIDTH).fill(null))
  }

  return { newBoard, linesCleared }
}

// ============================================
// GAME REDUCER
// ============================================

const initialState: GameState = {
  board: createEmptyBoard(),
  currentPiece: null,
  nextPiece: null,
  heldPiece: null,
  canHold: true,
  score: 0,
  level: 0,
  lines: 0,
  gameOver: false,
  isPaused: false,
  isPlaying: false,
}

function spawnPiece(state: GameState): GameState {
  const newPiece = state.nextPiece || getRandomTetromino()
  const nextPiece = getRandomTetromino()

  // Check if spawn position is valid (game over check)
  if (!isValidPosition(state.board, newPiece)) {
    return { ...state, gameOver: true, isPlaying: false }
  }

  return {
    ...state,
    currentPiece: newPiece,
    nextPiece,
    canHold: true,
  }
}

function gameReducer(state: GameState, action: GameAction): GameState {
  if (state.gameOver && action.type !== 'RESET') {
    return state
  }

  if (state.isPaused && !['RESUME', 'RESET'].includes(action.type)) {
    return state
  }

  switch (action.type) {
    case 'START': {
      const firstPiece = getRandomTetromino()
      const secondPiece = getRandomTetromino()
      return {
        ...initialState,
        currentPiece: firstPiece,
        nextPiece: secondPiece,
        isPlaying: true,
      }
    }

    case 'PAUSE':
      return { ...state, isPaused: true }

    case 'RESUME':
      return { ...state, isPaused: false }

    case 'RESET':
      return initialState

    case 'MOVE_LEFT': {
      if (!state.currentPiece) return state
      const movedPiece: Tetromino = {
        ...state.currentPiece,
        position: { ...state.currentPiece.position, x: state.currentPiece.position.x - 1 },
      }
      if (isValidPosition(state.board, movedPiece)) {
        return { ...state, currentPiece: movedPiece }
      }
      return state
    }

    case 'MOVE_RIGHT': {
      if (!state.currentPiece) return state
      const movedPiece: Tetromino = {
        ...state.currentPiece,
        position: { ...state.currentPiece.position, x: state.currentPiece.position.x + 1 },
      }
      if (isValidPosition(state.board, movedPiece)) {
        return { ...state, currentPiece: movedPiece }
      }
      return state
    }

    case 'MOVE_DOWN': {
      if (!state.currentPiece) return state
      const movedPiece: Tetromino = {
        ...state.currentPiece,
        position: { ...state.currentPiece.position, y: state.currentPiece.position.y + 1 },
      }
      if (isValidPosition(state.board, movedPiece)) {
        return { ...state, currentPiece: movedPiece, score: state.score + POINTS.SOFT_DROP }
      }
      // Lock piece
      const newBoard = placePiece(state.board, state.currentPiece)
      const { newBoard: clearedBoard, linesCleared } = clearLines(newBoard)
      const newLines = state.lines + linesCleared
      const newLevel = Math.floor(newLines / 10)
      const newScore = state.score + calculateScore(linesCleared, state.level)

      return spawnPiece({
        ...state,
        board: clearedBoard,
        score: newScore,
        lines: newLines,
        level: newLevel,
      })
    }

    case 'HARD_DROP': {
      if (!state.currentPiece) return state
      let dropPiece = { ...state.currentPiece }
      let dropDistance = 0

      while (isValidPosition(state.board, { ...dropPiece, position: { ...dropPiece.position, y: dropPiece.position.y + 1 } })) {
        dropPiece = { ...dropPiece, position: { ...dropPiece.position, y: dropPiece.position.y + 1 } }
        dropDistance++
      }

      const newBoard = placePiece(state.board, dropPiece)
      const { newBoard: clearedBoard, linesCleared } = clearLines(newBoard)
      const newLines = state.lines + linesCleared
      const newLevel = Math.floor(newLines / 10)
      const newScore = state.score + calculateScore(linesCleared, state.level) + dropDistance * POINTS.HARD_DROP

      return spawnPiece({
        ...state,
        board: clearedBoard,
        score: newScore,
        lines: newLines,
        level: newLevel,
      })
    }

    case 'ROTATE_CW': {
      if (!state.currentPiece) return state
      const rotatedShape = rotateCW(state.currentPiece.shape)
      const rotatedPiece: Tetromino = { ...state.currentPiece, shape: rotatedShape }

      // Wall kick attempts
      const kicks = [0, -1, 1, -2, 2]
      for (const kick of kicks) {
        const kickedPiece = { ...rotatedPiece, position: { ...rotatedPiece.position, x: rotatedPiece.position.x + kick } }
        if (isValidPosition(state.board, kickedPiece)) {
          return { ...state, currentPiece: kickedPiece }
        }
      }
      return state
    }

    case 'ROTATE_CCW': {
      if (!state.currentPiece) return state
      const rotatedShape = rotateCCW(state.currentPiece.shape)
      const rotatedPiece: Tetromino = { ...state.currentPiece, shape: rotatedShape }

      const kicks = [0, 1, -1, 2, -2]
      for (const kick of kicks) {
        const kickedPiece = { ...rotatedPiece, position: { ...rotatedPiece.position, x: rotatedPiece.position.x + kick } }
        if (isValidPosition(state.board, kickedPiece)) {
          return { ...state, currentPiece: kickedPiece }
        }
      }
      return state
    }

    case 'HOLD': {
      if (!state.currentPiece || !state.canHold) return state

      const currentType = state.currentPiece.type
      let newCurrentPiece: Tetromino

      if (state.heldPiece) {
        newCurrentPiece = {
          type: state.heldPiece,
          shape: TETROMINO_SHAPES[state.heldPiece].map((row) => [...row]),
          position: { x: Math.floor(BOARD_WIDTH / 2) - 1, y: 0 },
          color: TETROMINO_COLORS[state.heldPiece],
        }
      } else {
        newCurrentPiece = state.nextPiece!
        return {
          ...state,
          currentPiece: newCurrentPiece,
          nextPiece: getRandomTetromino(),
          heldPiece: currentType,
          canHold: false,
        }
      }

      return {
        ...state,
        currentPiece: newCurrentPiece,
        heldPiece: currentType,
        canHold: false,
      }
    }

    case 'TICK': {
      if (!state.currentPiece || !state.isPlaying) return state
      const movedPiece: Tetromino = {
        ...state.currentPiece,
        position: { ...state.currentPiece.position, y: state.currentPiece.position.y + 1 },
      }
      if (isValidPosition(state.board, movedPiece)) {
        return { ...state, currentPiece: movedPiece }
      }
      // Lock piece
      const newBoard = placePiece(state.board, state.currentPiece)
      const { newBoard: clearedBoard, linesCleared } = clearLines(newBoard)
      const newLines = state.lines + linesCleared
      const newLevel = Math.floor(newLines / 10)
      const newScore = state.score + calculateScore(linesCleared, state.level)

      return spawnPiece({
        ...state,
        board: clearedBoard,
        score: newScore,
        lines: newLines,
        level: newLevel,
      })
    }

    default:
      return state
  }
}

// ============================================
// MAIN HOOK
// ============================================

export function useTetris() {
  const [state, dispatch] = useReducer(gameReducer, initialState)
  const intervalRef = useRef<number | null>(null)

  // Game tick
  useEffect(() => {
    if (state.isPlaying && !state.isPaused && !state.gameOver) {
      const speed = getLevelSpeed(state.level)
      intervalRef.current = window.setInterval(() => {
        dispatch({ type: 'TICK' })
      }, speed)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [state.isPlaying, state.isPaused, state.gameOver, state.level])

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!state.isPlaying) {
        if (e.key === 'Enter' || e.key === ' ') {
          dispatch({ type: 'START' })
        }
        return
      }

      switch (e.key) {
        case 'ArrowLeft':
        case 'a':
          e.preventDefault()
          dispatch({ type: 'MOVE_LEFT' })
          break
        case 'ArrowRight':
        case 'd':
          e.preventDefault()
          dispatch({ type: 'MOVE_RIGHT' })
          break
        case 'ArrowDown':
        case 's':
          e.preventDefault()
          dispatch({ type: 'MOVE_DOWN' })
          break
        case 'ArrowUp':
        case 'w':
          e.preventDefault()
          dispatch({ type: 'ROTATE_CW' })
          break
        case 'z':
          e.preventDefault()
          dispatch({ type: 'ROTATE_CCW' })
          break
        case ' ':
          e.preventDefault()
          dispatch({ type: 'HARD_DROP' })
          break
        case 'c':
        case 'Shift':
          e.preventDefault()
          dispatch({ type: 'HOLD' })
          break
        case 'p':
        case 'Escape':
          e.preventDefault()
          dispatch({ type: state.isPaused ? 'RESUME' : 'PAUSE' })
          break
        case 'r':
          if (state.gameOver) {
            e.preventDefault()
            dispatch({ type: 'START' })
          }
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [state.isPlaying, state.isPaused, state.gameOver])

  // Actions
  const start = useCallback(() => dispatch({ type: 'START' }), [])
  const pause = useCallback(() => dispatch({ type: 'PAUSE' }), [])
  const resume = useCallback(() => dispatch({ type: 'RESUME' }), [])
  const reset = useCallback(() => dispatch({ type: 'RESET' }), [])
  const moveLeft = useCallback(() => dispatch({ type: 'MOVE_LEFT' }), [])
  const moveRight = useCallback(() => dispatch({ type: 'MOVE_RIGHT' }), [])
  const moveDown = useCallback(() => dispatch({ type: 'MOVE_DOWN' }), [])
  const hardDrop = useCallback(() => dispatch({ type: 'HARD_DROP' }), [])
  const rotateCW = useCallback(() => dispatch({ type: 'ROTATE_CW' }), [])
  const rotateCCW = useCallback(() => dispatch({ type: 'ROTATE_CCW' }), [])
  const hold = useCallback(() => dispatch({ type: 'HOLD' }), [])

  return {
    ...state,
    start,
    pause,
    resume,
    reset,
    moveLeft,
    moveRight,
    moveDown,
    hardDrop,
    rotateCW,
    rotateCCW,
    hold,
  }
}
