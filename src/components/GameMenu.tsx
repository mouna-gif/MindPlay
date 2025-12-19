// src/components/GameMenu.tsx
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Brain, Star, Clock, Shapes, CircleDot, Sparkles, Apple, Waypoints, ArrowLeft, BarChart3, Video } from 'lucide-react';
import { Child } from '../lib/db';

// === AJOUT : Importer le composant CameraMonitor ===
import { CameraMonitor } from './CameraMonitor';

interface GameMenuProps {
  child: Child;
  onSelectGame: (gameName: string) => void;
  onBack: () => void;
  onViewDashboard: () => void;
  cameraActive: boolean;
  onToggleCamera: () => void;
}

const GAMES = [
  {
    id: 'memory',
    name: 'Mémoire Magique',
    icon: Brain,
    description: 'Retrouve les paires de cartes identiques',
    color: 'from-purple-400 to-purple-600',
  },
  {
    id: 'stars',
    name: 'Chasse aux Étoiles',
    icon: Star,
    description: 'Clique sur les étoiles qui apparaissent',
    color: 'from-yellow-400 to-orange-500',
  },
  {
    id: 'patience',
    name: 'Tour de Patience',
    icon: Clock,
    description: 'Attends le bon moment pour cliquer',
    color: 'from-blue-400 to-blue-600',
  },
  {
    id: 'sorting',
    name: 'Tri Rapide',
    icon: Shapes,
    description: 'Trie les formes par couleur',
    color: 'from-green-400 to-green-600',
  },
  {
    id: 'balloons',
    name: 'Éclate les Ballons',
    icon: CircleDot,
    description: 'Clique sur les ballons avant qu\'ils s\'envolent',
    color: 'from-pink-400 to-pink-600',
  },
  {
    id: 'sequence',
    name: 'Séquence Magique',
    icon: Sparkles,
    description: 'Mémorise et reproduis la séquence',
    color: 'from-indigo-400 to-indigo-600',
  },
  {
    id: 'fruits',
    name: 'Attrape les Fruits',
    icon: Apple,
    description: 'Attrape les fruits, évite les bombes',
    color: 'from-red-400 to-red-600',
  },
  {
    id: 'maze',
    name: 'Labyrinthe Magique',
    icon: Waypoints,
    description: 'Trouve la sortie du labyrinthe',
    color: 'from-teal-400 to-teal-600',
  },
];

export function GameMenu({ child, onSelectGame, onBack, onViewDashboard, cameraActive, onToggleCamera }: GameMenuProps) {
  // === MODIFICATION : On change la structure principale pour mettre la caméra à côté ===
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-100 to-blue-100 p-8">
      <div className="max-w-7xl mx-auto flex gap-6">
        {/* Contenu principal (header, notification et jeux) */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <Button variant="outline" onClick={onBack}>
                <ArrowLeft className="size-4 mr-2" />
                Retour
              </Button>
              <div className="flex items-center gap-3">
                <span className="text-4xl">{child.avatar}</span>
                <div>
                  <h1 className="text-purple-600">Bonjour {child.name} ! 🎮</h1>
                  <p className="text-gray-600">Choisis un jeu pour t'amuser</p>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                variant={cameraActive ? 'default' : 'outline'}
                onClick={onToggleCamera}
                className={cameraActive ? 'bg-red-500 hover:bg-red-600' : ''}
              >
                <Video className="size-4 mr-2" />
                {cameraActive ? 'Caméra Active' : 'Activer Caméra'}
              </Button>
              <Button variant="outline" onClick={onViewDashboard}>
                <BarChart3 className="size-4 mr-2" />
                Tableau de bord
              </Button>
            </div>
          </div>

          {cameraActive && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-lg flex items-center gap-3">
              <div className="size-3 bg-red-500 rounded-full animate-pulse" />
              <p className="text-red-700">
                📹 La caméra analyse les mouvements pendant que tu joues pour t'aider à mieux te concentrer !
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {GAMES.map((game) => (
              <Card
                key={game.id}
                className="cursor-pointer hover:shadow-xl transition-all transform hover:scale-105 bg-white overflow-hidden group"
                onClick={() => onSelectGame(game.id)}
              >
                <div className={`h-3 bg-gradient-to-r ${game.color}`} />
                <CardHeader className="text-center">
                  <div className={`inline-flex items-center justify-center size-16 rounded-full bg-gradient-to-r ${game.color} mb-4 mx-auto group-hover:rotate-12 transition-transform`}>
                    <game.icon className="size-8 text-white" />
                  </div>
                  <CardTitle>{game.name}</CardTitle>
                  <CardDescription>{game.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full">
                    Jouer maintenant
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* === AJOUT : Fenêtre de la caméra sur le côté === */}
        {cameraActive && (
          <div className="w-80 flex-shrink-0">
            <Card className="shadow-lg"> {/* La classe "sticky" n'est pas ici */}
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Flux Caméra en Direct</CardTitle>
              </CardHeader>
              <CardContent className="p-0 h-48"> {/* Taille fixe pour une petite fenêtre */}
                <CameraMonitor isActive={cameraActive} />
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}