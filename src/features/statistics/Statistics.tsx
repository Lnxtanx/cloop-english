import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  CartesianGrid 
} from "recharts";
import { Trophy, Flame, CheckCircle2, Award, BookOpen, MessageSquare, Loader2 } from "lucide-react";
import { fetchFluencyAnalytics, FluencyStats } from "@/lib/api/analytics";

export const Statistics: React.FC = () => {
  const [stats, setStats] = useState<FluencyStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchFluencyAnalytics()
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Fluency Analytics & Progress" subtitle="Loading your practice data...">
        <div className="flex flex-col items-center justify-center py-20 space-y-3 text-gray-400">
          <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
          <p className="text-xs font-semibold">Loading analytics...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !stats) {
    return (
      <DashboardLayout title="Fluency Analytics & Progress" subtitle="Your personal practice statistics">
        <div className="flex flex-col items-center justify-center py-20 space-y-4 text-gray-500">
          <BookOpen className="w-10 h-10 text-gray-300" />
          <p className="text-sm font-semibold text-gray-700">No practice data yet</p>
          <p className="text-xs text-gray-400 max-w-sm text-center">
            Start practicing English scenarios to see your fluency analytics, grammar accuracy, and progress here.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  const hasData = stats.totalTurns > 0;

  if (!hasData) {
    return (
      <DashboardLayout title="Fluency Analytics & Progress" subtitle="Your personal practice statistics">
        <div className="flex flex-col items-center justify-center py-20 space-y-4 text-gray-500">
          <MessageSquare className="w-10 h-10 text-gray-300" />
          <p className="text-sm font-semibold text-gray-700">No practice sessions completed</p>
          <p className="text-xs text-gray-400 max-w-sm text-center">
            Complete at least one English conversation scenario to see your real fluency analytics here.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Fluency Analytics & Progress"
      subtitle="Your real practice performance — grammar, accuracy, and vocabulary growth"
    >
      <div className="space-y-8 max-w-7xl mx-auto">
        
        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-purple-700">
              <Trophy className="w-5 h-5" />
              <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-50 px-2 py-0.5 rounded border border-purple-200">Overall Score</span>
            </div>
            <div className="text-3xl font-extrabold text-[#1a0a3c]">{stats.fluencyScore}<span className="text-sm font-normal text-gray-400"> / 100</span></div>
            <p className="text-xs text-gray-500">Avg. score across all turns</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-amber-600">
              <Flame className="w-5 h-5 fill-amber-400" />
              <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-50 px-2 py-0.5 rounded border border-amber-200">Streak</span>
            </div>
            <div className="text-3xl font-extrabold text-[#1a0a3c]">{stats.dailyStreak} Days</div>
            <p className="text-xs text-gray-500">Consecutive practice days</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-green-600">
              <CheckCircle2 className="w-5 h-5" />
              <span className="text-[10px] font-bold uppercase tracking-wider bg-green-50 px-2 py-0.5 rounded border border-green-200">Accuracy</span>
            </div>
            <div className="text-3xl font-extrabold text-[#1a0a3c]">{stats.grammarAccuracy}%</div>
            <p className="text-xs text-gray-500">Grammar precision rate</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-blue-600">
              <Award className="w-5 h-5" />
              <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded border border-blue-200">Turns</span>
            </div>
            <div className="text-3xl font-extrabold text-[#1a0a3c]">{stats.totalTurns}</div>
            <p className="text-xs text-gray-500">Total practice turns</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-emerald-600">
              <BookOpen className="w-5 h-5" />
              <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Topics</span>
            </div>
            <div className="text-3xl font-extrabold text-[#1a0a3c]">{stats.completedTopics}</div>
            <p className="text-xs text-gray-500">Scenarios completed</p>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Practice Time Chart */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-[#1a0a3c]">Weekly Practice Turns</h3>
              <p className="text-xs text-gray-500">Number of conversation turns per day</p>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.weeklyProgress}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="day" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0", color: "#0f172a" }} />
                  <Bar dataKey="turns" fill="#18181b" radius={[6, 6, 0, 0]} name="Turns" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Grammar Accuracy Trend */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-[#1a0a3c]">Grammar Accuracy (%)</h3>
              <p className="text-xs text-gray-500">Precision trend over last 7 days</p>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.weeklyProgress}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="day" stroke="#94a3b8" />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0", color: "#0f172a" }} />
                  <Line type="monotone" dataKey="accuracy" stroke="#7c3aed" strokeWidth={3} dot={{ fill: "#7c3aed", r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* Error Type Breakdown */}
        {stats.categoryBreakdown.length > 0 && (
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-base font-bold text-[#1a0a3c]">Error Type Breakdown</h3>
            <div className="space-y-4">
              {stats.categoryBreakdown.map((item) => (
                <div key={item.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-gray-700">
                    <span>{item.category} <span className="text-gray-400 font-normal">({item.total} turns)</span></span>
                    <span className="text-purple-700 font-bold">{item.score}% correct</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden border border-gray-200">
                    <div
                      className="h-full bg-black rounded-full transition-all duration-500"
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};
