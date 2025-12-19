import { useState, useEffect, useRef } from 'react';
import { Button } from '../ui/button';
import { ArrowLeft, Trophy } from 'lucide-react';

interface FruitCatchGameProps {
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

interface FallingItem {
  id: number;
  x: number;
  y: number;
  emoji: string;
  isBomb: boolean;
  caught: boolean;
}

const FRUITS = ['🍎', '🍊', '🍌', '🍇', '🍓', '🍑'];

export function FruitCatchGame({ onComplete, onBack }: FruitCatchGameProps) {
  const [basketX, setBasketX] = useState(250);
  const [items, setItems] = useState<FallingItem[]>([]);
  const [score, setScore] = useState(0);
  const [bombsCaught, setBombsCaught] = useState(0);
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
        const isBomb = Math.random() < 0.25;
        const newItem: FallingItem = {
          id: Date.now() + Math.random(),
          x: Math.random() * (rect.width - 60),
          y: -50,
          emoji: isBomb ? '💣' : FRUITS[Math.floor(Math.random() * FRUITS.length)],
          isBomb,
          caught: false,
        };
        setItems((prev) => [...prev, newItem]);
      }
    }, 800);

    return () => {
      clearInterval(timer);
      clearInterval(spawner);
    };
  }, []);

  useEffect(() => {
    const animationFrame = setInterval(() => {
      setItems((prev) => {
        const updated = prev.map((item) => ({
          ...item,
          y: item.y + 4,
        }));

        // Check for catches
        updated.forEach((item) => {
          if (
            !item.caught &&
            item.y > 500 &&
            item.y < 580 &&
            item.x > basketX - 40 &&
            item.x < basketX + 40
          ) {
            item.caught = true;
            if (item.isBomb) {
              setBombsCaught((b) => b + 1);
              setScore((s) => Math.max(0, s - 20));
            } else {
              setScore((s) => s + 10);
            }
          }
        });

        return updated.filter((item) => item.y < 600);
      });
    }, 50);

    return () => clearInterval(animationFrame);
  }, [basketX]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left - 40;
      setBasketX(Math.max(0, Math.min(rect.width - 80, x)));
    }
  };

  const handleGameComplete = () => {
    const duration = Date.now() - startTime;
    
    const metrics: GameMetrics = {
      score,
      duration,
      errors: bombsCaught,
      attentionScore: Math.min(100, score / 2),
      impulsivityScore: Math.min(100, bombsCaught * 15),
      hyperactivityScore: Math.min(100, score / 2),
    };

    setGameOver(true);
    setTimeout(() => onComplete(metrics), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-400 to-orange-400 p-8">
      <div className="max-w-6xl mx-auto h-[calc(100vh-4rem)]">
        <div className="flex items-center justify-between mb-4">
          <Button variant="secondary" onClick={onBack}>
            <ArrowLeft className="size-4 mr-2" />
            Retour
          </Button>
          <div className="text-white text-center bg-black/20 px-6 py-2 rounded-lg">
            <h2>Attrape les Fruits 🍎</h2>
            <p>Score: {score} | Temps: {timeLeft}s</p>
          </div>
          <div className="w-24" />
        </div>

        <div
          ref={containerRef}
          className="relative h-full bg-gradient-to-b from-sky-300 to-green-400 rounded-lg overflow-hidden cursor-none"
          onMouseMove={handleMouseMove}
        >
          {items.map((item) =>
            !item.caught ? (
              <div
                key={item.id}
                className="absolute text-5xl"
                style={{
                  left: item.x,
                  top: item.y,
                }}
              >
                {item.emoji}
              </div>
            ) : null
          )}

          <div
            className="absolute bottom-8 text-6xl transition-all duration-75"
            style={{ left: basketX }}
          >
            🧺
          </div>

          {gameOver && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <div className="bg-white rounded-lg p-8 text-center animate-bounce">
                <Trophy className="size-16 text-red-500 mx-auto mb-4" />
                <h3 className="text-red-600 mb-2">Bravo ! 🎉</h3>
                <p className="text-gray-600">Score final: {score} points</p>
                <p className="text-gray-500">Bombes attrapées: {bombsCaught}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
