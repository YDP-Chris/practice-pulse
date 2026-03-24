import { useState, useCallback, useRef } from 'react';
import { Metronome, Clock } from 'lucide-react';

interface TempoTrackerProps {
  onAddTempo: (bpm: number, method: 'manual' | 'tap') => void;
  isSessionActive: boolean;
  currentTempo?: number;
}

export function TempoTracker({ onAddTempo, isSessionActive, currentTempo }: TempoTrackerProps) {
  const [manualBpm, setManualBpm] = useState(120);
  const [tapTimes, setTapTimes] = useState<number[]>([]);
  const [calculatedBpm, setCalculatedBpm] = useState<number | null>(null);
  const tapTimeoutRef = useRef<number | null>(null);

  const handleManualInput = () => {
    if (!isSessionActive) return;
    onAddTempo(manualBpm, 'manual');
  };

  const handleTap = useCallback(() => {
    if (!isSessionActive) return;

    const now = Date.now();
    const newTapTimes = [...tapTimes, now];

    // Keep only the last 4 taps
    if (newTapTimes.length > 4) {
      newTapTimes.shift();
    }

    setTapTimes(newTapTimes);

    // Clear tap times after 3 seconds of inactivity
    if (tapTimeoutRef.current) {
      clearTimeout(tapTimeoutRef.current);
    }
    tapTimeoutRef.current = window.setTimeout(() => {
      setTapTimes([]);
      setCalculatedBpm(null);
    }, 3000);

    // Calculate BPM if we have at least 2 taps
    if (newTapTimes.length >= 2) {
      const intervals = [];
      for (let i = 1; i < newTapTimes.length; i++) {
        intervals.push(newTapTimes[i] - newTapTimes[i - 1]);
      }
      const avgInterval = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
      const bpm = Math.round(60000 / avgInterval);

      if (bpm >= 40 && bpm <= 300) { // Reasonable BPM range
        setCalculatedBpm(bpm);
        if (newTapTimes.length >= 3) {
          onAddTempo(bpm, 'tap');
        }
      }
    }
  }, [tapTimes, isSessionActive, onAddTempo]);

  if (!isSessionActive) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <Metronome className="w-6 h-6 text-practice-amber" />
          <h2 className="text-xl font-semibold text-slate-800">Tempo Tracking</h2>
        </div>
        <div className="text-center text-slate-500 py-8">
          <Clock className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          <p>Start a practice session to track tempo</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <Metronome className="w-6 h-6 text-practice-amber" />
        <h2 className="text-xl font-semibold text-slate-800">Tempo Tracking</h2>
      </div>

      {/* Current tempo display */}
      {currentTempo && (
        <div className="bg-slate-50 rounded-lg p-4 mb-6 text-center">
          <div className="text-2xl font-bold text-slate-800">{currentTempo} BPM</div>
          <div className="text-sm text-slate-600">Current Tempo</div>
        </div>
      )}

      <div className="space-y-6">
        {/* Manual BPM input */}
        <div>
          <h3 className="text-sm font-medium text-slate-600 mb-3">Manual Input</h3>
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <label className="block text-sm text-slate-600 mb-2">BPM</label>
              <input
                type="number"
                value={manualBpm}
                onChange={(e) => setManualBpm(Math.max(40, Math.min(300, parseInt(e.target.value) || 40)))}
                min="40"
                max="300"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-practice-amber"
                placeholder="120"
              />
            </div>
            <button
              onClick={handleManualInput}
              className="bg-practice-amber hover:bg-amber-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors min-h-[42px]"
            >
              Set Tempo
            </button>
          </div>
        </div>

        {/* Tap tempo */}
        <div>
          <h3 className="text-sm font-medium text-slate-600 mb-3">Tap Tempo</h3>
          <div className="text-center">
            <button
              onClick={handleTap}
              className="w-32 h-32 bg-gradient-to-br from-practice-amber to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-full font-bold text-lg transition-all transform active:scale-95 shadow-lg"
            >
              TAP
            </button>
            <div className="mt-4">
              {calculatedBpm ? (
                <div>
                  <div className="text-xl font-semibold text-slate-800">{calculatedBpm} BPM</div>
                  <div className="text-sm text-slate-600">
                    {tapTimes.length >= 3 ? 'Tempo logged!' : `Tap ${4 - tapTimes.length} more time${4 - tapTimes.length === 1 ? '' : 's'}`}
                  </div>
                </div>
              ) : (
                <div className="text-sm text-slate-600">
                  Tap to the beat {tapTimes.length > 0 && `(${tapTimes.length} tap${tapTimes.length === 1 ? '' : 's'})`}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Common BPM presets */}
        <div>
          <h3 className="text-sm font-medium text-slate-600 mb-3">Quick Presets</h3>
          <div className="grid grid-cols-4 gap-2">
            {[60, 80, 100, 120, 140, 160, 180, 200].map(bpm => (
              <button
                key={bpm}
                onClick={() => onAddTempo(bpm, 'manual')}
                className="px-3 py-2 text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
              >
                {bpm}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}