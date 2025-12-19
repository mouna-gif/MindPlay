import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { ArrowLeft, Trophy } from 'lucide-react';

interface MazeGameProps {
  onComplete: (metrics: GameMetrics) => void;
  onBack: () => void;
}

interface GameMetrics {
  score: number;
  duration: number;
  errors: number;
  attentionScore: number;
  impulsivityScore: number;
  hyperactivityScore: number;
}

const MAZE = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [2, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  [1, 1, 1, 0, 1, 0, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  [1, 1, 1, 0, 1, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 1, 0, 1],
  [1, 0, 1, 1, 1, 1, 0, 0, 0, 3],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

export function MazeGame({ onComplete, onBack }: MazeGameProps) {
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 1 });
  const [moves, setMoves] = useState(0);
  const [wallHits, setWallHits] = useState(0);
  const [startTime] = useState(Date.now());
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) return;

      let newX = playerPos.x;
      let newY = playerPos.y;

      switch (e.key) {
        case 'ArrowUp':
          newY = Math.max(0, playerPos.y - 1);
          break;
        case 'ArrowDown':
          newY = Math.min(MAZE.length - 1, playerPos.y + 1);
          break;
        case 'ArrowLeft':
          newX = Math.max(0, playerPos.x - 1);
          break;
        case 'ArrowRight':
          newX = Math.min(MAZE[0].length - 1, playerPos.x + 1);
          break;
        default:
          return;
      }

      const cell = MAZE[newY][newX];

      if (cell === 1) {
        setWallHits(wallHits + 1);
      } else {
        setPlayerPos({ x: newX, y: newY });
        setMoves(moves + 1);

        if (cell === 3) {
          handleGameComplete();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playerPos, gameOver, moves, wallHits]);

  const handleGameComplete = () => {
    const duration = Date.now() - startTime;
    const score = Math.max(0, 500 - moves * 5 - wallHits * 10);
    
    const metrics: GameMetrics = {
      score,
      duration,
      errors: wallHits,
      attentionScore: Math.max(0, 100 - wallHits * 5),
      impulsivityScore: Math.min(100, wallHits * 10),
      hyperactivityScore: moves > 50 ? 60 : moves > 40 ? 40 : 20,
    };

    setGameOver(true);
    setTimeout(() => onComplete(metrics), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-400 to-teal-600 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Button variant="secondary" onClick={onBack}>
            <ArrowLeft className="size-4 mr-2" />
            Retour
          </Button>
          <div className="text-white text-center">
            <h2>Labyrinthe Magique 🌀</h2>
            <p>Coups: {moves} | Murs heurtés: {wallHits}</p>
          </div>
          <div className="w-24" />
        </div>

        <div className="bg-white rounded-lg p-6 mb-6">
          <p className="text-center text-gray-600">
            Utilise les flèches ⬆️⬇️⬅️➡️ pour te déplacer
          </p>
        </div>

        <div className="bg-gray-800 rounded-lg p-8 inline-block mx-auto block">
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${MAZE[0].length}, 1fr)` }}>
            {MAZE.map((row, y) =>
              row.map((cell, x) => {
                const isPlayer = playerPos.x === x && playerPos.y === y;
                
                let bgColor = 'bg-gray-700';
                let content = '';

                if (cell === 1) {
                  bgColor = 'bg-gray-900';
                } else if (cell === 2) {
                  bgColor = 'bg-green-400';
                  content = '🏁';
                } else if (cell === 3) {
                  bgColor = 'bg-yellow-400';
                  content = '🏆';
                } else {
                  bgColor = 'bg-white';
                }

                return (
                  <div
                    key={`${x}-${y}`}
                    className={`w-12 h-12 flex items-center justify-center text-2xl ${bgColor} rounded transition-all`}
                  >
                    {isPlayer ? '🧙' : content}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {gameOver && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-lg p-8 text-center animate-bounce">
              <Trophy className="size-16 text-teal-500 mx-auto mb-4" />
              <h3 className="text-teal-600 mb-2">Bravo ! 🎉</h3>
              <p className="text-gray-600">Tu as trouvé la sortie !</p>
              <p className="text-gray-500">En {moves} coups</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
