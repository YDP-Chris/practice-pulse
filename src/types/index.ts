export interface ChordTransition {
  id: string;
  fromChord: string;
  toChord: string;
  success: boolean;
  timestamp: number;
  sessionId: string;
}

export interface TempoChange {
  id: string;
  bpm: number;
  timestamp: number;
  sessionId: string;
  method: 'manual' | 'tap';
}

export interface PracticeSession {
  id: string;
  startTime: number;
  endTime?: number;
  duration: number; // in seconds
  isActive: boolean;
  isPaused: boolean;
  pausedAt?: number;
  totalPausedTime: number; // in seconds
  chordTransitions: ChordTransition[];
  tempoChanges: TempoChange[];
  notes?: string;
}

export interface SessionStats {
  totalSessions: number;
  totalPracticeTime: number; // in seconds
  averageSessionLength: number; // in seconds
  totalTransitions: number;
  overallSuccessRate: number;
  streakDays: number;
  lastPracticeDate: number;
}

export interface ChordTransitionStats {
  transition: string; // "G to C"
  attempts: number;
  successes: number;
  successRate: number;
  improvementTrend: number; // positive = improving, negative = declining
}

export interface AnalyticsData {
  sessionStats: SessionStats;
  transitionStats: ChordTransitionStats[];
  sessionTrends: Array<{
    date: string;
    duration: number;
    successRate: number;
    transitionCount: number;
  }>;
  tempoTrends: Array<{
    date: string;
    avgTempo: number;
    tempoVariance: number;
  }>;
}