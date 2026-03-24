import { useState } from 'react';
import { Check, X, Music } from 'lucide-react';

interface ChordLoggerProps {
  onAddTransition: (fromChord: string, toChord: string, success: boolean) => void;
  isSessionActive: boolean;
  recentTransitions: Array<{
    fromChord: string;
    toChord: string;
    success: boolean;
    timestamp: number;
  }>;
}

const COMMON_CHORDS = [
  'G', 'C', 'Am', 'F', 'D', 'Em', 'Dm', 'A', 'E', 'B7', 'Cadd9', 'Dsus4'
];

const QUICK_TRANSITIONS = [
  { from: 'G', to: 'C' },
  { from: 'G', to: 'D' },
  { from: 'C', to: 'Am' },
  { from: 'Am', to: 'F' },
  { from: 'C', to: 'F' },
  { from: 'G', to: 'Em' },
];

export function ChordLogger({ onAddTransition, isSessionActive, recentTransitions }: ChordLoggerProps) {
  const [fromChord, setFromChord] = useState('G');
  const [toChord, setToChord] = useState('C');

  const handleTransition = (success: boolean) => {
    if (!isSessionActive) return;
    onAddTransition(fromChord, toChord, success);
  };

  const handleQuickTransition = (from: string, to: string, success: boolean) => {
    if (!isSessionActive) return;
    onAddTransition(from, to, success);
  };

  if (!isSessionActive) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <Music className="w-6 h-6 text-practice-amber" />
          <h2 className="text-xl font-semibold text-slate-800">Chord Transitions</h2>
        </div>
        <div className="text-center text-slate-500 py-8">
          <Music className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          <p>Start a practice session to log chord transitions</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <Music className="w-6 h-6 text-practice-amber" />
        <h2 className="text-xl font-semibold text-slate-800">Log Chord Transitions</h2>
      </div>

      {/* Manual transition logger */}
      <div className="mb-6">
        <div className="flex gap-2 mb-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-600 mb-2">From</label>
            <select
              value={fromChord}
              onChange={(e) => setFromChord(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-practice-amber"
            >
              {COMMON_CHORDS.map(chord => (
                <option key={chord} value={chord}>{chord}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end pb-2">
            <div className="text-slate-400 text-xl font-bold">→</div>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-600 mb-2">To</label>
            <select
              value={toChord}
              onChange={(e) => setToChord(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-practice-amber"
            >
              {COMMON_CHORDS.map(chord => (
                <option key={chord} value={chord}>{chord}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => handleTransition(true)}
            className="flex-1 flex items-center justify-center gap-2 bg-forest-green hover:bg-green-700 text-white px-4 py-3 rounded-lg font-semibold transition-colors min-h-[48px]"
          >
            <Check className="w-5 h-5" />
            Success
          </button>
          <button
            onClick={() => handleTransition(false)}
            className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-lg font-semibold transition-colors min-h-[48px]"
          >
            <X className="w-5 h-5" />
            Miss
          </button>
        </div>
      </div>

      {/* Quick transition buttons */}
      <div className="mb-6">
        <h3 className="text-sm font-medium text-slate-600 mb-3">Quick Log Common Transitions</h3>
        <div className="grid grid-cols-2 gap-2">
          {QUICK_TRANSITIONS.map(({ from, to }) => (
            <div key={`${from}-${to}`} className="flex gap-1">
              <button
                onClick={() => handleQuickTransition(from, to, true)}
                className="flex-1 text-xs bg-forest-green hover:bg-green-700 text-white px-2 py-2 rounded-md transition-colors"
                title={`${from} → ${to} Success`}
              >
                <Check className="w-3 h-3 inline mr-1" />
                {from}→{to}
              </button>
              <button
                onClick={() => handleQuickTransition(from, to, false)}
                className="flex-1 text-xs bg-red-600 hover:bg-red-700 text-white px-2 py-2 rounded-md transition-colors"
                title={`${from} → ${to} Miss`}
              >
                <X className="w-3 h-3 inline mr-1" />
                {from}→{to}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Recent transitions */}
      {recentTransitions.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-slate-600 mb-3">Recent Transitions</h3>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {recentTransitions.slice(-5).reverse().map((transition, index) => (
              <div key={index} className="flex items-center justify-between text-sm bg-slate-50 px-3 py-2 rounded-lg">
                <span className="font-medium">
                  {transition.fromChord} → {transition.toChord}
                </span>
                <span className={`flex items-center gap-1 ${
                  transition.success ? 'text-forest-green' : 'text-red-600'
                }`}>
                  {transition.success ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                  {transition.success ? 'Success' : 'Miss'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}