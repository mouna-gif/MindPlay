// Service d'authentification CLIENT - communique avec l'API du serveur

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt?: string;
}

export interface AuthSession {
  user: User;
  token: string;
}

// URL de votre serveur backend local
const API_BASE_URL = `http://localhost:8000/make-server-74804191`;

class AuthService {
  private SESSION_KEY = 'auth_session';

  async login(email: string, password: string): Promise<AuthSession | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        console.error('Erreur de connexion:', error.error);
        return null;
      }

      const session: AuthSession = await response.json();
      this.saveSession(session);
      return session;
    } catch (error) {
      console.error('Erreur lors de la connexion:', error);
      return null;
    }
  }

  async register(email: string, password: string, name: string): Promise<AuthSession> {
    try {
      const response = await fetch(`${API_BASE_URL}/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, name }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de la création du compte');
      }

      const session: AuthSession = await response.json();
      this.saveSession(session);
      return session;
    } catch (error) {
      console.error('Erreur lors de l\'inscription:', error);
      throw error;
    }
  }

  async logout(): Promise<void> {
    // Dans une vraie application, on appellerait un endpoint /logout pour invalider le token
    localStorage.removeItem(this.SESSION_KEY);
  }

  getSession(): AuthSession | null {
    const data = localStorage.getItem(this.SESSION_KEY);
    if (!data) return null;
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error("Failed to parse session from localStorage", e);
      return null;
    }
  }

  private saveSession(session: AuthSession): void {
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
  }

  isAuthenticated(): boolean {
    return this.getSession() !== null;
  }

  getAccessToken(): string | null {
    const session = this.getSession();
    return session?.token || null;
  }
}

export const auth = new AuthService();