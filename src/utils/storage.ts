import type { PracticeSession } from '../types';

const STORAGE_KEYS = {
  SESSIONS: 'practice-pulse-sessions',
  CURRENT_SESSION: 'practice-pulse-current-session',
} as const;

// Maximum localStorage usage (5MB limit, leaving buffer)
const MAX_STORAGE_SIZE = 4 * 1024 * 1024; // 4MB

export const storage = {
  // Session management
  getSessions(): PracticeSession[] {
    try {
      const sessions = localStorage.getItem(STORAGE_KEYS.SESSIONS);
      return sessions ? JSON.parse(sessions) : [];
    } catch (error) {
      console.error('Error loading sessions:', error);
      return [];
    }
  },

  saveSessions(sessions: PracticeSession[]): void {
    try {
      const data = JSON.stringify(sessions);

      // Check storage size
      if (data.length > MAX_STORAGE_SIZE) {
        // Remove oldest sessions if over limit
        const sortedSessions = [...sessions].sort((a, b) => b.startTime - a.startTime);
        const trimmedSessions = sortedSessions.slice(0, Math.floor(sortedSessions.length * 0.8));
        localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(trimmedSessions));
        console.warn('Trimmed old sessions to manage storage quota');
      } else {
        localStorage.setItem(STORAGE_KEYS.SESSIONS, data);
      }
    } catch (error) {
      console.error('Error saving sessions:', error);
      // If quota exceeded, try to save with fewer sessions
      if (error instanceof DOMException && error.code === 22) {
        try {
          const recentSessions = sessions.slice(-20); // Keep only last 20 sessions
          localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(recentSessions));
          console.warn('Reduced sessions due to storage quota');
        } catch (retryError) {
          console.error('Failed to save even reduced sessions:', retryError);
        }
      }
    }
  },

  getCurrentSession(): PracticeSession | null {
    try {
      const session = localStorage.getItem(STORAGE_KEYS.CURRENT_SESSION);
      return session ? JSON.parse(session) : null;
    } catch (error) {
      console.error('Error loading current session:', error);
      return null;
    }
  },

  saveCurrentSession(session: PracticeSession | null): void {
    try {
      if (session) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_SESSION, JSON.stringify(session));
      } else {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_SESSION);
      }
    } catch (error) {
      console.error('Error saving current session:', error);
    }
  },

  // Export functionality
  exportData(): string {
    const sessions = this.getSessions();
    const data = {
      sessions,
      exportDate: new Date().toISOString(),
      version: '1.0.0',
    };
    return JSON.stringify(data, null, 2);
  },

  importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      if (data.sessions && Array.isArray(data.sessions)) {
        this.saveSessions(data.sessions);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  },

  // Storage info
  getStorageInfo(): { used: number; available: number; percentage: number } {
    let used = 0;
    try {
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          used += localStorage[key].length + key.length;
        }
      }
    } catch (error) {
      console.error('Error calculating storage usage:', error);
    }

    const available = MAX_STORAGE_SIZE - used;
    const percentage = (used / MAX_STORAGE_SIZE) * 100;

    return { used, available, percentage };
  },

  // Cleanup old data
  cleanup(): void {
    const sessions = this.getSessions();
    const cutoffDate = Date.now() - (90 * 24 * 60 * 60 * 1000); // 90 days ago
    const recentSessions = sessions.filter(session => session.startTime > cutoffDate);

    if (recentSessions.length < sessions.length) {
      this.saveSessions(recentSessions);
      console.log(`Cleaned up ${sessions.length - recentSessions.length} old sessions`);
    }
  }
};