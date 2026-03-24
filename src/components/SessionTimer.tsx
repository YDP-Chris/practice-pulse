import { Play, Pause, Square } from 'lucide-react';

interface SessionTimerProps {
  elapsed: number;
  formatTime: (seconds: number) => string;
  isActive: boolean;
  isPaused: boolean;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onEnd: () => void;
}

export function SessionTimer({
  elapsed,
  formatTime,
  isActive,
  isPaused,
  onStart,
  onPause,
  onResume,
  onEnd,
}: SessionTimerProps) {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6 text-center">
      <div className="mb-6">
        <div className="text-4xl font-mono font-bold text-slate-800 mb-2">
          {formatTime(elapsed)}
        </div>
        <div className="text-sm text-slate-500">
          {isActive ? (isPaused ? 'Paused' : 'Active Session') : 'Ready to Practice'}
        </div>
      </div>

      <div className="flex justify-center gap-4">
        {!isActive ? (
          <button
            onClick={onStart}
            className="flex items-center gap-2 bg-practice-amber hover:bg-amber-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors min-h-[48px] min-w-[140px]"
          >
            <Play className="w-5 h-5" />
            Start Practice
          </button>
        ) : (
          <>
            {isPaused ? (
              <button
                onClick={onResume}
                className="flex items-center gap-2 bg-forest-green hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors min-h-[48px]"
              >
                <Play className="w-5 h-5" />
                Resume
              </button>
            ) : (
              <button
                onClick={onPause}
                className="flex items-center gap-2 bg-slate-600 hover:bg-slate-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors min-h-[48px]"
              >
                <Pause className="w-5 h-5" />
                Pause
              </button>
            )}
            <button
              onClick={onEnd}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors min-h-[48px]"
            >
              <Square className="w-5 h-5" />
              End Session
            </button>
          </>
        )}
      </div>

      {isActive && (
        <div className="mt-4 text-xs text-slate-400">
          Tip: Use the chord logger below to track transitions during your practice
        </div>
      )}
    </div>
  );
}