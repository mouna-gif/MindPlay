import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { ArrowLeft, Trophy } from 'lucide-react';

interface SequenceGameProps {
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

const COLORS = [
  { id: 'red', bg: 'bg-red-500', active: 'bg-red-300' },
  { id: 'blue', bg: 'bg-blue-500', active: 'bg-blue-300' },
  { id: 'green', bg: 'bg-green-500', active: 'bg-green-300' },
  { id: 'yellow', bg: 'bg-yellow-500', active: 'bg-yellow-300' },
];

export function SequenceGame({ onComplete, onBack }: SequenceGameProps) {
  const [sequence, setSequence] = useState<string[]>([]);
  const [playerSequence, setPlayerSequence] = useState<string[]>([]);
  const [activeColor, setActiveColor] = useState<string | null>(null);
  const [isShowingSequence, setIsShowingSequence] = useState(false);
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [errors, setErrors] = useState(0);
  const [startTime] = useState(Date.now());
  const [gameOver, setGameOver] = useState(false);
  const [status, setStatus] = useState<'ready' | 'showing' | 'playing'>('ready');

  useEffect(() => {
    if (level <= 8) {
      startNewRound();
    } else {
      handleGameComplete();
    }
  }, [level]);

  const startNewRound = () => {
    setStatus('ready');
    const newSequence = [...sequence, COLORS[Math.floor(Math.random() * COLORS.length)].id];
    setSequence(newSequence);
    setPlayerSequence([]);
    
    setTimeout(() => {
      playSequence(newSequence);
    }, 1000);
  };

  const playSequence = async (seq: string[]) => {
    setStatus('showing');
    setIsShowingSequence(true);

    for (const colorId of seq) {
      setActiveColor(colorId);
      await new Promise((resolve) => setTimeout(resolve, 600));
      setActiveColor(null);
      await new Promise((resolve) => setTimeout(resolve, 200));
    }

    setIsShowingSequence(false);
    setStatus('playing');
  };

  const handleColorClick = (colorId: string) => {
    if (isShowingSequence) return;

    const newPlayerSequence = [...playerSequence, colorId];
    setPlayerSequence(newPlayerSequence);

    setActiveColor(colorId);
    setTimeout(() => setActiveColor(null), 300);

    const currentIndex = newPlayerSequence.length - 1;
    
    if (newPlayerSequence[currentIndex] !== sequence[currentIndex]) {
      setErrors(errors + 1);
      setTimeout(() => {
        startNewRound();
      }, 1000);
    } else if (newPlayerSequence.length === sequence.length) {
      setScore(score + level * 10);
      setTimeout(() => {
        setLevel(level + 1);
      }, 1000);
    }
  };

  const handleGameComplete = () => {
    const duration = Date.now() - startTime;
    
    const metrics: GameMetrics = {
      score,
      duration,
      errors,
      attentionScore: Math.max(0, 100 - errors * 10),
      impulsivityScore: Math.min(100, errors * 12),
      hyperactivityScore: 40,
    };

    setGameOver(true);
    setTimeout(() => onComplete(metrics), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-400 to-indigo-600 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Button variant="secondary" onClick={onBack}>
            <ArrowLeft className="size-4 mr-2" />
            Retour
          </Button>
          <div className="text-white text-center">
            <h2>Séquence Magique ✨</h2>
            <p>Niveau {level} | Score: {score}</p>
          </div>
          <div className="w-24" />
        </div>

        <div className="bg-white rounded-lg p-8 mb-6 text-center">
          {status === 'ready' && (
            <div className="text-2xl text-gray-600">Prépare-toi...</div>
          )}
          {status === 'showing' && (
            <div className="text-2xl text-indigo-600">Mémorise la séquence ! 👀</div>
          )}
          {status === 'playing' && (
            <div className="text-2xl text-green-600">À ton tour ! 🎮</div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-6">
          {COLORS.map((color) => (
            <button
              key={color.id}
              className={`aspect-square rounded-xl transition-all transform ${
                activeColor === color.id ? color.active : color.bg
              } ${
                activeColor === color.id ? 'scale-95' : 'hover:scale-105'
              } ${
                isShowingSequence ? 'cursor-not-allowed' : 'cursor-pointer'
              }`}
              onClick={() => handleColorClick(color.id)}
              disabled={isShowingSequence}
            />
          ))}
        </div>

        {gameOver && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-lg p-8 text-center animate-bounce">
              <Trophy className="size-16 text-indigo-500 mx-auto mb-4" />
              <h3 className="text-indigo-600 mb-2">Bravo ! 🎉</h3>
              <p className="text-gray-600">Niveau atteint: {level}</p>
              <p className="text-gray-600">Score final: {score} points</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
