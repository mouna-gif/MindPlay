import { useState, useEffect, useRef } from 'react';
import { Button } from '../ui/button';
import { ArrowLeft, Trophy } from 'lucide-react';

interface StarHuntGameProps {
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

interface Star {
  id: number;
  x: number;
  y: number;
  clicked: boolean;
}

export function StarHuntGame({ onComplete, onBack }: StarHuntGameProps) {
  const [stars, setStars] = useState<Star[]>([]);
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState(0);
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

    const starSpawner = setInterval(() => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const newStar: Star = {
          id: Date.now(),
          x: Math.random() * (rect.width - 60),
          y: Math.random() * (rect.height - 60),
          clicked: false,
        };
        setStars((prev) => [...prev, newStar]);

        setTimeout(() => {
          setStars((prev) => prev.filter((s) => s.id !== newStar.id));
        }, 2000);
      }
    }, 800);

    return () => {
      clearInterval(timer);
      clearInterval(starSpawner);
    };
  }, []);

  const handleStarClick = (starId: number) => {
    setStars((prev) =>
      prev.map((s) => (s.id === starId ? { ...s, clicked: true } : s))
    );
    setScore(score + 10);
  };

  const handleMissClick = () => {
    setMisses(misses + 1);
  };

  const handleGameComplete = () => {
    const duration = Date.now() - startTime;
    
    const metrics: GameMetrics = {
      score,
      duration,
      errors: misses,
      attentionScore: Math.min(100, score / 3),
      impulsivityScore: Math.min(100, misses * 5),
      hyperactivityScore: score > 200 ? 70 : score > 150 ? 50 : 30,
    };

    setGameOver(true);
    setTimeout(() => onComplete(metrics), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-400 to-orange-500 p-8">
      <div className="max-w-6xl mx-auto h-[calc(100vh-4rem)]">
        <div className="flex items-center justify-between mb-4">
          <Button variant="secondary" onClick={onBack}>
            <ArrowLeft className="size-4 mr-2" />
            Retour
          </Button>
          <div className="text-white text-center">
            <h2>Chasse aux Étoiles ⭐</h2>
            <p>Score: {score} | Temps: {timeLeft}s</p>
          </div>
          <div className="w-24" />
        </div>

        <div
          ref={containerRef}
          className="relative h-full bg-gradient-to-b from-blue-900 to-purple-900 rounded-lg overflow-hidden cursor-crosshair"
          onClick={handleMissClick}
        >
          {stars.map((star) =>
            !star.clicked ? (
              <div
                key={star.id}
                className="absolute text-5xl animate-pulse cursor-pointer hover:scale-125 transition-transform"
                style={{ left: star.x, top: star.y }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleStarClick(star.id);
                }}
              >
                ⭐
              </div>
            ) : null
          )}

          {gameOver && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <div className="bg-white rounded-lg p-8 text-center animate-bounce">
                <Trophy className="size-16 text-yellow-500 mx-auto mb-4" />
                <h3 className="text-yellow-600 mb-2">Bravo ! 🎉</h3>
                <p className="text-gray-600">Score final: {score} points</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
