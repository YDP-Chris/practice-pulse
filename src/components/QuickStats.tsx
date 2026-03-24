import type { SessionStats } from '../types';
import { Clock, Target, TrendingUp, Calendar } from 'lucide-react';

interface QuickStatsProps {
  stats: SessionStats;
}

export function QuickStats({ stats }: QuickStatsProps) {
  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const statsCards = [
    {
      icon: Calendar,
      label: 'Streak',
      value: `${stats.streakDays} day${stats.streakDays === 1 ? '' : 's'}`,
      color: 'text-practice-amber',
      bg: 'bg-amber-50',
    },
    {
      icon: Clock,
      label: 'Total Practice',
      value: formatDuration(stats.totalPracticeTime),
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      icon: Target,
      label: 'Success Rate',
      value: `${Math.round(stats.overallSuccessRate)}%`,
      color: stats.overallSuccessRate >= 70 ? 'text-forest-green' : stats.overallSuccessRate >= 50 ? 'text-yellow-600' : 'text-red-600',
      bg: stats.overallSuccessRate >= 70 ? 'bg-green-50' : stats.overallSuccessRate >= 50 ? 'bg-yellow-50' : 'bg-red-50',
    },
    {
      icon: TrendingUp,
      label: 'Sessions',
      value: stats.totalSessions.toString(),
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {statsCards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div key={index} className={`${card.bg} rounded-xl p-4 text-center`}>
            <Icon className={`w-6 h-6 mx-auto mb-2 ${card.color}`} />
            <div className="text-xs text-slate-600 mb-1">{card.label}</div>
            <div className={`text-lg font-bold ${card.color}`}>{card.value}</div>
          </div>
        );
      })}
    </div>
  );
}