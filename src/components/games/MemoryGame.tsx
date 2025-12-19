import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { ArrowLeft, Trophy } from 'lucide-react';

interface MemoryGameProps {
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

const EMOJIS = ['🌟', '🎈', '🎨', '🎭', '🎪', '🎯', '🎲', '🎸'];

export function MemoryGame({ onComplete, onBack }: MemoryGameProps) {
  const [cards, setCards] = useState<{ id: number; emoji: string; flipped: boolean; matched: boolean }[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [startTime] = useState(Date.now());
  const [errors, setErrors] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    initializeGame();
  }, []);

  const initializeGame = () => {
    const gameEmojis = EMOJIS.slice(0, 6);
    const cardPairs = [...gameEmojis, ...gameEmojis];
    const shuffled = cardPairs
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({
        id: index,
        emoji,
        flipped: false,
        matched: false,
      }));
    setCards(shuffled);
  };

  const handleCardClick = (index: number) => {
    if (flippedIndices.length === 2 || cards[index].flipped || cards[index].matched) {
      return;
    }

    const newCards = [...cards];
    newCards[index].flipped = true;
    setCards(newCards);

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(moves + 1);
      const [first, second] = newFlipped;
      
      if (cards[first].emoji === cards[second].emoji) {
        setTimeout(() => {
          const updatedCards = [...cards];
          updatedCards[first].matched = true;
          updatedCards[second].matched = true;
          setCards(updatedCards);
          setMatches(matches + 1);
          setFlippedIndices([]);

          if (matches + 1 === 6) {
            handleGameComplete();
          }
        }, 500);
      } else {
        setErrors(errors + 1);
        setTimeout(() => {
          const updatedCards = [...cards];
          updatedCards[first].flipped = false;
          updatedCards[second].flipped = false;
          setCards(updatedCards);
          setFlippedIndices([]);
        }, 1000);
      }
    }
  };

  const handleGameComplete = () => {
    const duration = Date.now() - startTime;
    const score = Math.max(0, 1000 - moves * 10 - errors * 20);
    
    const metrics: GameMetrics = {
      score,
      duration,
      errors,
      attentionScore: Math.max(0, 100 - errors * 5),
      impulsivityScore: Math.min(100, errors * 10),
      hyperactivityScore: duration < 30000 ? 70 : duration < 60000 ? 50 : 30,
    };

    setGameOver(true);
    setTimeout(() => onComplete(metrics), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 to-purple-600 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Button variant="secondary" onClick={onBack}>
            <ArrowLeft className="size-4 mr-2" />
            Retour
          </Button>
          <div className="text-white text-center">
            <h2>Mémoire Magique 🧠</h2>
            <p>Coups: {moves} | Erreurs: {errors}</p>
          </div>
          <div className="w-24" />
        </div>

        <div className="grid grid-cols-4 gap-4">
          {cards.map((card, index) => (
            <Card
              key={card.id}
              className={`aspect-square flex items-center justify-center text-6xl cursor-pointer transition-all transform ${
                card.flipped || card.matched
                  ? 'bg-white rotate-0'
                  : 'bg-purple-300 hover:bg-purple-200'
              } ${card.matched ? 'opacity-50' : ''}`}
              onClick={() => handleCardClick(index)}
            >
              {card.flipped || card.matched ? card.emoji : '?'}
            </Card>
          ))}
        </div>

        {gameOver && (
          <div className="mt-8 text-center">
            <div className="bg-white rounded-lg p-8 inline-block animate-bounce">
              <Trophy className="size-16 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-purple-600 mb-2">Bravo ! 🎉</h3>
              <p className="text-gray-600">Tu as terminé en {moves} coups !</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
