/**
 * TetrisPage - Arcade Game Page for Nova Command
 *
 * Standalone page wrapper for the Tetris game
 * with navigation back to the main app.
 */

import { ArrowLeft } from 'lucide-react'
import { useNavigation } from '../contexts/NavigationContext'
import TetrisGame from '../games/tetris/TetrisGame'

export default function TetrisPage() {
  const { navigate } = useNavigation()

  return (
    <div className="tetris-page">
      {/* Back Button */}
      <button
        className="tetris-back-btn"
        onClick={() => navigate('mission')}
        aria-label="Back to Mission Control"
      >
        <ArrowLeft size={16} />
        <span>EXIT ARCADE</span>
      </button>

      {/* Game */}
      <TetrisGame />

      <style>{`
        .tetris-page {
          position: fixed;
          inset: 0;
          z-index: 100;
          background: #0a0a0f;
        }

        .tetris-back-btn {
          position: fixed;
          top: 16px;
          left: 16px;
          z-index: 1001;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: rgba(20, 20, 30, 0.9);
          border: 1px solid #2a2a3a;
          color: #8080a0;
          font-family: 'Press Start 2P', 'Courier New', monospace;
          font-size: 10px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .tetris-back-btn:hover {
          background: rgba(30, 30, 45, 0.95);
          border-color: #00f0f0;
          color: #00f0f0;
          box-shadow: 0 0 10px rgba(0, 240, 240, 0.3);
        }

        .tetris-back-btn:active {
          transform: scale(0.98);
        }
      `}</style>
    </div>
  )
}
