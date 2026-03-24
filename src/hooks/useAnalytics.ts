import { useMemo } from 'react';
import type { PracticeSession, AnalyticsData, SessionStats, ChordTransitionStats } from '../types';

export function useAnalytics(sessions: PracticeSession[]): AnalyticsData {
  return useMemo(() => {
    // Filter completed sessions only
    const completedSessions = sessions.filter(session => !session.isActive && session.endTime);

    // Calculate session stats
    const sessionStats: SessionStats = {
      totalSessions: completedSessions.length,
      totalPracticeTime: completedSessions.reduce((sum, session) => sum + session.duration, 0),
      averageSessionLength: completedSessions.length > 0
        ? completedSessions.reduce((sum, session) => sum + session.duration, 0) / completedSessions.length
        : 0,
      totalTransitions: completedSessions.reduce((sum, session) => sum + session.chordTransitions.length, 0),
      overallSuccessRate: (() => {
        const allTransitions = completedSessions.flatMap(session => session.chordTransitions);
        const successful = allTransitions.filter(t => t.success).length;
        return allTransitions.length > 0 ? (successful / allTransitions.length) * 100 : 0;
      })(),
      streakDays: (() => {
        if (completedSessions.length === 0) return 0;

        // Sort sessions by date
        const sortedSessions = [...completedSessions].sort((a, b) => b.startTime - a.startTime);
        const today = new Date();
        const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

        let streak = 0;
        let checkDate = today;

        // Check if we practiced today or yesterday (grace period)
        const lastSessionDate = new Date(sortedSessions[0].startTime);
        if (lastSessionDate.toDateString() !== today.toDateString() &&
            lastSessionDate.toDateString() !== yesterday.toDateString()) {
          return 0;
        }

        // Count consecutive days
        for (let i = 0; i < sortedSessions.length; i++) {
          const sessionDate = new Date(sortedSessions[i].startTime);
          if (sessionDate.toDateString() === checkDate.toDateString()) {
            streak++;
            checkDate = new Date(checkDate.getTime() - 24 * 60 * 60 * 1000);
          } else if (sessionDate.getTime() < checkDate.getTime() - 24 * 60 * 60 * 1000) {
            // Gap in practice days
            break;
          }
        }

        return streak;
      })(),
      lastPracticeDate: completedSessions.length > 0
        ? Math.max(...completedSessions.map(s => s.startTime))
        : 0,
    };

    // Calculate chord transition stats
    const transitionStats: ChordTransitionStats[] = (() => {
      const allTransitions = completedSessions.flatMap(session => session.chordTransitions);
      const transitionMap = new Map<string, { successes: number; attempts: number; recent: boolean[] }>();

      // Group transitions by type
      allTransitions.forEach(transition => {
        const key = `${transition.fromChord} to ${transition.toChord}`;
        if (!transitionMap.has(key)) {
          transitionMap.set(key, { successes: 0, attempts: 0, recent: [] });
        }
        const stats = transitionMap.get(key)!;
        stats.attempts++;
        if (transition.success) stats.successes++;

        // Track recent attempts for trend analysis (last 10 attempts)
        stats.recent.push(transition.success);
        if (stats.recent.length > 10) {
          stats.recent.shift();
        }
      });

      // Convert to array and calculate trends
      return Array.from(transitionMap.entries()).map(([transition, stats]) => {
        const successRate = (stats.successes / stats.attempts) * 100;

        // Calculate improvement trend (compare first half vs second half of recent attempts)
        let improvementTrend = 0;
        if (stats.recent.length >= 6) {
          const halfPoint = Math.floor(stats.recent.length / 2);
          const firstHalf = stats.recent.slice(0, halfPoint);
          const secondHalf = stats.recent.slice(halfPoint);

          const firstHalfRate = firstHalf.filter(Boolean).length / firstHalf.length;
          const secondHalfRate = secondHalf.filter(Boolean).length / secondHalf.length;

          improvementTrend = (secondHalfRate - firstHalfRate) * 100;
        }

        return {
          transition,
          attempts: stats.attempts,
          successes: stats.successes,
          successRate,
          improvementTrend,
        };
      }).sort((a, b) => b.attempts - a.attempts); // Sort by most practiced
    })();

    // Session trends (last 30 days)
    const sessionTrends = (() => {
      const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
      const recentSessions = completedSessions.filter(session => session.startTime >= thirtyDaysAgo);

      // Group by date
      const dateMap = new Map<string, PracticeSession[]>();
      recentSessions.forEach(session => {
        const date = new Date(session.startTime).toISOString().split('T')[0];
        if (!dateMap.has(date)) {
          dateMap.set(date, []);
        }
        dateMap.get(date)!.push(session);
      });

      return Array.from(dateMap.entries()).map(([date, sessions]) => {
        const totalDuration = sessions.reduce((sum, session) => sum + session.duration, 0);
        const allTransitions = sessions.flatMap(session => session.chordTransitions);
        const successfulTransitions = allTransitions.filter(t => t.success).length;
        const successRate = allTransitions.length > 0 ? (successfulTransitions / allTransitions.length) * 100 : 0;

        return {
          date,
          duration: totalDuration,
          successRate,
          transitionCount: allTransitions.length,
        };
      }).sort((a, b) => a.date.localeCompare(b.date));
    })();

    // Tempo trends
    const tempoTrends = (() => {
      const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
      const recentSessions = completedSessions.filter(session => session.startTime >= thirtyDaysAgo);

      // Group by date
      const dateMap = new Map<string, number[]>();
      recentSessions.forEach(session => {
        const date = new Date(session.startTime).toISOString().split('T')[0];
        const tempos = session.tempoChanges.map(t => t.bpm);
        if (tempos.length > 0) {
          if (!dateMap.has(date)) {
            dateMap.set(date, []);
          }
          dateMap.get(date)!.push(...tempos);
        }
      });

      return Array.from(dateMap.entries()).map(([date, tempos]) => {
        const avgTempo = tempos.reduce((sum, tempo) => sum + tempo, 0) / tempos.length;
        const variance = tempos.reduce((sum, tempo) => sum + Math.pow(tempo - avgTempo, 2), 0) / tempos.length;

        return {
          date,
          avgTempo: Math.round(avgTempo),
          tempoVariance: Math.round(Math.sqrt(variance)),
        };
      }).sort((a, b) => a.date.localeCompare(b.date));
    })();

    return {
      sessionStats,
      transitionStats,
      sessionTrends,
      tempoTrends,
    };
  }, [sessions]);
}