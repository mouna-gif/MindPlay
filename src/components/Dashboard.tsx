// src/components/Dashboard.tsx
import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { ArrowLeft, Brain, TrendingUp, AlertTriangle, CheckCircle2, Activity } from 'lucide-react';
import { Child, GameSession, AIReport } from '../lib/db';
import { db } from '../lib/db';
import { aiAnalyzer } from '../lib/ai-analyzer';
import { toast } from 'sonner';

// === AJOUT : Importer le composant CameraMonitor ===
import { CameraMonitor } from './CameraMonitor';

interface DashboardProps {
  child: Child;
  onBack: () => void;
}

export function Dashboard({ child, onBack }: DashboardProps) {
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [aiReport, setAiReport] = useState<AIReport | null>(null);
  const [loading, setLoading] = useState(true);
  
  // === AJOUT : État pour gérer l'activation de la caméra ===
  const [isCameraActive, setIsCameraActive] = useState(false);

  useEffect(() => {
    loadData();
  }, [child.id]);

  // ======== FONCTION CORRIGÉE ========
  const loadData = async () => {
    try {
      // 1. Récupérer les sessions de jeu et les analyses caméra
      const gameSessions = await db.getGameSessions(child.id);
      const cameraAnalyses = await db.getCameraAnalyses(child.id);
      
      setSessions(gameSessions);

      // 2. Générer un nouveau rapport AI s'il y a des sessions
      if (gameSessions.length > 0) {
        const newReportData = aiAnalyzer.generateReport(gameSessions, cameraAnalyses);
        const savedReport = await db.createAIReport({ ...newReportData, childId: child.id });
        setAiReport(savedReport);
      } else {
        setAiReport(null);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des données du dashboard:", error);
      toast.error("Impossible de charger les données du tableau de bord.");
      setSessions([]);
      setAiReport(null);
    } finally {
      setLoading(false);
    }
  };

  const getRiskLevel = (probability: number) => {
    if (probability < 30) return { label: 'Faible', color: 'bg-green-500', variant: 'default' as const };
    if (probability < 60) return { label: 'Modéré', color: 'bg-yellow-500', variant: 'secondary' as const };
    return { label: 'Élevé', color: 'bg-red-500', variant: 'destructive' as const };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-100 to-blue-100 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-6xl mb-4">🔄</div>
          <p className="text-gray-600">Chargement des données...</p>
        </div>
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-100 to-blue-100 p-8">
        <div className="max-w-6xl mx-auto">
          <Button variant="outline" onClick={onBack} className="mb-8">
            <ArrowLeft className="size-4 mr-2" />
            Retour au menu
          </Button>
          
          <Card>
            <CardHeader className="text-center">
              <div className="text-6xl mb-4">📊</div>
              <CardTitle>Aucune donnée disponible</CardTitle>
              <CardDescription>
                {child.name} doit jouer à quelques jeux pour générer une analyse
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    );
  }

  const avgMetrics = {
    attention: sessions.reduce((sum, s) => sum + s.metrics.attentionScore, 0) / sessions.length,
    impulsivity: sessions.reduce((sum, s) => sum + s.metrics.impulsivityScore, 0) / sessions.length,
    hyperactivity: sessions.reduce((sum, s) => sum + s.metrics.hyperactivityScore, 0) / sessions.length,
  };

  const riskLevel = aiReport ? getRiskLevel(aiReport.adhdProbability) : null;

  // === MODIFICATION : On change la structure principale pour mettre la caméra à côté ===
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-100 to-blue-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* En-tête avec le bouton pour la caméra */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={onBack}>
              <ArrowLeft className="size-4 mr-2" />
              Retour
            </Button>
            <div className="flex items-center gap-3">
              <span className="text-4xl">{child.avatar}</span>
              <div>
                <h1 className="text-purple-600">Tableau de bord - {child.name}</h1>
                <p className="text-gray-600">{sessions.length} sessions de jeu analysées</p>
              </div>
            </div>
          </div>
          {/* === AJOUT : Bouton pour activer/désactiver la caméra === */}
          <Button 
            variant={isCameraActive ? "destructive" : "default"}
            onClick={() => setIsCameraActive(!isCameraActive)}
          >
            {isCameraActive ? 'Arrêter' : 'Démarrer'} la caméra
          </Button>
        </div>
      </div>

      {/* === AJOUT : Conteneur principal avec le dashboard et la caméra à côté === */}
      <div className="flex gap-6 max-w-7xl mx-auto">
        {/* Contenu principal du dashboard (prend toute la place disponible) */}
        <div className="flex-1 space-y-6">
          {/* AI Analysis Summary */}
          {aiReport && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="size-5" />
                    Analyse AI
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-5xl mb-2">{Math.round(aiReport.adhdProbability)}%</div>
                  <p className="text-purple-100">Probabilité ADHD</p>
                  <Badge variant={riskLevel?.variant} className="mt-3">
                    Risque {riskLevel?.label}
                  </Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="size-5" />
                    Niveau de confiance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl text-purple-600 mb-2">{aiReport.confidenceLevel}%</div>
                  <Progress value={aiReport.confidenceLevel} className="mb-2" />
                  <p className="text-xs text-gray-500">Basé sur {sessions.length} sessions</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="size-5" />
                    Patterns détectés
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs">Attention</span>
                    <Badge variant="outline">{aiReport.attentionPattern}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs">Impulsivité</span>
                    <Badge variant="outline">{aiReport.impulsivityLevel}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs">Hyperactivité</span>
                    <Badge variant="outline">{aiReport.hyperactivityLevel}</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Score d'Attention</CardTitle>
                <CardDescription>Capacité de concentration</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl text-blue-600 mb-2">{Math.round(avgMetrics.attention)}/100</div>
                <Progress value={avgMetrics.attention} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Score d'Impulsivité</CardTitle>
                <CardDescription>Contrôle des impulsions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl text-orange-600 mb-2">{Math.round(avgMetrics.impulsivity)}/100</div>
                <Progress value={avgMetrics.impulsivity} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Score d'Hyperactivité</CardTitle>
                <CardDescription>Niveau d'activité motrice</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl text-purple-600 mb-2">{Math.round(avgMetrics.hyperactivity)}/100</div>
                <Progress value={avgMetrics.hyperactivity} />
              </CardContent>
            </Card>
          </div>

          {/* Indicators */}
          {aiReport && aiReport.primaryIndicators.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="size-5 text-yellow-600" />
                  Indicateurs primaires
                </CardTitle>
                <CardDescription>Comportements observés pendant les jeux</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {aiReport.primaryIndicators.map((indicator, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <div className="size-2 bg-yellow-500 rounded-full mt-2" />
                      <span className="text-gray-700">{indicator}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Recommendations */}
          {aiReport && aiReport.recommendations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="size-5 text-green-600" />
                  Recommandations
                </CardTitle>
                <CardDescription>Actions suggérées par l'analyse AI</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {aiReport.recommendations.map((recommendation, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle2 className="size-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{recommendation}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Game History */}
          <Card>
            <CardHeader>
              <CardTitle>Historique des jeux</CardTitle>
              <CardDescription>Dernières sessions de jeu</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {sessions.slice(-10).reverse().map((session) => (
                  <div key={session.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div>{session.gameName}</div>
                      <div className="text-xs text-gray-500">
                        {new Date(session.timestamp).toLocaleDateString('fr-FR')}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-purple-600">{session.score} pts</div>
                      <div className="text-xs text-gray-500">{session.errors} erreurs</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Disclaimer */}
          <Card className="bg-amber-50 border-amber-200">
            <CardContent className="pt-6">
              <p className="text-xs text-amber-800">
                ⚠️ <strong>Important :</strong> Cette analyse est un outil de détection préliminaire et ne remplace pas un diagnostic médical professionnel. 
                Consultez un pédopsychiatre ou neuropsychologue qualifié pour une évaluation complète si vous avez des préoccupations.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* === AJOUT : Fenêtre de la caméra sur le côté, plus petite et non "sticky" === */}
        {isCameraActive && (
          <div className="w-80 flex-shrink-0">
            <Card className="shadow-lg"> {/* La classe "sticky top-4" a été supprimée ici */}
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Flux Caméra en Direct</CardTitle>
              </CardHeader>
              <CardContent className="p-0 h-48"> {/* La classe h-48 rend la fenêtre plus petite */}
                <CameraMonitor isActive={isCameraActive} />
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}