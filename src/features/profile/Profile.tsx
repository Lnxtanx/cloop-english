import React, { useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { getCurrentUser, logoutUser } from "@/lib/api/auth";
import { Save, LogOut } from "lucide-react";
import { toast } from "sonner";

export const Profile: React.FC = () => {
  const user = getCurrentUser();
  const [name, setName] = useState(user?.name || "vivek");
  const [email] = useState(user?.email || "learner@cloopapp.com");
  const [targetGoal, setTargetGoal] = useState(
    user?.targetGoal || "Business & Professional English"
  );
  const [fluencyLevel, setFluencyLevel] = useState("B2 Upper Intermediate");
  const [preferredLanguage, setPreferredLanguage] = useState(
    user?.preferred_language || "Hindi"
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedUser = { ...user, name, targetGoal, fluencyLevel, preferred_language: preferredLanguage };
    localStorage.setItem("cloop_user", JSON.stringify(updatedUser));
    toast.success("Profile preferences saved!");
  };

  const firstName = name ? name.split(" ")[0] : "vivek";

  return (
    <DashboardLayout title="Profile & Fluency Goals">
      <div className="w-full max-w-3xl space-y-5 sm:space-y-6 pb-16 sm:pb-24 text-white font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
        
        {/* Header */}
        <div className="pt-1 space-y-1 sm:space-y-1.5 text-left">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>Hi {firstName}</span>
            <span className="inline-block animate-wave origin-[70%_70%]">👋</span>
          </h1>
          <p className="text-xs sm:text-base text-white font-medium leading-relaxed">
            Manage your personal preferences, target fluency level, and learning settings
          </p>
          <div className="pt-0.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-[#16241c] text-emerald-400 border border-[#22362a] text-[10px] sm:text-[11px] font-bold tracking-wider uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              LEARNER PROFILE
            </span>
          </div>
        </div>

        {/* Profile Card */}
        <div className="bg-[#14201a] border border-[#1e2f25] p-4 sm:p-8 rounded-2xl sm:rounded-3xl shadow-sm space-y-5 sm:space-y-6 text-left">
          {/* User Avatar Info + Log Out Button */}
          <div className="flex items-center justify-between gap-4 border-b border-[#1e2f25] pb-5 sm:pb-6">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-[#16271e] border border-[#233d2f] text-[#34d399] flex items-center justify-center text-xl sm:text-2xl font-black shrink-0">
                {name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h3 className="text-lg sm:text-xl font-bold text-white truncate">{name}</h3>
                <p className="text-xs text-[#8ea096] truncate mt-0.5">{email}</p>
                {(user?.guest_id || user?.phone) && (
                  <p className="text-[11px] text-[#62776d] truncate mt-1">
                    {user?.guest_id ? `ID: ${user.guest_id}` : ""}
                    {user?.guest_id && user?.phone ? " · " : ""}
                    {user?.phone || ""}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => logoutUser()}
              className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold text-rose-400 hover:text-white bg-rose-950/30 hover:bg-rose-600/90 border border-rose-900/40 hover:border-rose-500 transition-all flex items-center gap-2 cursor-pointer active:scale-95 shrink-0 shadow-xs"
              title="Log Out of your account"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8ea096] mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#101914] border border-[#1e2f25] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#34d399] focus:bg-[#121c17] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8ea096] mb-2">
                Primary Target Goal
              </label>
              <select
                value={targetGoal}
                onChange={(e) => setTargetGoal(e.target.value)}
                className="w-full bg-[#101914] border border-[#1e2f25] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#34d399] focus:bg-[#121c17] transition-all cursor-pointer"
              >
                <option value="Business & Professional English" className="bg-[#101914] text-white">
                  Business & Professional English
                </option>
                <option value="Everyday Social Conversations" className="bg-[#101914] text-white">
                  Everyday Social Conversations
                </option>
                <option value="Job Interview Preparation" className="bg-[#101914] text-white">
                  Job Interview Preparation
                </option>
                <option value="IELTS / TOEFL Speaking Prep" className="bg-[#101914] text-white">
                  IELTS / TOEFL Speaking Prep
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8ea096] mb-2">
                Current English Level Target
              </label>
              <select
                value={fluencyLevel}
                onChange={(e) => setFluencyLevel(e.target.value)}
                className="w-full bg-[#101914] border border-[#1e2f25] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#34d399] focus:bg-[#121c17] transition-all cursor-pointer"
              >
                <option value="A2 Elementary" className="bg-[#101914] text-white">
                  A2 Elementary
                </option>
                <option value="B1 Intermediate" className="bg-[#101914] text-white">
                  B1 Intermediate
                </option>
                <option value="B2 Upper Intermediate" className="bg-[#101914] text-white">
                  B2 Upper Intermediate
                </option>
                <option value="C1 Advanced Fluency" className="bg-[#101914] text-white">
                  C1 Advanced Fluency
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8ea096] mb-2">
                Preferred Native Language (for Chat Translations)
              </label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="w-full bg-[#101914] border border-[#1e2f25] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#34d399] focus:bg-[#121c17] transition-all cursor-pointer"
              >
                <option value="Hindi" className="bg-[#101914] text-white">Hindi (हिन्दी)</option>
                <option value="Spanish" className="bg-[#101914] text-white">Spanish (Español)</option>
                <option value="French" className="bg-[#101914] text-white">French (Français)</option>
                <option value="German" className="bg-[#101914] text-white">German (Deutsch)</option>
                <option value="Arabic" className="bg-[#101914] text-white">Arabic (العربية)</option>
                <option value="Bengali" className="bg-[#101914] text-white">Bengali (বাংলা)</option>
                <option value="Telugu" className="bg-[#101914] text-white">Telugu (తెలుగు)</option>
                <option value="Marathi" className="bg-[#101914] text-white">Marathi (मराठी)</option>
                <option value="Tamil" className="bg-[#101914] text-white">Tamil (தமிழ்)</option>
                <option value="Gujarati" className="bg-[#101914] text-white">Gujarati (ગુજરાતી)</option>
                <option value="Kannada" className="bg-[#101914] text-white">Kannada (ಕನ್ನಡ)</option>
                <option value="Malayalam" className="bg-[#101914] text-white">Malayalam (മലയാളം)</option>
                <option value="Punjabi" className="bg-[#101914] text-white">Punjabi (ਪੰਜਾਬੀ)</option>
                <option value="Urdu" className="bg-[#101914] text-white">Urdu (اردو)</option>
                <option value="Portuguese" className="bg-[#101914] text-white">Portuguese (Português)</option>
                <option value="Russian" className="bg-[#101914] text-white">Russian (Русский)</option>
                <option value="Japanese" className="bg-[#101914] text-white">Japanese (日本語)</option>
                <option value="Chinese" className="bg-[#101914] text-white">Chinese (中文)</option>
              </select>
            </div>

            <div className="pt-3 border-t border-[#1e2f25] flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                className="px-6 py-3 bg-[#34d399] hover:bg-[#2ecc8f] text-[#063321] font-extrabold rounded-full text-sm shadow-md transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" /> Save Profile Preferences
              </button>

              <button
                type="button"
                onClick={() => logoutUser()}
                className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold text-rose-400 hover:text-white bg-rose-950/20 hover:bg-rose-600/90 border border-rose-900/30 hover:border-rose-500 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </div>
          </form>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default Profile;
