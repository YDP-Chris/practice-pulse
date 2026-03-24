import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, ScatterChart, Scatter } from 'recharts';
import { BarChart3, TrendingUp, Clock, Target } from 'lucide-react';
import type { AnalyticsData } from '../types';

interface AnalyticsProps {
  data: AnalyticsData;
}

export function Analytics({ data }: AnalyticsProps) {
  const [activeTab, setActiveTab] = useState<'sessions' | 'transitions' | 'tempo'>('sessions');

  const tabs = [
    { id: 'sessions', label: 'Sessions', icon: Clock },
    { id: 'transitions', label: 'Transitions', icon: Target },
    { id: 'tempo', label: 'Tempo', icon: TrendingUp },
  ] as const;

  if (data.sessionStats.totalSessions === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <BarChart3 className="w-6 h-6 text-practice-amber" />
          <h2 className="text-xl font-semibold text-slate-800">Analytics</h2>
        </div>
        <div className="text-center text-slate-500 py-12">
          <BarChart3 className="w-16 h-16 mx-auto mb-4 text-slate-300" />
          <p className="text-lg mb-2">No data yet</p>
          <p className="text-sm">Complete a few practice sessions to see your analytics</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <BarChart3 className="w-6 h-6 text-practice-amber" />
        <h2 className="text-xl font-semibold text-slate-800">Analytics</h2>
      </div>

      {/* Tab navigation */}
      <div className="flex border-b border-slate-200 mb-6">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-practice-amber border-b-2 border-practice-amber'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Session trends */}
      {activeTab === 'sessions' && (
        <div className="space-y-6">
          {data.sessionTrends.length > 0 ? (
            <div>
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Session Duration Trends</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.sessionTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="date"
                      stroke="#64748b"
                      fontSize={12}
                      tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    />
                    <YAxis
                      stroke="#64748b"
                      fontSize={12}
                      tickFormatter={(seconds) => `${Math.floor(seconds / 60)}m`}
                    />
                    <Tooltip
                      formatter={(value: number) => [`${Math.floor(value / 60)} minutes`, 'Duration']}
                      labelFormatter={(date) => new Date(date).toLocaleDateString()}
                    />
                    <Line
                      type="monotone"
                      dataKey="duration"
                      stroke="#F59E0B"
                      strokeWidth={3}
                      dot={{ fill: '#F59E0B', strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="text-center text-slate-500 py-8">
              <p>Complete more sessions to see trends</p>
            </div>
          )}

          {data.sessionTrends.length > 1 && (
            <div>
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Daily Success Rate</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.sessionTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="date"
                      stroke="#64748b"
                      fontSize={12}
                      tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    />
                    <YAxis
                      stroke="#64748b"
                      fontSize={12}
                      domain={[0, 100]}
                      tickFormatter={(value) => `${value}%`}
                    />
                    <Tooltip
                      formatter={(value: number) => [`${Math.round(value)}%`, 'Success Rate']}
                      labelFormatter={(date) => new Date(date).toLocaleDateString()}
                    />
                    <Line
                      type="monotone"
                      dataKey="successRate"
                      stroke="#228B22"
                      strokeWidth={3}
                      dot={{ fill: '#228B22', strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Chord transitions */}
      {activeTab === 'transitions' && (
        <div className="space-y-6">
          {data.transitionStats.length > 0 ? (
            <>
              <div>
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Chord Transition Success Rates</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.transitionStats.slice(0, 8)} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis type="number" domain={[0, 100]} stroke="#64748b" fontSize={12} />
                      <YAxis
                        type="category"
                        dataKey="transition"
                        stroke="#64748b"
                        fontSize={12}
                        width={80}
                      />
                      <Tooltip formatter={(value: number) => [`${Math.round(value)}%`, 'Success Rate']} />
                      <Bar
                        dataKey="successRate"
                        fill="#F59E0B"
                        radius={[0, 4, 4, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Your Weakest Transitions</h3>
                <div className="space-y-3">
                  {data.transitionStats
                    .filter(stat => stat.attempts >= 3)
                    .sort((a, b) => a.successRate - b.successRate)
                    .slice(0, 5)
                    .map((stat) => (
                      <div key={stat.transition} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <div>
                          <div className="font-semibold text-slate-800">{stat.transition}</div>
                          <div className="text-sm text-slate-600">
                            {stat.successes}/{stat.attempts} attempts
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`font-bold ${
                            stat.successRate >= 70 ? 'text-forest-green' :
                            stat.successRate >= 50 ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {Math.round(stat.successRate)}%
                          </div>
                          {stat.improvementTrend !== 0 && (
                            <div className={`text-xs ${stat.improvementTrend > 0 ? 'text-forest-green' : 'text-red-600'}`}>
                              {stat.improvementTrend > 0 ? '↗' : '↘'} {Math.abs(Math.round(stat.improvementTrend))}%
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </>
          ) : (
            <div className="text-center text-slate-500 py-8">
              <p>Log some chord transitions to see analysis</p>
            </div>
          )}
        </div>
      )}

      {/* Tempo trends */}
      {activeTab === 'tempo' && (
        <div className="space-y-6">
          {data.tempoTrends.length > 0 ? (
            <div>
              <h3 className="text-lg font-semibold text-slate-800 mb-4">Tempo Consistency</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart data={data.tempoTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="date"
                      stroke="#64748b"
                      fontSize={12}
                      tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    />
                    <YAxis
                      stroke="#64748b"
                      fontSize={12}
                      domain={['dataMin - 20', 'dataMax + 20']}
                      tickFormatter={(value) => `${value} BPM`}
                    />
                    <Tooltip
                      formatter={(value: number, name: string) => {
                        if (name === 'avgTempo') return [`${value} BPM`, 'Average Tempo'];
                        if (name === 'tempoVariance') return [`±${value}`, 'Variance'];
                        return [value, name];
                      }}
                      labelFormatter={(date) => new Date(date).toLocaleDateString()}
                    />
                    <Scatter
                      dataKey="avgTempo"
                      fill="#F59E0B"
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : (
            <div className="text-center text-slate-500 py-8">
              <p>Track tempo during practice to see patterns</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}