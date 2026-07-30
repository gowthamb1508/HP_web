import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useGameStore } from '../../services/store'
import BackgroundManager from '../../components/backgrounds/BackgroundManager'
import MatchHeader from '../../components/ui/MatchHeader'
import ResultScreen from '../../components/ui/ResultScreen'
import { audioManager } from '../../services/audio'

interface TicTacToeProps {
  onBack: () => void
}

type Square = 'X' | 'O' | null

const TicTacToe = ({ onBack }: TicTacToeProps) => {
  const { user, updateStats, addCoins } = useGameStore()
  const [board, setBoard] = useState<Square[]>(Array(9).fill(null))
  const [isXNext, setIsXNext] = useState(true)
  const [winner, setWinner] = useState<Square | 'Draw'>(null)
  const [userScore, setUserScore] = useState(0)
  const [cpuScore, setCpuScore] = useState(0)

  const calculateWinner = (squares: Square[]) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ]
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i]
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a]
      }
    }
    if (squares.every(s => s !== null)) return 'Draw'
    return null
  }

  const handleClick = (i: number) => {
    if (board[i] || winner || !isXNext) return
    const newBoard = [...board]
    newBoard[i] = 'X'
    setBoard(newBoard)
    setIsXNext(false)
    audioManager.playSfx('click')
  }

  useEffect(() => {
    const result = calculateWinner(board)
    if (result) {
      setWinner(result)
      if (result === 'X') {
        setUserScore(s => s + 1)
        updateStats('tictactoe', true)
        addCoins(30)
      } else if (result === 'O') {
        setCpuScore(s => s + 1)
        updateStats('tictactoe', false)
      }
      return
    }

    if (!isXNext) {
      const timer = setTimeout(() => {
        const emptySquares = board.map((s, i) => s === null ? i : null).filter(i => i !== null) as number[]
        if (emptySquares.length > 0) {
          const cpuMove = emptySquares[Math.floor(Math.random() * emptySquares.length)]
          const newBoard = [...board]
          newBoard[cpuMove] = 'O'
          setBoard(newBoard)
          setIsXNext(true)
          audioManager.playSfx('click')
        }
      }, 600)
      return () => clearTimeout(timer)
    }
  }, [board, isXNext, winner, updateStats, addCoins])

  const bgVariant = useMemo(() => {
    if (winner === 'X') return 'win'
    if (winner === 'O') return 'lose'
    return 'normal'
  }, [winner])

  const handleReset = () => {
    setBoard(Array(9).fill(null))
    setWinner(null)
    setIsXNext(true)
  }

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex flex-col items-center justify-center bg-[#050816]">
      <BackgroundManager gameId="tictactoe" variant={bgVariant} />

      <MatchHeader
        player1={{ name: user?.name || "Player", avatar: user?.avatar, score: userScore }}
        player2={{ name: "HP BOT", score: cpuScore, isBot: true }}
        centerData={{ label: "MATCH", value: "3x3 GRID", subLabel: isXNext ? "YOUR TURN" : "BOT TURN" }}
        onBack={onBack}
        accentColor={isXNext ? "#3b82f6" : "#a855f7"}
      />

      <main className="relative z-10 flex flex-col items-center justify-center p-6 w-full max-w-sm mt-20">
        <div className="grid grid-cols-3 gap-6 w-full aspect-square">
          {board.map((square, i) => (
            <motion.button
              key={i}
              whileHover={!square && !winner ? { scale: 1.05, backgroundColor: 'rgba(255,255,255,0.05)' } : {}}
              whileTap={!square && !winner ? { scale: 0.95 } : {}}
              onClick={() => handleClick(i)}
              className={`relative rounded-3xl glass-card flex items-center justify-center text-6xl font-black transition-all border-2 ${
                square === 'X' ? 'text-blue-500 border-blue-500/30 shadow-[0_0_30px_rgba(59,130,246,0.2)]' :
                square === 'O' ? 'text-purple-500 border-purple-500/30 shadow-[0_0_30px_rgba(168,85,247,0.2)]' :
                'border-white/5'
              }`}
            >
              {square && (
                <motion.span
                  initial={{ scale: 0, rotate: -45, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ type: 'spring', damping: 12 }}
                >
                  {square}
                </motion.span>
              )}

              {/* Tile Glow */}
              {!square && !winner && (
                <div className="absolute inset-0 bg-white/0 hover:bg-white/[0.02] transition-colors rounded-3xl" />
              )}
            </motion.button>
          ))}
        </div>

        <div className="mt-16 h-10 flex items-center justify-center">
          {!winner && (
             <motion.div
               animate={{ opacity: [0.4, 1, 0.4] }}
               transition={{ duration: 2, repeat: Infinity }}
               className="text-slate-500 font-black tracking-[0.3em] uppercase text-xs"
             >
               Battle in progress
             </motion.div>
          )}
        </div>
      </main>

      {winner && (
        <ResultScreen
          winner={winner === 'X' ? { name: user?.name || "You", avatar: user?.avatar, isUser: true } : { name: "HP BOT", isUser: false }}
          title={winner === 'X' ? "VICTORY" : winner === 'Draw' ? "DRAW" : "DEFEAT"}
          stats={[
            { label: 'MOVES MADE', value: board.filter(s => s !== null).length },
            { label: 'GRID SIZE', value: '3x3' },
            { label: 'WINNER', value: winner === 'Draw' ? 'NONE' : winner === 'X' ? 'YOU' : 'BOT' },
            { label: 'DIFFICULTY', value: 'PRO' }
          ]}
          xpEarned={winner === 'X' ? 30 : 5}
          coinsEarned={winner === 'X' ? 30 : 0}
          currentXp={user?.xp || 0}
          level={user?.level || 1}
          onPlayAgain={handleReset}
          onHome={onBack}
        />
      )}
    </div>
  )
}

export default TicTacToe
