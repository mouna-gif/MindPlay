// src/supabase/functions/server/db_server.tsx
import { MongoClient, Db, Collection, ObjectId } from "npm:mongodb";

export interface User {
  _id?: ObjectId;
  id: string;
  email: string;
  password?: string;
  name: string;
  createdAt: string;
}

export interface Child {
  _id?: ObjectId;
  id: string;
  userId: string;
  name: string;
  age: number;
  avatar: string;
  createdAt: string;
}

export interface GameSession {
  _id?: ObjectId;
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
  _id?: ObjectId;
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
  _id?: ObjectId;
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

// Configuration de la connexion MongoDB
const MONGO_URL = 'mongodb://localhost:27017';
const DB_NAME = 'adhd_detection_platform';

class DatabaseService {
  private client: MongoClient | null = null;
  private db: Db | null = null;

  // Connexion à MongoDB
  private async connect(): Promise<Db> {
    if (this.client && this.db) {
      return this.db;
    }
    console.log("Tentative de connexion à MongoDB...");
    this.client = new MongoClient(MONGO_URL);
    try {
      await this.client.connect();
      this.db = this.client.db(DB_NAME);
      console.log("✅ Connexion à MongoDB réussie.");
      return this.db;
    } catch (error) {
      console.error("❌ Échec de la connexion à MongoDB :", error);
      // On relance l'erreur pour que les méthodes appelantes puissent la gérer
      throw error;
    }
  }

  // Méthodes utilitaires
  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substring(7)}`;
  }

  // ==================== USERS ====================
  async getUsers(): Promise<User[]> {
    try {
      const db_conn = await this.connect();
      const collection = db_conn.collection('users');
      const users = await collection.find({}).toArray();
      return users.map(user => ({
        ...user,
        id: user.id || user._id.toString()
      }));
    } catch (error) {
      console.error('Erreur lors de la récupération des utilisateurs:', error);
      return [];
    }
  }

  async getUserByEmail(email: string): Promise<User | null> {
    try {
      const db_conn = await this.connect();
      const collection = db_conn.collection('users');
      const user = await collection.findOne({ email });
      
      if (!user) return null;
      
      return {
        ...user,
        id: user.id || user._id.toString()
      };
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'utilisateur:', error);
      return null;
    }
  }

  async createUser(user: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    try {
      const db_conn = await this.connect();
      const collection = db_conn.collection('users');
      const newUser: User = {
        ...user,
        id: this.generateId(),
        createdAt: new Date().toISOString(),
      };
      
      await collection.insertOne(newUser);
      return newUser;
    } catch (error) {
      console.error('Erreur lors de la création de l\'utilisateur:', error);
      throw error;
    }
  }

  // ==================== TOKENS (AJOUT CRUCIAL) ====================
  async setToken(token: string, userId: string): Promise<void> {
    try {
      const db_conn = await this.connect();
      const collection = db_conn.collection('tokens');
      await collection.insertOne({ token, userId, createdAt: new Date() });
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du token:', error);
      throw error;
    }
  }

  async getToken(token: string): Promise<{ userId: string } | null> {
    try {
      const db_conn = await this.connect();
      const collection = db_conn.collection('tokens');
      const tokenData = await collection.findOne({ token });
      
      if (!tokenData) return null;
      
      return { userId: tokenData.userId };
    } catch (error) {
      console.error('Erreur lors de la récupération du token:', error);
      return null;
    }
  }

  async deleteToken(token: string): Promise<void> {
    try {
      const db_conn = await this.connect();
      const collection = db_conn.collection('tokens');
      await collection.deleteOne({ token });
    } catch (error) {
      console.error('Erreur lors de la suppression du token:', error);
    }
  }

  // ==================== CHILDREN ====================
  async getChildren(userId: string): Promise<Child[]> {
    try {
      const db_conn = await this.connect();
      const collection = db_conn.collection('children');
      const children = await collection.find({ userId }).toArray();
      return children.map(child => ({
        ...child,
        id: child.id || child._id.toString()
      }));
    } catch (error) {
      console.error('Erreur lors de la récupération des enfants:', error);
      return [];
    }
  }

  async createChild(child: Omit<Child, 'id' | 'createdAt'>): Promise<Child> {
    try {
      const db_conn = await this.connect();
      const collection = db_conn.collection('children');
      const newChild: Child = {
        ...child,
        id: this.generateId(),
        createdAt: new Date().toISOString(),
      };
      
      await collection.insertOne(newChild);
      return newChild;
    } catch (error) {
      console.error('Erreur lors de la création de l\'enfant:', error);
      throw error;
    }
  }

  // ==================== GAME SESSIONS ====================
  async getGameSessions(childId: string): Promise<GameSession[]> {
    try {
      const db_conn = await this.connect();
      const collection = db_conn.collection('gameSessions');
      const sessions = await collection.find({ childId }).toArray();
      return sessions.map(session => ({
        ...session,
        id: session.id || session._id.toString()
      }));
    } catch (error) {
      console.error('Erreur lors de la récupération des sessions:', error);
      return [];
    }
  }

  async createGameSession(session: Omit<GameSession, 'id' | 'timestamp'>): Promise<GameSession> {
    try {
      const db_conn = await this.connect();
      const collection = db_conn.collection('gameSessions');
      const newSession: GameSession = {
        ...session,
        id: this.generateId(),
        timestamp: new Date().toISOString(),
      };
      
      await collection.insertOne(newSession);
      return newSession;
    } catch (error) {
      console.error('Erreur lors de la création de la session:', error);
      throw error;
    }
  }

  // ==================== CAMERA ANALYSIS ====================
  async createCameraAnalysis(analysis: Omit<CameraAnalysis, 'id' | 'timestamp'>): Promise<CameraAnalysis> {
    try {
      const db_conn = await this.connect();
      const collection = db_conn.collection('cameraAnalyses');
      const newAnalysis: CameraAnalysis = {
        ...analysis,
        id: this.generateId(),
        timestamp: new Date().toISOString(),
      };
      
      await collection.insertOne(newAnalysis);
      return newAnalysis;
    } catch (error) {
      console.error('Erreur lors de la création de l\'analyse:', error);
      throw error;
    }
  }

  async getCameraAnalyses(childId: string): Promise<CameraAnalysis[]> {
    try {
      const db_conn = await this.connect();
      const collection = db_conn.collection('cameraAnalyses');
      const analyses = await collection.find({ childId }).toArray();
      return analyses.map(analysis => ({
        ...analysis,
        id: analysis.id || analysis._id.toString()
      }));
    } catch (error) {
      console.error('Erreur lors de la récupération des analyses:', error);
      return [];
    }
  }

  // ==================== AI REPORTS ====================
  async createAIReport(report: Omit<AIReport, 'id' | 'timestamp'>): Promise<AIReport> {
    try {
      const db_conn = await this.connect();
      const collection = db_conn.collection('aiReports');
      const newReport: AIReport = {
        ...report,
        id: this.generateId(),
        timestamp: new Date().toISOString(),
      };
      
      await collection.insertOne(newReport);
      return newReport;
    } catch (error) {
      console.error('Erreur lors de la création du rapport:', error);
      throw error;
    }
  }

  async getAIReports(childId: string): Promise<AIReport[]> {
    try {
      const db_conn = await this.connect();
      const collection = db_conn.collection('aiReports');
      const reports = await collection.find({ childId }).toArray();
      return reports.map(report => ({
        ...report,
        id: report.id || report._id.toString()
      }));
    } catch (error) {
      console.error('Erreur lors de la récupération des rapports:', error);
      return [];
    }
  }

  async getLatestAIReport(childId: string): Promise<AIReport | null> {
    try {
      const db_conn = await this.connect();
      const collection = db_conn.collection('aiReports');
      const report = await collection
        .find({ childId })
        .sort({ timestamp: -1 })
        .limit(1)
        .toArray();
      
      if (report.length === 0) return null;
      
      return {
        ...report[0],
        id: report[0].id || report[0]._id.toString()
      };
    } catch (error) {
      console.error('Erreur lors de la récupération du dernier rapport:', error);
      return null;
    }
  }
}

export const db = new DatabaseService();