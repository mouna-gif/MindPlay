// Moteur d'analyse AI pour la détection ADHD
import { GameSession, CameraAnalysis, AIReport } from './db';

export class AIAnalyzer {
  analyzeGameSessions(sessions: GameSession[]): {
    attentionPattern: string;
    impulsivityLevel: string;
    hyperactivityLevel: string;
  } {
    if (sessions.length === 0) {
      return {
        attentionPattern: 'insufficient-data',
        impulsivityLevel: 'unknown',
        hyperactivityLevel: 'unknown',
      };
    }

    // Analyse de l'attention
    const avgAttention = sessions.reduce((sum, s) => sum + s.metrics.attentionScore, 0) / sessions.length;
    const attentionVariance = this.calculateVariance(sessions.map(s => s.metrics.attentionScore));
    
    let attentionPattern = 'stable';
    if (attentionVariance > 400) {
      attentionPattern = 'fluctuante';
    } else if (avgAttention < 50) {
      attentionPattern = 'déclinante';
    }

    // Analyse de l'impulsivité
    const avgImpulsivity = sessions.reduce((sum, s) => sum + s.metrics.impulsivityScore, 0) / sessions.length;
    const avgErrors = sessions.reduce((sum, s) => sum + s.errors, 0) / sessions.length;
    
    let impulsivityLevel = 'faible';
    if (avgImpulsivity > 70 || avgErrors > 15) {
      impulsivityLevel = 'élevée';
    } else if (avgImpulsivity > 50 || avgErrors > 10) {
      impulsivityLevel = 'modérée';
    }

    // Analyse de l'hyperactivité
    const avgHyperactivity = sessions.reduce((sum, s) => sum + s.metrics.hyperactivityScore, 0) / sessions.length;
    
    let hyperactivityLevel = 'faible';
    if (avgHyperactivity > 70) {
      hyperactivityLevel = 'élevée';
    } else if (avgHyperactivity > 50) {
      hyperactivityLevel = 'modérée';
    }

    return { attentionPattern, impulsivityLevel, hyperactivityLevel };
  }

  analyzeCameraData(analyses: CameraAnalysis[]): number {
    if (analyses.length === 0) return 0;

    const avgMovements = analyses.reduce((sum, a) => sum + a.movements, 0) / analyses.length;
    const avgFidgeting = analyses.reduce((sum, a) => sum + a.fidgeting, 0) / analyses.length;
    const avgEyeTracking = analyses.reduce((sum, a) => sum + a.eyeTracking, 0) / analyses.length;

    // Score combiné (0-100)
    return (avgMovements * 0.4 + avgFidgeting * 0.3 + (100 - avgEyeTracking) * 0.3);
  }

  generateReport(
    sessions: GameSession[],
    cameraAnalyses: CameraAnalysis[]
  ): Omit<AIReport, 'id' | 'childId' | 'timestamp'> {
    const gameAnalysis = this.analyzeGameSessions(sessions);
    const cameraScore = this.analyzeCameraData(cameraAnalyses);

    // Calcul de la probabilité ADHD (0-100)
    let adhdProbability = 0;
    let indicatorCount = 0;

    // Facteurs d'attention
    if (gameAnalysis.attentionPattern === 'fluctuante') {
      adhdProbability += 25;
      indicatorCount++;
    } else if (gameAnalysis.attentionPattern === 'déclinante') {
      adhdProbability += 20;
      indicatorCount++;
    }

    // Facteurs d'impulsivité
    if (gameAnalysis.impulsivityLevel === 'élevée') {
      adhdProbability += 30;
      indicatorCount++;
    } else if (gameAnalysis.impulsivityLevel === 'modérée') {
      adhdProbability += 15;
      indicatorCount++;
    }

    // Facteurs d'hyperactivité
    if (gameAnalysis.hyperactivityLevel === 'élevée') {
      adhdProbability += 30;
      indicatorCount++;
    } else if (gameAnalysis.hyperactivityLevel === 'modérée') {
      adhdProbability += 15;
      indicatorCount++;
    }

    // Facteur caméra
    if (cameraScore > 70) {
      adhdProbability += 15;
      indicatorCount++;
    } else if (cameraScore > 50) {
      adhdProbability += 10;
    }

    adhdProbability = Math.min(100, adhdProbability);

    // Niveau de confiance basé sur le nombre de sessions
    let confidenceLevel = Math.min(95, sessions.length * 10 + 30);

    // Indicateurs primaires
    const primaryIndicators: string[] = [];
    if (gameAnalysis.attentionPattern !== 'stable') {
      primaryIndicators.push('Difficulté à maintenir l\'attention sur les tâches');
    }
    if (gameAnalysis.impulsivityLevel !== 'faible') {
      primaryIndicators.push('Tendance à agir de manière impulsive');
    }
    if (gameAnalysis.hyperactivityLevel !== 'faible') {
      primaryIndicators.push('Niveau d\'activité motrice élevé');
    }
    if (cameraScore > 60) {
      primaryIndicators.push('Mouvements fréquents et agitation physique');
    }

    // Recommandations
    const recommendations: string[] = [];
    if (adhdProbability > 60) {
      recommendations.push('Consulter un pédopsychiatre ou un neuropsychologue pour une évaluation complète');
      recommendations.push('Maintenir une routine structurée et prévisible');
      recommendations.push('Utiliser des techniques de renforcement positif');
    } else if (adhdProbability > 40) {
      recommendations.push('Surveiller l\'évolution des symptômes sur plusieurs semaines');
      recommendations.push('Favoriser les activités physiques régulières');
      recommendations.push('Créer un environnement calme pour les tâches nécessitant de la concentration');
    } else {
      recommendations.push('Continuer à observer le comportement dans différents contextes');
      recommendations.push('Encourager les jeux qui développent l\'attention et la patience');
      recommendations.push('Maintenir une communication ouverte avec l\'enfant');
    }

    return {
      adhdProbability,
      confidenceLevel,
      attentionPattern: gameAnalysis.attentionPattern,
      impulsivityLevel: gameAnalysis.impulsivityLevel,
      hyperactivityLevel: gameAnalysis.hyperactivityLevel,
      primaryIndicators,
      recommendations,
    };
  }

  private calculateVariance(values: number[]): number {
    if (values.length === 0) return 0;
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
    return squaredDiffs.reduce((sum, v) => sum + v, 0) / values.length;
  }
}

export const aiAnalyzer = new AIAnalyzer();
