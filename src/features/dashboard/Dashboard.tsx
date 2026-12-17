import React from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import { Mic, MessageCircle, ArrowRight, Sparkles, Volume2, PenLine } from "lucide-react";
import { getCurrentUser } from "@/lib/api/auth";

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const firstName = user?.name ? user.name.split(" ")[0] : "Learner";

  return (
    <DashboardLayout title="Home">
      <div className="w-full max-w-4xl space-y-6 sm:space-y-8 pb-16 sm:pb-24 text-white font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        
        {/* Header */}
        <div className="pt-2 sm:pt-4 space-y-1.5 sm:space-y-2 text-left">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>Hi {firstName}</span>
            <span className="inline-block animate-wave origin-[70%_70%]">👋</span>
          </h1>
          <p className="text-sm sm:text-base text-white font-medium leading-relaxed">
            Choose what you would like to practice today to boost your English fluency.
          </p>
        </div>

        {/* 2 Main Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          
          {/* Card 1: Practice Spoken English */}
          <div
            onClick={() => navigate("/assessment")}
            className="group relative bg-[#14201a] border border-[#1e2f25] hover:border-[#34d399]/60 rounded-3xl p-6 sm:p-8 cursor-pointer transition-all duration-300 hover:shadow-2xl hover:shadow-[#34d399]/10 hover:-translate-y-1 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-[#34d399] flex items-center justify-center group-hover:scale-110 group-hover:bg-[#34d399] group-hover:text-[#0a110e] transition-all duration-300 shadow-md">
                  <Mic className="w-7 h-7" />
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#182a20] text-[#34d399] border border-[#243e30] text-xs font-bold uppercase tracking-wider">
                  <span>🎙️</span> Voice Tracks
                </span>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight group-hover:text-[#34d399] transition-colors flex items-center gap-2">
                  Practice Spoken English
                </h2>
                <p className="text-sm text-white font-normal mt-2 leading-relaxed">
                  Choose between Gig Workers Work English (taught in your own language) and Graduate Career Coaching (CV interviews, workplace, meetings & presentations).
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex items-center gap-2 text-xs text-white">
                  <Volume2 className="w-4 h-4 text-[#34d399]" />
                  <span>Real-time voice dialogue & feedback</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-white">
                  <Sparkles className="w-4 h-4 text-[#34d399]" />
                  <span>Situational roleplays & pronunciation coaching</span>
                </div>
              </div>
            </div>

            <div className="pt-6 sm:pt-8">
              <div className="w-full bg-[#182c22] group-hover:bg-[#34d399] text-[#34d399] group-hover:text-[#0a110e] border border-[#234332] group-hover:border-[#34d399] font-extrabold text-sm h-12 rounded-2xl flex items-center justify-center gap-2 shadow-sm transition-all duration-300">
                <span>Start Spoken Practice</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </div>

          {/* Card 2: Practice Written English */}
          <div
            onClick={() => navigate("/modules")}
            className="group relative bg-[#14201a] border border-[#1e2f25] hover:border-cyan-400/60 rounded-3xl p-6 sm:p-8 cursor-pointer transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-400/10 hover:-translate-y-1 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center group-hover:scale-110 group-hover:bg-cyan-400 group-hover:text-[#0a110e] transition-all duration-300 shadow-md">
                  <MessageCircle className="w-7 h-7" />
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#13282b] text-cyan-400 border border-[#1c3d42] text-xs font-bold uppercase tracking-wider">
                  <span>💬</span> Topic Chat
                </span>
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight group-hover:text-cyan-400 transition-colors flex items-center gap-2">
                  Practice Written English
                </h2>
                <p className="text-sm text-white font-normal mt-2 leading-relaxed">
                  Interactive writing & roleplay chats tailored to Gig Worker job moments and Graduate career scenarios with live grammar diffs.
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex items-center gap-2 text-xs text-white">
                  <PenLine className="w-4 h-4 text-cyan-400" />
                  <span>Sentence construction & writing drills</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-white">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>AI tutor guidance & instant grammar fixes</span>
                </div>
              </div>
            </div>

            <div className="pt-6 sm:pt-8">
              <div className="w-full bg-[#142b2d] group-hover:bg-cyan-400 text-cyan-400 group-hover:text-[#0a110e] border border-[#1e4146] group-hover:border-cyan-400 font-extrabold text-sm h-12 rounded-2xl flex items-center justify-center gap-2 shadow-sm transition-all duration-300">
                <span>Start Written Practice</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
