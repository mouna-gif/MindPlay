// src/lib/db.ts

import { auth } from './auth';

// Gardez vos interfaces ici pour que le frontend les connaisse
export interface Child {
  id: string;
  userId: string;
  name: string;
  age: number;
  avatar: string;
  createdAt: string;
}

export interface GameSession {
  id: string;
  childId: string;
  gameName: string;
  score: number;
  duration: number;
  errors: number;
  completionTime: number;
  metrics: {
    attentionScore: number;
    impulsivityScore: number;
    hyperactivityScore: number;
    focusTime: number;
    distractionCount: number;
  };
  timestamp: string;
}

export interface CameraAnalysis {
  id: string;
  sessionId: string;
  childId: string;
  movements: number;
  fidgeting: number;
  eyeTracking: number;
  posture: string;
  timestamp: string;
}

export interface AIReport {
  id: string;
  childId: string;
  adhdProbability: number;
  confidenceLevel: number;
  attentionPattern: string;
  impulsivityLevel: string;
  hyperactivityLevel: string;
  primaryIndicators: string[];
  recommendations: string[];
  timestamp: string;
}

const API_BASE_URL = `http://localhost:8000/make-server-74804191`;

class DatabaseService {
  private getAuthHeaders(): HeadersInit {
    const token = auth.getAccessToken();
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    };
  }

  // ==================== CHILDREN ====================
  async getChildren(userId: string): Promise<Child[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/children`, {
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        console.error('Erreur lors de la récupération des enfants');
        return [];
      }

      const { children } = await response.json();
      return children;
    } catch (error) {
      console.error('Erreur lors de la récupération des enfants:', error);
      return [];
    }
  }

  async createChild(child: Omit<Child, 'id' | 'createdAt'>): Promise<Child> {
    try {
      const response = await fetch(`${API_BASE_URL}/children`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(child),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de la création de l\'enfant');
      }

      const { child: newChild } = await response.json();
      return newChild;
    } catch (error) {
      console.error('Erreur lors de la création de l\'enfant:', error);
      throw error;
    }
  }

  // ==================== GAME SESSIONS ====================
  async getGameSessions(childId: string): Promise<GameSession[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/game-sessions/${childId}`, {
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        console.error('Erreur lors de la récupération des sessions');
        return [];
      }

      const { sessions } = await response.json();
      return sessions;
    } catch (error) {
      console.error('Erreur lors de la récupération des sessions:', error);
      return [];
    }
  }

  async createGameSession(session: Omit<GameSession, 'id' | 'timestamp'>): Promise<GameSession> {
    try {
      const response = await fetch(`${API_BASE_URL}/game-sessions`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(session),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de la création de la session');
      }

      const { session: newSession } = await response.json();
      return newSession;
    } catch (error) {
      console.error('Erreur lors de la création de la session:', error);
      throw error;
    }
  }

  // ==================== CAMERA ANALYSIS ====================
  async createCameraAnalysis(analysis: Omit<CameraAnalysis, 'id' | 'timestamp'>): Promise<CameraAnalysis> {
    try {
      const response = await fetch(`${API_BASE_URL}/camera-analysis`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(analysis),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de la création de l\'analyse');
      }

      const { analysis: newAnalysis } = await response.json();
      return newAnalysis;
    } catch (error) {
      console.error('Erreur lors de la création de l\'analyse:', error);
      throw error;
    }
  }

  async getCameraAnalyses(childId: string): Promise<CameraAnalysis[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/camera-analysis/${childId}`, {
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        console.error('Erreur lors de la récupération des analyses');
        return [];
      }

      const { analyses } = await response.json();
      return analyses;
    } catch (error) {
      console.error('Erreur lors de la récupération des analyses:', error);
      return [];
    }
  }

  // ==================== AI REPORTS ====================
  async createAIReport(report: Omit<AIReport, 'id' | 'timestamp'>): Promise<AIReport> {
    try {
      const response = await fetch(`${API_BASE_URL}/ai-reports`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(report),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de la création du rapport');
      }

      const { report: newReport } = await response.json();
      return newReport;
    } catch (error) {
      console.error('Erreur lors de la création du rapport:', error);
      throw error;
    }
  }

  async getAIReports(childId: string): Promise<AIReport[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/ai-reports/${childId}`, {
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        console.error('Erreur lors de la récupération des rapports');
        return [];
      }

      const { reports } = await response.json();
      return reports;
    } catch (error) {
      console.error('Erreur lors de la récupération des rapports:', error);
      return [];
    }
  }

  async getLatestAIReport(childId: string): Promise<AIReport | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/ai-reports/${childId}/latest`, {
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        console.error('Erreur lors de la récupération du dernier rapport');
        return null;
      }

      const { report } = await response.json();
      return report;
    } catch (error) {
      console.error('Erreur lors de la récupération du dernier rapport:', error);
      return null;
    }
  }
}

export const db = new DatabaseService();