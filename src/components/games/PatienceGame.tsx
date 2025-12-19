import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { ArrowLeft, Trophy } from 'lucide-react';

interface PatienceGameProps {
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

export function PatienceGame({ onComplete, onBack }: PatienceGameProps) {
  const [round, setRound] = useState(1);
  const [status, setStatus] = useState<'waiting' | 'ready' | 'too-early' | 'success'>('waiting');
  const [countdown, setCountdown] = useState(3);
  const [score, setScore] = useState(0);
  const [errors, setErrors] = useState(0);
  const [startTime] = useState(Date.now());
  const [gameOver, setGameOver] = useState(false);
  const [clickEnabled, setClickEnabled] = useState(false);

  useEffect(() => {
    startRound();
  }, [round]);

  const startRound = () => {
    setStatus('waiting');
    setClickEnabled(false);
    setCountdown(3);

    const countInterval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countInterval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    setTimeout(() => {
      setStatus('ready');
      setClickEnabled(true);
      
      setTimeout(() => {
        if (clickEnabled) {
          setStatus('too-early');
          nextRound(false);
        }
      }, 3000);
    }, 3000);
  };

  const handleClick = () => {
    if (!clickEnabled) return;

    if (status === 'ready') {
      setStatus('success');
      setScore(score + 100);
      setTimeout(() => nextRound(true), 1000);
    } else {
      setStatus('too-early');
      setErrors(errors + 1);
      setTimeout(() => nextRound(false), 1000);
    }
  };

  const nextRound = (success: boolean) => {
    if (round >= 5) {
      handleGameComplete();
    } else {
      setRound(round + 1);
    }
  };

  const handleGameComplete = () => {
    const duration = Date.now() - startTime;
    
    const metrics: GameMetrics = {
      score,
      duration,
      errors,
      attentionScore: Math.max(0, 100 - errors * 15),
      impulsivityScore: Math.min(100, errors * 25),
      hyperactivityScore: errors > 3 ? 80 : errors > 1 ? 50 : 20,
    };

    setGameOver(true);
    setTimeout(() => onComplete(metrics), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 to-blue-600 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Button variant="secondary" onClick={onBack}>
            <ArrowLeft className="size-4 mr-2" />
            Retour
          </Button>
          <div className="text-white text-center">
            <h2>Tour de Patience ⏰</h2>
            <p>Manche {round}/5 | Score: {score}</p>
          </div>
          <div className="w-24" />
        </div>

        <div className="bg-white rounded-lg p-12 text-center min-h-96 flex flex-col items-center justify-center">
          {status === 'waiting' && (
            <div>
              <div className="text-8xl mb-6">⏳</div>
              <h3 className="text-blue-600 mb-4">Attends le signal...</h3>
              <div className="text-6xl text-gray-400">{countdown}</div>
            </div>
          )}

          {status === 'ready' && (
            <div className="cursor-pointer animate-pulse" onClick={handleClick}>
              <div className="text-9xl mb-6">🎯</div>
              <h3 className="text-green-600">CLIQUE MAINTENANT !</h3>
            </div>
          )}

          {status === 'too-early' && (
            <div>
              <div className="text-8xl mb-6">❌</div>
              <h3 className="text-red-600">Trop tôt ! Sois patient...</h3>
            </div>
          )}

          {status === 'success' && (
            <div>
              <div className="text-8xl mb-6">✅</div>
              <h3 className="text-green-600">Parfait ! +100 points</h3>
            </div>
          )}

          {gameOver && (
            <div className="animate-bounce">
              <Trophy className="size-24 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-blue-600 mb-2">Bravo ! 🎉</h3>
              <p className="text-gray-600">Score final: {score} points</p>
              <p className="text-gray-500">Erreurs: {errors}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
