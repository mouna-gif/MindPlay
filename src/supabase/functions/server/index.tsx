// index.tsx
import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
// LA LIGNE CI-DESSOUS EST LA SEULE CHANGÉE
import * as bcrypt from "npm:bcrypt-ts@5.0.0";// Importez le service de base de données MongoDB
import { db } from "./db_server.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
"/*",
cors({
origin: "*",
allowHeaders: ["Content-Type", "Authorization"],
allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
exposeHeaders: ["Content-Length"],
maxAge: 600,
}),
);

// Middleware d'authentification pour vérifier le token et récupérer l'userId
const authenticateAndGetUserId = async (c: any, next: any) => {
const accessToken = c.req.header('Authorization')?.split(' ')[1];
if (!accessToken) {
return c.json({ error: 'Non autorisé (token manquant)' }, 401);
}

const tokenData = await db.getToken(accessToken);
if (!tokenData) {
return c.json({ error: 'Non autorisé (token invalide)' }, 401);
}

// Stocker l'userId dans le contexte pour l'utiliser dans les handlers
c.set('userId', tokenData.userId);
await next();
};

// Health check endpoint
app.get("/make-server-74804191/health", (c) => {
return c.json({ status: "ok" });
});

// ==================== AUTHENTIFICATION ====================

// Créer un nouveau compte utilisateur
app.post("/make-server-74804191/signup", async (c) => {
try {
const { email, password, name } = await c.req.json();

if (!email || !password || !name) {
return c.json({ error: 'Email, mot de passe et nom sont requis' }, 400);
}

// Vérifier si l'utilisateur existe déjà dans MongoDB
const existingUser = await db.getUserByEmail(email);
if (existingUser) {
return c.json({ error: 'Un utilisateur avec cet email existe déjà' }, 400);
}

// Hasher le mot de passe pour la sécurité
const hashedPassword = await bcrypt.hash(password, 10);

// Créer l'utilisateur dans MongoDB
const newUser = await db.createUser({
email,
password: hashedPassword,
name,
});

console.log(`Utilisateur créé avec succès: ${email}`);
return c.json({
user: {
id: newUser.id,
email,
name
}
}, 201);
} catch (error) {
console.log(`Erreur lors de l'inscription: ${error}`);
return c.json({ error: 'Erreur lors de la création du compte' }, 500);
}
});

// Connexion utilisateur
app.post("/make-server-74804191/login", async (c) => {
try {
const { email, password } = await c.req.json();

if (!email || !password) {
return c.json({ error: 'Email et mot de passe sont requis' }, 400);
}

// Récupérer l'utilisateur depuis MongoDB
const user = await db.getUserByEmail(email);
if (!user || !user.password) {
return c.json({ error: 'Email ou mot de passe incorrect' }, 401);
}

// Comparer le mot de passe fourni avec le hash en base
const isPasswordValid = await bcrypt.compare(password, user.password);
if (!isPasswordValid) {
return c.json({ error: 'Email ou mot de passe incorrect' }, 401);
}

// Générer un token simple (en production, utilisez JWT)
const token = `${user.id}_${Date.now()}_${Math.random().toString(36).substring(7)}`;

// Sauvegarder le token dans MongoDB
await db.setToken(token, user.id);

console.log(`Utilisateur connecté avec succès: ${email}`);
return c.json({
user: {
id: user.id,
email,
name: user.name
},
token
}, 200);
} catch (error) {
console.log(`Erreur lors de la connexion: ${error}`);
return c.json({ error: 'Erreur lors de la connexion' }, 500);
}
});

// Déconnexion
app.post("/make-server-74804191/logout", async (c) => {
try {
const accessToken = c.req.header('Authorization')?.split(' ')[1];
if (accessToken) {
await db.deleteToken(accessToken);
}
return c.json({ message: 'Déconnexion réussie' }, 200);
} catch (error) {
console.log(`Erreur lors de la déconnexion: ${error}`);
return c.json({ error: 'Erreur serveur' }, 500);
}
});

// ==================== GESTION DES ENFANTS ====================

// Créer un nouvel enfant (protégé)
app.post("/make-server-74804191/children", authenticateAndGetUserId, async (c) => {
try {
const userId = c.get('userId');
const { name, age, avatar } = await c.req.json();
if (!name || !age) {
return c.json({ error: 'Nom et âge sont requis' }, 400);
}

const newChild = await db.createChild({
userId,
name,
age,
avatar: avatar || '👶',
});

console.log(`Enfant créé avec succès pour l'utilisateur ${userId}: ${name}`);
return c.json({ child: newChild }, 201);
} catch (error) {
console.log(`Erreur lors de la création d'un enfant: ${error}`);
return c.json({ error: 'Erreur lors de la création de l\'enfant' }, 500);
}
});

// Récupérer tous les enfants d'un utilisateur (protégé)
app.get("/make-server-74804191/children", authenticateAndGetUserId, async (c) => {
try {
const userId = c.get('userId');
const children = await db.getChildren(userId);
return c.json({ children }, 200);
} catch (error) {
console.log(`Erreur lors de la récupération des enfants: ${error}`);
return c.json({ error: 'Erreur serveur' }, 500);
}
});

// ==================== SESSIONS DE JEU ====================

// Créer une nouvelle session de jeu (protégé)
app.post("/make-server-74804191/game-sessions", authenticateAndGetUserId, async (c) => {
try {
const sessionData = await c.req.json();
const newSession = await db.createGameSession(sessionData);
console.log(`Session de jeu créée: ${sessionData.gameName} pour l'enfant ${sessionData.childId}`);
return c.json({ session: newSession }, 201);
} catch (error) {
console.log(`Erreur lors de la création d'une session de jeu: ${error}`);
return c.json({ error: 'Erreur lors de la création de la session' }, 500);
}
});

// Récupérer les sessions d'un enfant (protégé)
app.get("/make-server-74804191/game-sessions/:childId", authenticateAndGetUserId, async (c) => {
try {
const childId = c.req.param('childId');
const sessions = await db.getGameSessions(childId);
return c.json({ sessions }, 200);
} catch (error) {
console.log(`Erreur lors de la récupération des sessions: ${error}`);
return c.json({ error: 'Erreur serveur' }, 500);
}
});

// ==================== ANALYSES CAMÉRA ====================

// Créer une nouvelle analyse caméra (protégé)
app.post("/make-server-74804191/camera-analysis", authenticateAndGetUserId, async (c) => {
try {
const analysisData = await c.req.json();
const newAnalysis = await db.createCameraAnalysis(analysisData);
console.log(`Analyse caméra créée pour l'enfant ${analysisData.childId}`);
return c.json({ analysis: newAnalysis }, 201);
} catch (error) {
console.log(`Erreur lors de la création d'une analyse caméra: ${error}`);
return c.json({ error: 'Erreur lors de la création de l\'analyse' }, 500);
}
});

// Récupérer les analyses caméra d'un enfant (protégé)
app.get("/make-server-74804191/camera-analysis/:childId", authenticateAndGetUserId, async (c) => {
try {
const childId = c.req.param('childId');
const analyses = await db.getCameraAnalyses(childId);
return c.json({ analyses }, 200);
} catch (error) {
console.log(`Erreur lors de la récupération des analyses: ${error}`);
return c.json({ error: 'Erreur serveur' }, 500);
}
});

// ==================== RAPPORTS AI ====================

// Créer un nouveau rapport AI (protégé)
app.post("/make-server-74804191/ai-reports", authenticateAndGetUserId, async (c) => {
try {
const reportData = await c.req.json();
const newReport = await db.createAIReport(reportData);
console.log(`Rapport AI créé pour l'enfant ${reportData.childId}`);
return c.json({ report: newReport }, 201);
} catch (error) {
console.log(`Erreur lors de la création d'un rapport AI: ${error}`);
return c.json({ error: 'Erreur lors de la création du rapport' }, 500);
}
});

// Récupérer les rapports AI d'un enfant (protégé)
app.get("/make-server-74804191/ai-reports/:childId", authenticateAndGetUserId, async (c) => {
try {
const childId = c.req.param('childId');
const reports = await db.getAIReports(childId);
return c.json({ reports }, 200);
} catch (error) {
console.log(`Erreur lors de la récupération des rapports: ${error}`);
return c.json({ error: 'Erreur serveur' }, 500);
}
});

// Récupérer le dernier rapport AI d'un enfant (protégé)
app.get("/make-server-74804191/ai-reports/:childId/latest", authenticateAndGetUserId, async (c) => {
try {
const childId = c.req.param('childId');
const report = await db.getLatestAIReport(childId);
return c.json({ report }, 200);
} catch (error) {
console.log(`Erreur lors de la récupération du dernier rapport: ${error}`);
return c.json({ error: 'Erreur serveur' }, 500);
}
});

Deno.serve(app.fetch);