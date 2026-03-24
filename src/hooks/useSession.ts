import { useState, useEffect, useCallback, useRef } from 'react';
import type { PracticeSession, ChordTransition, TempoChange } from '../types';
import { storage } from '../utils/storage';

export function useSession() {
  const [currentSession, setCurrentSession] = useState<PracticeSession | null>(null);
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [elapsed, setElapsed] = useState(0); // seconds
  const intervalRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);

  // Load data on mount
  useEffect(() => {
    setSessions(storage.getSessions());
    const savedSession = storage.getCurrentSession();
    if (savedSession && savedSession.isActive) {
      setCurrentSession(savedSession);
      startTimeRef.current = savedSession.startTime;
      pausedTimeRef.current = savedSession.totalPausedTime;

      if (!savedSession.isPaused) {
        startTimer();
      }
    }
  }, []);

  // Timer effect
  const startTimer = useCallback(() => {
    if (intervalRef.current) return;

    intervalRef.current = window.setInterval(() => {
      if (startTimeRef.current) {
        const now = Date.now();
        const totalElapsed = Math.floor((now - startTimeRef.current) / 1000);
        const actualElapsed = totalElapsed - pausedTimeRef.current;
        setElapsed(Math.max(0, actualElapsed));
      }
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Session management
  const startSession = useCallback(() => {
    const now = Date.now();
    const session: PracticeSession = {
      id: `session-${now}`,
      startTime: now,
      duration: 0,
      isActive: true,
      isPaused: false,
      totalPausedTime: 0,
      chordTransitions: [],
      tempoChanges: [],
    };

    setCurrentSession(session);
    storage.saveCurrentSession(session);
    startTimeRef.current = now;
    pausedTimeRef.current = 0;
    setElapsed(0);
    startTimer();
  }, [startTimer]);

  const pauseSession = useCallback(() => {
    if (!currentSession || !currentSession.isActive || currentSession.isPaused) return;

    const updatedSession = {
      ...currentSession,
      isPaused: true,
      pausedAt: Date.now(),
    };

    setCurrentSession(updatedSession);
    storage.saveCurrentSession(updatedSession);
    stopTimer();
  }, [currentSession, stopTimer]);

  const resumeSession = useCallback(() => {
    if (!currentSession || !currentSession.isActive || !currentSession.isPaused) return;

    const now = Date.now();
    const additionalPausedTime = currentSession.pausedAt
      ? Math.floor((now - currentSession.pausedAt) / 1000)
      : 0;

    const updatedSession = {
      ...currentSession,
      isPaused: false,
      pausedAt: undefined,
      totalPausedTime: currentSession.totalPausedTime + additionalPausedTime,
    };

    pausedTimeRef.current = updatedSession.totalPausedTime;
    setCurrentSession(updatedSession);
    storage.saveCurrentSession(updatedSession);
    startTimer();
  }, [currentSession, startTimer]);

  const endSession = useCallback((notes?: string) => {
    if (!currentSession) return;

    stopTimer();

    const now = Date.now();
    const finalDuration = elapsed;

    const completedSession: PracticeSession = {
      ...currentSession,
      endTime: now,
      duration: finalDuration,
      isActive: false,
      isPaused: false,
      notes,
    };

    // Add to sessions list
    const updatedSessions = [...sessions, completedSession];
    setSessions(updatedSessions);
    storage.saveSessions(updatedSessions);

    // Clear current session
    setCurrentSession(null);
    storage.saveCurrentSession(null);
    setElapsed(0);
    startTimeRef.current = 0;
    pausedTimeRef.current = 0;
  }, [currentSession, elapsed, sessions, stopTimer]);

  // Add chord transition
  const addChordTransition = useCallback((fromChord: string, toChord: string, success: boolean) => {
    if (!currentSession) return;

    const transition: ChordTransition = {
      id: `transition-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      fromChord,
      toChord,
      success,
      timestamp: Date.now(),
      sessionId: currentSession.id,
    };

    const updatedSession = {
      ...currentSession,
      chordTransitions: [...currentSession.chordTransitions, transition],
    };

    setCurrentSession(updatedSession);
    storage.saveCurrentSession(updatedSession);
  }, [currentSession]);

  // Add tempo change
  const addTempoChange = useCallback((bpm: number, method: 'manual' | 'tap' = 'manual') => {
    if (!currentSession) return;

    const tempoChange: TempoChange = {
      id: `tempo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      bpm,
      timestamp: Date.now(),
      sessionId: currentSession.id,
      method,
    };

    const updatedSession = {
      ...currentSession,
      tempoChanges: [...currentSession.tempoChanges, tempoChange],
    };

    setCurrentSession(updatedSession);
    storage.saveCurrentSession(updatedSession);
  }, [currentSession]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopTimer();
    };
  }, [stopTimer]);

  // Format elapsed time
  const formatTime = useCallback((seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }, []);

  return {
    currentSession,
    sessions,
    elapsed,
    formatTime,
    startSession,
    pauseSession,
    resumeSession,
    endSession,
    addChordTransition,
    addTempoChange,
    isActive: currentSession?.isActive ?? false,
    isPaused: currentSession?.isPaused ?? false,
  };
}