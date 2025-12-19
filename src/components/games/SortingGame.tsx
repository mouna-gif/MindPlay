import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { ArrowLeft, Trophy } from 'lucide-react';

interface SortingGameProps {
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

interface Shape {
  id: number;
  type: 'circle' | 'square' | 'triangle';
  color: string;
  sorted: boolean;
}

const COLORS = ['red', 'blue', 'green', 'yellow'];

export function SortingGame({ onComplete, onBack }: SortingGameProps) {
  const [shapes, setShapes] = useState<Shape[]>([]);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [errors, setErrors] = useState(0);
  const [startTime] = useState(Date.now());
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    initializeShapes();
  }, []);

  const initializeShapes = () => {
    const types: ('circle' | 'square' | 'triangle')[] = ['circle', 'square', 'triangle'];
    const newShapes: Shape[] = [];
    
    for (let i = 0; i < 12; i++) {
      newShapes.push({
        id: i,
        type: types[Math.floor(Math.random() * types.length)],
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        sorted: false,
      });
    }
    
    setShapes(newShapes);
  };

  const handleShapeClick = (shapeId: number) => {
    if (!selectedColor) return;

    const shape = shapes.find((s) => s.id === shapeId);
    if (!shape || shape.sorted) return;

    if (shape.color === selectedColor) {
      setShapes((prev) =>
        prev.map((s) => (s.id === shapeId ? { ...s, sorted: true } : s))
      );
      setScore(score + 10);

      if (shapes.filter((s) => !s.sorted).length === 1) {
        handleGameComplete();
      }
    } else {
      setErrors(errors + 1);
    }
  };

  const handleGameComplete = () => {
    const duration = Date.now() - startTime;
    
    const metrics: GameMetrics = {
      score,
      duration,
      errors,
      attentionScore: Math.max(0, 100 - errors * 5),
      impulsivityScore: Math.min(100, errors * 8),
      hyperactivityScore: duration < 20000 ? 70 : duration < 40000 ? 50 : 30,
    };

    setGameOver(true);
    setTimeout(() => onComplete(metrics), 2000);
  };

  const renderShape = (shape: Shape) => {
    const colorClass = {
      red: 'bg-red-500',
      blue: 'bg-blue-500',
      green: 'bg-green-500',
      yellow: 'bg-yellow-500',
    }[shape.color];

    if (shape.type === 'circle') {
      return <div className={`w-full h-full rounded-full ${colorClass}`} />;
    } else if (shape.type === 'square') {
      return <div className={`w-full h-full ${colorClass}`} />;
    } else {
      return (
        <div className="w-full h-full flex items-center justify-center">
          <div
            className={`w-0 h-0 border-l-[30px] border-l-transparent border-r-[30px] border-r-transparent border-b-[52px] ${
              shape.color === 'red' ? 'border-b-red-500' :
              shape.color === 'blue' ? 'border-b-blue-500' :
              shape.color === 'green' ? 'border-b-green-500' :
              'border-b-yellow-500'
            }`}
          />
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 to-green-600 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Button variant="secondary" onClick={onBack}>
            <ArrowLeft className="size-4 mr-2" />
            Retour
          </Button>
          <div className="text-white text-center">
            <h2>Tri Rapide 🔷</h2>
            <p>Score: {score} | Erreurs: {errors}</p>
          </div>
          <div className="w-24" />
        </div>

        <div className="bg-white rounded-lg p-8 mb-6">
          <h3 className="text-center mb-4">Choisis une couleur :</h3>
          <div className="flex gap-4 justify-center">
            {COLORS.map((color) => (
              <button
                key={color}
                className={`w-20 h-20 rounded-lg transition-all ${
                  color === 'red' ? 'bg-red-500' :
                  color === 'blue' ? 'bg-blue-500' :
                  color === 'green' ? 'bg-green-500' :
                  'bg-yellow-500'
                } ${
                  selectedColor === color ? 'ring-4 ring-white scale-110' : 'hover:scale-105'
                }`}
                onClick={() => setSelectedColor(color)}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">
          {shapes.map((shape) => (
            <div
              key={shape.id}
              className={`aspect-square bg-white rounded-lg p-4 cursor-pointer transition-all ${
                shape.sorted ? 'opacity-30' : 'hover:shadow-lg hover:scale-105'
              }`}
              onClick={() => handleShapeClick(shape.id)}
            >
              {renderShape(shape)}
            </div>
          ))}
        </div>

        {gameOver && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-lg p-8 text-center animate-bounce">
              <Trophy className="size-16 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-green-600 mb-2">Bravo ! 🎉</h3>
              <p className="text-gray-600">Score final: {score} points</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
