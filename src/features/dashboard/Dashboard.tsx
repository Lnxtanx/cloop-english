import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import { BookOpen, Play } from "lucide-react";
import { getCurrentUser } from "@/lib/api/auth";
import { fetchFluencyModules, FluencyModule } from "@/lib/api/modules";

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [modules, setModules] = useState<FluencyModule[]>([]);

  useEffect(() => {
    fetchFluencyModules().then(setModules);
  }, []);

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-8 max-w-6xl mx-auto pb-12">
        {/* Welcome Header */}
        <div>
          <h2 className="text-3xl font-extrabold text-[#1a0a3c] tracking-tight">
            Hi {user?.name ? user.name.split(" ")[0] : "Learner"},
          </h2>
          <p className="text-base font-semibold text-gray-700 mt-1">
            <span>Your Learning Dashboard</span>
            {user?.targetGoal && <span> | Goal: {user.targetGoal}</span>}
          </p>
        </div>

        {/* Learning Progress Overview Title */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-zinc-100 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-black" />
            </div>
            <h3 className="text-2xl font-extrabold text-[#1a0a3c]">Learning Progress Overview</h3>
          </div>

          {/* Cards Grid: 2 Cards per Row (4 Cards total) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {modules.map((mod) => (
              <div
                key={mod.id}
                onClick={() => navigate(`/subjects/${mod.code || mod.id}`)}
                className="bg-gradient-to-br from-zinc-900 via-zinc-900 to-black text-white rounded-3xl p-7 border border-zinc-800 shadow-xl hover:border-black transition-all cursor-pointer flex flex-col justify-between h-full group"
              >
                <div className="space-y-5">
                  {/* Category Header */}
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400 bg-white/10 px-3 py-1 rounded-full backdrop-blur-md">
                      {mod.category || "ACADEMIC"}
                    </span>
                    <span className="text-xs text-zinc-400 font-semibold">{mod.scenariosCount || mod.scenarios.length} Scenarios</span>
                  </div>

                  {/* Module Title */}
                  <h4 className="text-2xl font-black text-white group-hover:text-zinc-200 transition-colors leading-tight">
                    {mod.title}
                  </h4>

                  {/* Concept Mastery Metric */}
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-zinc-400 uppercase tracking-wider text-[10px]">Progress:</span>
                      <span className="text-white font-extrabold">{mod.progressPercent || 0}%</span>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-400 to-purple-200 transition-all duration-700"
                        style={{ width: `${mod.progressPercent || 0}%` }}
                      />
                    </div>
                  </div>

                  {/* Chapters / Scenarios Count */}
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="font-bold text-zinc-400 uppercase tracking-tighter text-[11px]">SCENARIOS:</span>
                    <span className="font-bold text-white">{mod.completedScenarios || 0} / {mod.scenariosCount || mod.scenarios.length}</span>
                  </div>
                </div>

                {/* CTA Button */}
                <div className="pt-6">
                  <button className="w-full bg-white hover:bg-zinc-200 text-black font-extrabold text-xs sm:text-sm h-12 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-black/20 transition-all group-hover:scale-[1.02]">
                    <Play className="w-4 h-4 fill-current" /> Start Learning Session
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
