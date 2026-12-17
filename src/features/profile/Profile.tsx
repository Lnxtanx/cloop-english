import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { getCurrentUser, logoutUser } from "@/lib/api/auth";
import { SECOND_LANGUAGE_OPTIONS } from "@/lib/languages";
import { getEnglishCatalog, updateCourseSettings } from "@/lib/api/voice-sessions";
import { fetchWithAuth } from "@/lib/api/interceptors";
import { Save, LogOut } from "lucide-react";
import { toast } from "sonner";

export const Profile: React.FC = () => {
  const user = getCurrentUser();
  const [name, setName] = useState(user?.name || "vivek");
  const [email] = useState(user?.email || "learner@cloopapp.com");
  const [activeCourse, setActiveCourse] = useState<"gig" | "graduate">(
    user?.course_track === "gig" ? "gig" : "graduate"
  );
  const [fluencyLevel, setFluencyLevel] = useState<"basic" | "intermediate" | "advanced">("basic");
  const [secondLanguage, setSecondLanguage] = useState(
    user?.second_language || user?.preferred_language || "Hindi"
  );

  useEffect(() => {
    getEnglishCatalog()
      .then((res) => {
        if (res.activeCourse) setActiveCourse(res.activeCourse);
        if (res.secondLanguage) setSecondLanguage(res.secondLanguage);
        if (res.graduate?.progress?.level) setFluencyLevel(res.graduate.progress.level);
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const updatedUser = {
      ...user,
      name,
      course_track: activeCourse,
      fluencyLevel,
      second_language: secondLanguage,
    };
    localStorage.setItem("cloop_user", JSON.stringify(updatedUser));
    await Promise.all([
      fetchWithAuth("/learner-profile", {
        method: "PUT",
        body: JSON.stringify({ second_language: secondLanguage }),
      }).catch(() => {}),
      updateCourseSettings({
        activeCourse,
        graduateLevel: fluencyLevel,
        speechSpeed: fluencyLevel,
      }).catch(() => {}),
    ]);
    toast.success("Profile and course preferences saved!");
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
                Active Cloop English Course
              </label>
              <select
                value={activeCourse}
                onChange={(e) => setActiveCourse(e.target.value as "gig" | "graduate")}
                className="w-full bg-[#101914] border border-[#1e2f25] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#34d399] focus:bg-[#121c17] transition-all cursor-pointer"
              >
                <option value="gig" className="bg-[#101914] text-white">
                  Gig Workers — Spoken English at Work (6-min local language lessons)
                </option>
                <option value="graduate" className="bg-[#101914] text-white">
                  Graduates & Freshers — Career, Interviews & Workplace English (8-min adaptive)
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8ea096] mb-2">
                English Level & Speaking Speed
              </label>
              <select
                value={fluencyLevel}
                onChange={(e) => setFluencyLevel(e.target.value as "basic" | "intermediate" | "advanced")}
                className="w-full bg-[#101914] border border-[#1e2f25] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#34d399] focus:bg-[#121c17] transition-all cursor-pointer"
              >
                <option value="basic" className="bg-[#101914] text-white">
                  Basic (A2 · Slow ~90-100 WPM & maximum local support)
                </option>
                <option value="intermediate" className="bg-[#101914] text-white">
                  Intermediate (B1-B2 · Steady ~120-130 WPM)
                </option>
                <option value="advanced" className="bg-[#101914] text-white">
                  Advanced (C1 · Natural ~150-160 WPM)
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#8ea096] mb-2">
                Second Language
              </label>
              <select
                value={secondLanguage}
                onChange={(e) => setSecondLanguage(e.target.value)}
                className="w-full bg-[#101914] border border-[#1e2f25] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#34d399] focus:bg-[#121c17] transition-all cursor-pointer"
              >
                {SECOND_LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-[#101914] text-white">
                    {opt.label}
                  </option>
                ))}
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

          <p className="text-xs text-[#8ea096] pt-2 border-t border-[#1e2f25]">
            Need support? Reach out to{" "}
            <a href="mailto:vivek@cloopapp.com" className="text-[#34d399] font-semibold underline underline-offset-4">
              vivek@cloopapp.com
            </a>
          </p>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default Profile;
