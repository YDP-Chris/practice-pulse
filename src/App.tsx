import React, { useState, useEffect } from 'react';
import { Guitar, Download, Upload, Settings } from 'lucide-react';
import { SessionTimer } from './components/SessionTimer';
import { ChordLogger } from './components/ChordLogger';
import { TempoTracker } from './components/TempoTracker';
import { QuickStats } from './components/QuickStats';
import { Analytics } from './components/Analytics';
import { useSession } from './hooks/useSession';
import { useAnalytics } from './hooks/useAnalytics';
import { storage } from './utils/storage';

function App() {
  const [view, setView] = useState<'practice' | 'analytics'>('practice');
  const [showSettings, setShowSettings] = useState(false);
  const [sessionNotes, setSessionNotes] = useState('');

  const {
    currentSession,
    sessions,
    elapsed,
    formatTime,
    startSession,
    pauseSession,
    resumeSession,
    endSession: endSessionBase,
    addChordTransition,
    addTempoChange,
    isActive,
    isPaused,
  } = useSession();

  const analyticsData = useAnalytics(sessions);

  // Enhanced end session with notes
  const endSession = () => {
    endSessionBase(sessionNotes.trim() || undefined);
    setSessionNotes('');
  };

  // Get current tempo from session
  const currentTempo = currentSession?.tempoChanges.length
    ? currentSession.tempoChanges[currentSession.tempoChanges.length - 1].bpm
    : undefined;

  // Get recent transitions for display
  const recentTransitions = currentSession?.chordTransitions.slice(-10).map(t => ({
    fromChord: t.fromChord,
    toChord: t.toChord,
    success: t.success,
    timestamp: t.timestamp,
  })) || [];

  // Export data functionality
  const exportData = () => {
    const data = storage.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `practice-pulse-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import data functionality
  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result as string;
        if (storage.importData(data)) {
          alert('Data imported successfully!');
          window.location.reload(); // Reload to show imported data
        } else {
          alert('Failed to import data. Please check the file format.');
        }
      } catch (error) {
        alert('Error reading file. Please try again.');
      }
    };
    reader.readAsText(file);

    // Reset file input
    event.target.value = '';
  };

  // Storage cleanup on app load
  useEffect(() => {
    storage.cleanup();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Guitar className="w-8 h-8 text-practice-amber" />
              <div>
                <h1 className="text-2xl font-bold text-slate-800">Practice Pulse</h1>
                <p className="text-sm text-slate-600">Track your practice, analyze your progress</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setView(view === 'practice' ? 'analytics' : 'practice')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  view === 'analytics'
                    ? 'bg-practice-amber text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {view === 'practice' ? 'Analytics' : 'Practice'}
              </button>
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Settings panel */}
      {showSettings && (
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={exportData}
                className="flex items-center gap-2 px-3 py-2 text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
              >
                <Download className="w-4 h-4" />
                Export Data
              </button>
              <label className="flex items-center gap-2 px-3 py-2 text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer">
                <Upload className="w-4 h-4" />
                Import Data
                <input
                  type="file"
                  accept=".json"
                  onChange={importData}
                  className="hidden"
                />
              </label>
              <div className="text-xs text-slate-500">
                Storage: {Math.round(storage.getStorageInfo().percentage)}% used
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 py-8">
        {view === 'practice' ? (
          <div className="space-y-8">
            {/* Quick stats */}
            {sessions.length > 0 && <QuickStats stats={analyticsData.sessionStats} />}

            {/* Session timer */}
            <SessionTimer
              elapsed={elapsed}
              formatTime={formatTime}
              isActive={isActive}
              isPaused={isPaused}
              onStart={startSession}
              onPause={pauseSession}
              onResume={resumeSession}
              onEnd={endSession}
            />

            {/* Session notes (only when active) */}
            {isActive && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-lg font-semibold text-slate-800 mb-4">Session Notes</h2>
                <textarea
                  value={sessionNotes}
                  onChange={(e) => setSessionNotes(e.target.value)}
                  placeholder="What did you work on today? Any challenges or breakthroughs?"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-practice-amber resize-none"
                  rows={3}
                  maxLength={500}
                />
                <div className="text-xs text-slate-500 mt-2">
                  {sessionNotes.length}/500 characters
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-8">
              {/* Chord logger */}
              <ChordLogger
                onAddTransition={addChordTransition}
                isSessionActive={isActive}
                recentTransitions={recentTransitions}
              />

              {/* Tempo tracker */}
              <TempoTracker
                onAddTempo={addTempoChange}
                isSessionActive={isActive}
                currentTempo={currentTempo}
              />
            </div>

            {/* Recent activity summary */}
            {sessions.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-lg font-semibold text-slate-800 mb-4">Recent Activity</h2>
                <div className="space-y-3">
                  {sessions
                    .filter(session => !session.isActive)
                    .slice(-3)
                    .reverse()
                    .map(session => (
                      <div key={session.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <div>
                          <div className="font-medium text-slate-800">
                            {formatTime(session.duration)} practice
                          </div>
                          <div className="text-sm text-slate-600">
                            {new Date(session.startTime).toLocaleDateString()} • {' '}
                            {session.chordTransitions.length} transitions • {' '}
                            {session.tempoChanges.length} tempo changes
                          </div>
                        </div>
                        <div className="text-sm font-medium text-slate-600">
                          {session.chordTransitions.length > 0 && (
                            <span className={
                              (session.chordTransitions.filter(t => t.success).length / session.chordTransitions.length) >= 0.7
                                ? 'text-forest-green' : 'text-yellow-600'
                            }>
                              {Math.round((session.chordTransitions.filter(t => t.success).length / session.chordTransitions.length) * 100)}%
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <Analytics data={analyticsData} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center text-sm text-slate-500">
          <p>Practice Pulse - Built with data-driven insights for guitar improvement</p>
          <p className="mt-2">All data stored locally in your browser</p>
        </div>
      </footer>
    </div>
  );
}

export default App;