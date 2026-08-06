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
import { Trophy, Flame, CheckCircle2, Award } from "lucide-react";
import { fetchFluencyAnalytics, FluencyStats } from "@/lib/api/analytics";

export const Statistics: React.FC = () => {
  const [stats, setStats] = useState<FluencyStats | null>(null);

  useEffect(() => {
    fetchFluencyAnalytics().then(setStats);
  }, []);

  if (!stats) return null;

  return (
    <DashboardLayout
      title="Fluency Analytics & Progress"
      subtitle="Detailed breakdown of your speaking practice time, grammar precision, and vocabulary growth"
    >
      <div className="space-y-8 max-w-7xl mx-auto">
        
        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-purple-700">
              <Trophy className="w-5 h-5" />
              <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-50 px-2 py-0.5 rounded border border-purple-200">Overall Score</span>
            </div>
            <div className="text-3xl font-extrabold text-[#1a0a3c]">{stats.fluencyScore}<span className="text-sm font-normal text-gray-400"> / 100</span></div>
            <p className="text-xs text-gray-500">CEFR Level: B2 Upper Intermediate</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-amber-600">
              <Flame className="w-5 h-5 fill-amber-400" />
              <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-50 px-2 py-0.5 rounded border border-amber-200">Streak</span>
            </div>
            <div className="text-3xl font-extrabold text-[#1a0a3c]">{stats.dailyStreak} Days</div>
            <p className="text-xs text-gray-500">Consistent daily practice</p>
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
              <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded border border-blue-200">Vocabulary</span>
            </div>
            <div className="text-3xl font-extrabold text-[#1a0a3c]">{stats.wordsMastered} Words</div>
            <p className="text-xs text-gray-500">Active vocabulary mastered</p>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Practice Time Chart */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-[#1a0a3c]">Weekly Practice Time (Mins)</h3>
              <p className="text-xs text-gray-500">Daily conversation duration</p>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.weeklyProgress}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="day" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0", color: "#0f172a" }} />
                  <Bar dataKey="minutes" fill="#18181b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Grammar Accuracy Trend */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-[#1a0a3c]">Grammar Accuracy (%)</h3>
              <p className="text-xs text-gray-500">Precision trend over time</p>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.weeklyProgress}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="day" stroke="#94a3b8" />
                  <YAxis domain={[60, 100]} stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0", color: "#0f172a" }} />
                  <Line type="monotone" dataKey="accuracy" stroke="#7c3aed" strokeWidth={3} dot={{ fill: "#7c3aed", r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* Sub-Skill Progress */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-[#1a0a3c]">Fluency Sub-Skills Breakdown</h3>
          <div className="space-y-4">
            {stats.categoryBreakdown.map((item) => (
              <div key={item.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-gray-700">
                  <span>{item.category}</span>
                  <span className="text-purple-700 font-bold">{item.score}%</span>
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

      </div>
    </DashboardLayout>
  );
};
