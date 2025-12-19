// app.tsx
import { useState, useEffect } from 'react';
import { LoginPage } from './components/LoginPage';
import { RegisterPage } from './components/RegisterPage';
import { ChildSelector } from './components/ChildSelector';
import { GameMenu } from './components/GameMenu';
import { Dashboard } from './components/Dashboard';
import { CameraMonitor } from './components/CameraMonitor';

// Games
import { MemoryGame } from './components/games/MemoryGame';
import { StarHuntGame } from './components/games/StarHuntGame';
import { PatienceGame } from './components/games/PatienceGame';
import { SortingGame } from './components/games/SortingGame';
import { BalloonGame } from './components/games/BalloonGame';
import { SequenceGame } from './components/games/SequenceGame';
import { FruitCatchGame } from './components/games/FruitCatchGame';
import { MazeGame } from './components/games/MazeGame';

import { auth, AuthSession } from './lib/auth';
import { db, Child, User } from './lib/db';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';
type Screen = 'login' | 'register' | 'child-selector' | 'game-menu' | 'game' | 'dashboard';

interface GameMetrics {
  score: number;
  duration: number;
  errors: number;
  attentionScore: number;
  impulsivityScore: number;
  hyperactivityScore: number;
}

const GAME_NAMES: Record<string, string> = {
  memory: 'Mémoire Magique',
  stars: 'Chasse aux Étoiles',
  patience: 'Tour de Patience',
  sorting: 'Tri Rapide',
  balloons: 'Éclate les Ballons',
  sequence: 'Séquence Magique',
  fruits: 'Attrape les Fruits',
  maze: 'Labyrinthe Magique',
};

export default function App() {
  const [screen, setScreen] = useState<Screen>('login');
  const [session, setSession] = useState<AuthSession | null>(null);
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [children, setChildren] = useState<Child[]>([]);
  const [currentGame, setCurrentGame] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraData, setCameraData] = useState<{
    movements: number;
    fidgeting: number;
    eyeTracking: number;
    posture: string;
  } | null>(null);

  // ======== DÉBUT DE LA CORRECTION ========
  // On utilise une fonction async interne au useEffect pour gérer correctement les appels asynchrones
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // 1. On essaie de créer le compte démo (sans bloquer si ça échoue)
        try {
          await auth.register('parent@demo.com', 'demo123', 'Parent Démo');
        } catch (error) {
          // C'est normal si le compte existe déjà, on ne fait rien de spécial
          console.log('Compte démo déjà existant.');
        }

        // 2. On vérifie si une session existe déjà dans le navigateur
        const existingSession = auth.getSession();
        if (existingSession) {
          setSession(existingSession);
          setScreen('child-selector');
          // 3. On charge les enfants de l'utilisateur. C'est l'appel le plus critique.
          await loadChildren(existingSession.user.id);
        }
      } catch (error) {
        // Si une erreur imprévue se produit pendant l'initialisation, on l'affiche dans la console
        // au lieu de laisser l'application planter.
        console.error("Erreur lors de l'initialisation de l'application :", error);
      }
    };

    initializeApp();
  }, []); // Le crochet ne s'exécute qu'une fois au chargement

  // La fonction pour charger les enfants gère maintenant les erreurs
  const loadChildren = async (userId: string) => {
    try {
      const childList = await db.getChildren(userId);
      setChildren(childList);
    } catch (error) {
      console.error("Erreur lors du chargement des enfants depuis le backend :", error);
      // En cas d'erreur, on s'assure que la liste des enfants est vide pour éviter des bugs d'affichage
      setChildren([]);
    }
  };
  // ======== FIN DE LA CORRECTION ========

  const handleLogin = async (email: string, password: string) => {
    const authSession = await auth.login(email, password);
    if (authSession) {
      setSession(authSession);
      setScreen('child-selector');
      await loadChildren(authSession.user.id);
      toast.success('Connexion réussie !');
    } else {
      throw new Error('Invalid credentials');
    }
  };

  const handleRegister = async (email: string, password: string, name: string) => {
    const authSession = await auth.register(email, password, name);
    setSession(authSession);
    setScreen('child-selector');
    await loadChildren(authSession.user.id);
    toast.success('Compte créé avec succès !');
  };

  const handleLogout = () => {
    auth.logout();
    setSession(null);
    setSelectedChild(null);
    setChildren([]);
    setScreen('login');
    toast.info('Déconnexion réussie');
  };

  const handleSelectChild = (child: Child) => {
    setSelectedChild(child);
    setScreen('game-menu');
  };

  const handleCreateChild = async (name: string, age: number) => {
    if (!session) return;
    
    const avatars = ['🦄', '🐻', '🦊', '🐼', '🦁', '🐸', '🐨', '🦋', '🌟', '🚀'];
    const avatar = avatars[Math.floor(Math.random() * avatars.length)];
    
    const newChild = await db.createChild({
      userId: session.user.id,
      name,
      age,
      avatar,
    });

    await loadChildren(session.user.id);
    toast.success(`Profil de ${name} créé avec succès !`);
  };

  const handleSelectGame = (gameName: string) => {
    setCurrentGame(gameName);
    setScreen('game');
  };

  const handleGameComplete = async (metrics: GameMetrics) => {
    if (!selectedChild) return;

    const gameName = GAME_NAMES[currentGame || ''];

    // Save game session
    await db.createGameSession({
      childId: selectedChild.id,
      gameName,
      score: metrics.score,
      duration: metrics.duration,
      errors: metrics.errors,
      completionTime: metrics.duration,
      metrics: {
        attentionScore: metrics.attentionScore,
        impulsivityScore: metrics.impulsivityScore,
        hyperactivityScore: metrics.hyperactivityScore,
        focusTime: metrics.duration,
        distractionCount: metrics.errors,
      },
    });

    // Save camera analysis if active
    if (cameraActive && cameraData) {
      const sessions = await db.getGameSessions(selectedChild.id);
      const latestSession = sessions[sessions.length - 1];
      
      if (latestSession) {
        await db.createCameraAnalysis({
          sessionId: latestSession.id,
          childId: selectedChild.id,
          movements: cameraData.movements,
          fidgeting: cameraData.fidgeting,
          eyeTracking: cameraData.eyeTracking,
          posture: cameraData.posture,
        });
      }
    }

    toast.success(`${gameName} terminé ! Score: ${metrics.score}`);
    setScreen('game-menu');
  };

  const handleBackToMenu = () => {
    setCurrentGame(null);
    setScreen('game-menu');
  };

  const handleBackToChildSelector = () => {
    setSelectedChild(null);
    setCameraActive(false);
    setScreen('child-selector');
  };

  const handleViewDashboard = () => {
    setScreen('dashboard');
  };

  const handleBackFromDashboard = () => {
    setScreen('game-menu');
  };

  const handleCameraAnalysisUpdate = (data: {
    movements: number;
    fidgeting: number;
    eyeTracking: number;
    posture: string;
  }) => {
    setCameraData(data);
  };

  const renderGame = () => {
    const gameProps = {
      onComplete: handleGameComplete,
      onBack: handleBackToMenu,
    };

    switch (currentGame) {
      case 'memory':
        return <MemoryGame {...gameProps} />;
      case 'stars':
        return <StarHuntGame {...gameProps} />;
      case 'patience':
        return <PatienceGame {...gameProps} />;
      case 'sorting':
        return <SortingGame {...gameProps} />;
      case 'balloons':
        return <BalloonGame {...gameProps} />;
      case 'sequence':
        return <SequenceGame {...gameProps} />;
      case 'fruits':
        return <FruitCatchGame {...gameProps} />;
      case 'maze':
        return <MazeGame {...gameProps} />;
      default:
        return null;
    }
  };

  return (
    <>
      {screen === 'login' && (
        <LoginPage
          onLogin={handleLogin}
          onSwitchToRegister={() => setScreen('register')}
        />
      )}

      {screen === 'register' && (
        <RegisterPage
          onRegister={handleRegister}
          onSwitchToLogin={() => setScreen('login')}
        />
      )}

      {screen === 'child-selector' && session && (
        <ChildSelector
          children={children}
          onSelectChild={handleSelectChild}
          onCreateChild={handleCreateChild}
          onLogout={handleLogout}
          parentName={session.user.name}
        />
      )}

      {screen === 'game-menu' && selectedChild && (
        <GameMenu
          child={selectedChild}
          onSelectGame={handleSelectGame}
          onBack={handleBackToChildSelector}
          onViewDashboard={handleViewDashboard}
          cameraActive={cameraActive}
          onToggleCamera={() => setCameraActive(!cameraActive)}
        />
      )}

      {screen === 'game' && selectedChild && (
        <>
          {renderGame()}
          <CameraMonitor
            isActive={cameraActive}
            onAnalysisUpdate={handleCameraAnalysisUpdate}
          />
        </>
      )}

      {screen === 'dashboard' && selectedChild && (
        <Dashboard child={selectedChild} onBack={handleBackFromDashboard} />
      )}

      <Toaster />
    </>
  );
}