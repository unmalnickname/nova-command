/**
 * TetrisGame - Main Retro Tetris Component
 *
 * A complete Tetris game with pixel-art retro aesthetics,
 * CRT scanline effects, and neon glow animations.
 */

import { useMemo } from 'react'
import { useTetris } from './useTetris'
import {
  type Board,
  type Tetromino,
  type TetrominoType,
  BOARD_WIDTH,
  BOARD_HEIGHT,
  CELL_SIZE,
  TETROMINO_COLORS,
  TETROMINO_SHAPES,
} from './types'
import './tetris.css'

// ============================================
// HELPER: Merge current piece onto board for display
// ============================================

function getBoardWithPiece(board: Board, piece: Tetromino | null): (TetrominoType | null | 'ghost')[][] {
  const displayBoard: (TetrominoType | null | 'ghost')[][] = board.map((row) => [...row])

  if (!piece) return displayBoard

  // Calculate ghost piece position
  let ghostY = piece.position.y
  while (true) {
    let canMove = true
    for (let y = 0; y < piece.shape.length && canMove; y++) {
      for (let x = 0; x < piece.shape[y].length && canMove; x++) {
        if (piece.shape[y][x]) {
          const newY = ghostY + 1 + y
          const newX = piece.position.x + x
          if (newY >= BOARD_HEIGHT || (newY >= 0 && board[newY]?.[newX] !== null)) {
            canMove = false
          }
        }
      }
    }
    if (canMove) {
      ghostY++
    } else {
      break
    }
  }

  // Draw ghost piece
  if (ghostY > piece.position.y) {
    for (let y = 0; y < piece.shape.length; y++) {
      for (let x = 0; x < piece.shape[y].length; x++) {
        if (piece.shape[y][x]) {
          const boardY = ghostY + y
          const boardX = piece.position.x + x
          if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
            if (displayBoard[boardY][boardX] === null) {
              displayBoard[boardY][boardX] = 'ghost'
            }
          }
        }
      }
    }
  }

  // Draw current piece
  for (let y = 0; y < piece.shape.length; y++) {
    for (let x = 0; x < piece.shape[y].length; x++) {
      if (piece.shape[y][x]) {
        const boardY = piece.position.y + y
        const boardX = piece.position.x + x
        if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
          displayBoard[boardY][boardX] = piece.type
        }
      }
    }
  }

  return displayBoard
}

// ============================================
// SUB-COMPONENTS
// ============================================

interface CellProps {
  type: TetrominoType | null | 'ghost'
  x: number
  y: number
}

function Cell({ type, x, y }: CellProps) {
  const style = useMemo(() => {
    if (!type || type === 'ghost') {
      return {
        '--cell-color': type === 'ghost' ? 'rgba(255,255,255,0.15)' : 'transparent',
        '--glow-color': 'transparent',
      } as React.CSSProperties
    }
    const color = TETROMINO_COLORS[type]
    return {
      '--cell-color': color,
      '--glow-color': color,
    } as React.CSSProperties
  }, [type])

  return (
    <div
      className={`tetris-cell ${type ? 'filled' : ''} ${type === 'ghost' ? 'ghost' : ''}`}
      style={style}
      data-x={x}
      data-y={y}
    >
      {type && type !== 'ghost' && (
        <>
          <div className="cell-shine" />
          <div className="cell-inner" />
        </>
      )}
    </div>
  )
}

interface PiecePreviewProps {
  type: TetrominoType | null
  label: string
}

function PiecePreview({ type, label }: PiecePreviewProps) {
  const shape = type ? TETROMINO_SHAPES[type] : null
  const color = type ? TETROMINO_COLORS[type] : 'transparent'

  return (
    <div className="piece-preview">
      <div className="preview-label">{label}</div>
      <div className="preview-grid">
        {[0, 1, 2, 3].map((y) => (
          <div key={y} className="preview-row">
            {[0, 1, 2, 3].map((x) => {
              const filled = shape && shape[y]?.[x]
              return (
                <div
                  key={x}
                  className={`preview-cell ${filled ? 'filled' : ''}`}
                  style={{ '--cell-color': filled ? color : 'transparent' } as React.CSSProperties}
                />
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

interface StatsDisplayProps {
  score: number
  level: number
  lines: number
}

function StatsDisplay({ score, level, lines }: StatsDisplayProps) {
  return (
    <div className="stats-display">
      <div className="stat-item">
        <div className="stat-label">SCORE</div>
        <div className="stat-value">{score.toString().padStart(8, '0')}</div>
      </div>
      <div className="stat-item">
        <div className="stat-label">LEVEL</div>
        <div className="stat-value">{level.toString().padStart(2, '0')}</div>
      </div>
      <div className="stat-item">
        <div className="stat-label">LINES</div>
        <div className="stat-value">{lines.toString().padStart(4, '0')}</div>
      </div>
    </div>
  )
}

interface ControlsHelpProps {
  compact?: boolean
}

function ControlsHelp({ compact }: ControlsHelpProps) {
  if (compact) {
    return (
      <div className="controls-compact">
        <span><kbd>←</kbd><kbd>→</kbd> Move</span>
        <span><kbd>↑</kbd> Rotate</span>
        <span><kbd>Space</kbd> Drop</span>
        <span><kbd>C</kbd> Hold</span>
      </div>
    )
  }

  return (
    <div className="controls-help">
      <div className="controls-title">CONTROLS</div>
      <div className="control-row"><kbd>←</kbd><kbd>→</kbd> Move</div>
      <div className="control-row"><kbd>↓</kbd> Soft Drop</div>
      <div className="control-row"><kbd>↑</kbd> Rotate</div>
      <div className="control-row"><kbd>Space</kbd> Hard Drop</div>
      <div className="control-row"><kbd>C</kbd> Hold Piece</div>
      <div className="control-row"><kbd>P</kbd> Pause</div>
    </div>
  )
}

// ============================================
// MAIN COMPONENT
// ============================================

export default function TetrisGame() {
  const game = useTetris()
  const displayBoard = useMemo(
    () => getBoardWithPiece(game.board, game.currentPiece),
    [game.board, game.currentPiece]
  )

  return (
    <div className="tetris-container">
      {/* CRT Scanline Overlay */}
      <div className="crt-overlay" />

      {/* Header */}
      <div className="tetris-header">
        <div className="tetris-logo">
          <span className="logo-t">T</span>
          <span className="logo-e">E</span>
          <span className="logo-t2">T</span>
          <span className="logo-r">R</span>
          <span className="logo-i">I</span>
          <span className="logo-s">S</span>
        </div>
        <div className="tetris-subtitle">NOVA COMMAND ARCADE</div>
      </div>

      {/* Game Area */}
      <div className="tetris-game-area">
        {/* Left Panel - Hold & Controls */}
        <div className="tetris-left-panel">
          <PiecePreview type={game.heldPiece} label="HOLD" />
          <ControlsHelp />
        </div>

        {/* Main Board */}
        <div className="tetris-board-wrapper">
          <div
            className="tetris-board"
            style={{
              width: BOARD_WIDTH * CELL_SIZE,
              height: BOARD_HEIGHT * CELL_SIZE,
            }}
          >
            {displayBoard.map((row, y) => (
              <div key={y} className="tetris-row">
                {row.map((cell, x) => (
                  <Cell key={`${x}-${y}`} type={cell} x={x} y={y} />
                ))}
              </div>
            ))}

            {/* Game Over Overlay */}
            {game.gameOver && (
              <div className="game-overlay game-over">
                <div className="overlay-text">GAME OVER</div>
                <div className="overlay-score">FINAL SCORE: {game.score}</div>
                <button className="retro-button" onClick={game.start}>
                  PLAY AGAIN
                </button>
                <div className="overlay-hint">Press R or ENTER</div>
              </div>
            )}

            {/* Pause Overlay */}
            {game.isPaused && !game.gameOver && (
              <div className="game-overlay paused">
                <div className="overlay-text">PAUSED</div>
                <button className="retro-button" onClick={game.resume}>
                  RESUME
                </button>
                <div className="overlay-hint">Press P or ESC</div>
              </div>
            )}

            {/* Start Screen */}
            {!game.isPlaying && !game.gameOver && (
              <div className="game-overlay start-screen">
                <div className="start-text">PRESS START</div>
                <button className="retro-button pulse" onClick={game.start}>
                  START GAME
                </button>
                <div className="overlay-hint">Press ENTER or SPACE</div>
                <ControlsHelp compact />
              </div>
            )}
          </div>

          {/* Board Frame */}
          <div className="board-frame" />
        </div>

        {/* Right Panel - Next & Stats */}
        <div className="tetris-right-panel">
          <PiecePreview type={game.nextPiece?.type || null} label="NEXT" />
          <StatsDisplay score={game.score} level={game.level} lines={game.lines} />
        </div>
      </div>

      {/* Mobile Controls */}
      <div className="mobile-controls">
        <div className="mobile-row">
          <button className="mobile-btn" onClick={game.rotateCCW}>↺</button>
          <button className="mobile-btn" onClick={game.hardDrop}>▼▼</button>
          <button className="mobile-btn" onClick={game.rotateCW}>↻</button>
        </div>
        <div className="mobile-row">
          <button className="mobile-btn" onClick={game.moveLeft}>◀</button>
          <button className="mobile-btn" onClick={game.moveDown}>▼</button>
          <button className="mobile-btn" onClick={game.moveRight}>▶</button>
        </div>
        <div className="mobile-row">
          <button className="mobile-btn wide" onClick={game.hold}>HOLD</button>
          <button className="mobile-btn wide" onClick={() => game.isPaused ? game.resume() : game.pause()}>
            {game.isPaused ? 'PLAY' : 'PAUSE'}
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="tetris-footer">
        <div className="footer-text">HIGH SCORES COMING SOON</div>
      </div>
    </div>
  )
}
