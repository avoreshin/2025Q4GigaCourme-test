import { SessionData } from '../types';
import { logger } from '../utils/logger';

/**
 * In-memory session storage (use Redis in production)
 */
export class SessionStorage {
  private sessions: Map<number, SessionData> = new Map();
  private readonly sessionTimeout: number = 3600000; // 1 hour

  /**
   * Gets or creates a session for a user
   */
  getOrCreateSession(userId: number, username?: string, firstName?: string): SessionData {
    let session = this.sessions.get(userId);

    if (!session) {
      session = {
        userId,
        username,
        firstName,
        conversationHistory: [],
        createdAt: new Date(),
        lastActivityAt: new Date(),
        warningCount: 0,
      };
      this.sessions.set(userId, session);
      logger.info(`Created new session for user ${userId}`);
    }

    return session;
  }

  /**
   * Updates a session
   */
  updateSession(userId: number, session: SessionData): void {
    this.sessions.set(userId, session);
  }

  /**
   * Deletes a session
   */
  deleteSession(userId: number): boolean {
    const deleted = this.sessions.delete(userId);
    if (deleted) {
      logger.info(`Deleted session for user ${userId}`);
    }
    return deleted;
  }

  /**
   * Cleans up expired sessions
   */
  cleanupExpiredSessions(): number {
    const now = Date.now();
    let cleanedCount = 0;

    this.sessions.forEach((session, userId) => {
      const lastActivity = session.lastActivityAt.getTime();
      if (now - lastActivity > this.sessionTimeout) {
        this.sessions.delete(userId);
        cleanedCount++;
      }
    });

    if (cleanedCount > 0) {
      logger.info(`Cleaned up ${cleanedCount} expired sessions`);
    }

    return cleanedCount;
  }

  /**
   * Gets storage statistics
   */
  getStats() {
    const activeSessions = Array.from(this.sessions.values()).filter(
      s => Date.now() - s.lastActivityAt.getTime() < 300000 // Active in last 5 minutes
    ).length;

    return {
      totalSessions: this.sessions.size,
      activeSessions,
    };
  }

  /**
   * Gets all sessions (for debugging)
   */
  getAllSessions(): Map<number, SessionData> {
    return this.sessions;
  }
}

