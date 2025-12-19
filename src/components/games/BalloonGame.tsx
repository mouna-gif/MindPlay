import { useState, useEffect, useRef } from 'react';
import { Button } from '../ui/button';
import { ArrowLeft, Trophy } from 'lucide-react';

interface BalloonGameProps {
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

interface Balloon {
  id: number;
  x: number;
  y: number;
  color: string;
  popped: boolean;
}

const COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

export function BalloonGame({ onComplete, onBack }: BalloonGameProps) {
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [startTime] = useState(Date.now());
  const [gameOver, setGameOver] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleGameComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const spawner = setInterval(() => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const newBalloon: Balloon = {
          id: Date.now(),
          x: Math.random() * (rect.width - 80) + 40,
          y: rect.height,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          popped: false,
        };
        setBalloons((prev) => [...prev, newBalloon]);
      }
    }, 1000);

    return () => {
      clearInterval(timer);
      clearInterval(spawner);
    };
  }, []);

  useEffect(() => {
    const animationFrame = setInterval(() => {
      setBalloons((prev) => {
        const updated = prev.map((balloon) => ({
          ...balloon,
          y: balloon.y - 3,
        }));

        const escaped = updated.filter((b) => b.y < -100 && !b.popped);
        if (escaped.length > 0) {
          setMissed((m) => m + escaped.length);
        }

        return updated.filter((b) => b.y > -100 || !b.popped);
      });
    }, 50);

    return () => clearInterval(animationFrame);
  }, []);

  const handleBalloonClick = (balloonId: number) => {
    setBalloons((prev) =>
      prev.map((b) => (b.id === balloonId ? { ...b, popped: true } : b))
    );
    setScore(score + 10);
  };

  const handleGameComplete = () => {
    const duration = Date.now() - startTime;
    
    const metrics: GameMetrics = {
      score,
      duration,
      errors: missed,
      attentionScore: Math.min(100, score / 2),
      impulsivityScore: 30,
      hyperactivityScore: Math.min(100, score / 2),
    };

    setGameOver(true);
    setTimeout(() => onComplete(metrics), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-400 to-sky-200 p-8">
      <div className="max-w-6xl mx-auto h-[calc(100vh-4rem)]">
        <div className="flex items-center justify-between mb-4">
          <Button variant="secondary" onClick={onBack}>
            <ArrowLeft className="size-4 mr-2" />
            Retour
          </Button>
          <div className="text-white text-center bg-black/20 px-6 py-2 rounded-lg">
            <h2>Éclate les Ballons 🎈</h2>
            <p>Score: {score} | Temps: {timeLeft}s</p>
          </div>
          <div className="w-24" />
        </div>

        <div
          ref={containerRef}
          className="relative h-full bg-gradient-to-b from-transparent to-green-300 rounded-lg overflow-hidden"
        >
          {balloons.map((balloon) =>
            !balloon.popped ? (
              <div
                key={balloon.id}
                className="absolute cursor-pointer hover:scale-110 transition-transform"
                style={{
                  left: balloon.x,
                  top: balloon.y,
                }}
                onClick={() => handleBalloonClick(balloon.id)}
              >
                <svg width="60" height="80" viewBox="0 0 60 80">
                  <ellipse cx="30" cy="40" rx="25" ry="35" fill={balloon.color} />
                  <line x1="30" y1="75" x2="30" y2="120" stroke="#666" strokeWidth="2" />
                  <polygon points="27,75 33,75 30,85" fill={balloon.color} opacity="0.8" />
                </svg>
              </div>
            ) : null
          )}

          {gameOver && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <div className="bg-white rounded-lg p-8 text-center animate-bounce">
                <Trophy className="size-16 text-pink-500 mx-auto mb-4" />
                <h3 className="text-pink-600 mb-2">Bravo ! 🎉</h3>
                <p className="text-gray-600">Score final: {score} points</p>
                <p className="text-gray-500">Ballons manqués: {missed}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
