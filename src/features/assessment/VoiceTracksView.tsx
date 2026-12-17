import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  MessageCircle,
  Presentation,
  Users,
  Compass,
  Mic,
  Radio,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Loader2,
  FileText,
  TrendingUp,
  Volume2,
  Globe,
  Play,
  Award,
} from "lucide-react";
import {
  getEnglishCatalog,
  updateCourseSettings,
  type EnglishCatalogResponse,
} from "@/lib/api/voice-sessions";
import { InterviewResumeModal } from "@/features/practice/InterviewResumeModal";
import { toast } from "sonner";

const GRAD_ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  interview: Briefcase,
  workplace: MessageCircle,
  meetings: Users,
  presentations: Presentation,
  roles: Compass,
};

const GRAD_COLOR_MAP: Record<string, string> = {
  interview: "#4F46E5",
  workplace: "#059669",
  meetings: "#0284C7",
  presentations: "#D97706",
  roles: "#7C3AED",
};

const GIG_BADGE_MAP: Record<string, string> = {
  driver: "🚕",
  delivery: "📦",
  telecaller: "📞",
  cook: "🍳",
  house_help: "🧹",
  plumber: "🔧",
  electrician: "💡",
  security_guard: "🛡️",
  salon: "✂️",
  technician: "🛠️",
  store_staff: "🛍️",
  caregiver: "🤝",
};

export const VoiceTracksView: React.FC = () => {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState<EnglishCatalogResponse | null>(null);
  const [activeCourse, setActiveCourse] = useState<"gig" | "graduate">("graduate");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cvModalOpen, setCvModalOpen] = useState(false);
  const [selectedSector, setSelectedSector] = useState("cx");
  const [selectedRole, setSelectedRole] = useState("voice_support");

  const loadCatalog = async () => {
    try {
      const data = await getEnglishCatalog();
      setCatalog(data);
      setActiveCourse(data.activeCourse || "graduate");
      const target = data.graduate?.cvProfile?.target;
      if (target?.sector) setSelectedSector(target.sector);
      if (target?.role) setSelectedRole(target.role);
    } catch (err) {
      console.error("[VoiceTracksView] Catalog error:", err);
      toast.error("Could not load course catalog");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const handleSwitchCourse = async (course: "gig" | "graduate") => {
    setActiveCourse(course);
    try {
      await updateCourseSettings({ activeCourse: course });
      const data = await getEnglishCatalog();
      setCatalog(data);
    } catch {}
  };

  const handleSelectGigRole = async (roleKey: string) => {
    try {
      setSaving(true);
      await updateCourseSettings({ activeCourse: "gig", gigRole: roleKey });
      navigate(`/assessment/gig_role_${roleKey}`);
    } catch {
      navigate(`/assessment/gig_role_${roleKey}`);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateGradTarget = async (sector: string, role: string) => {
    setSelectedSector(sector);
    setSelectedRole(role);
    try {
      setSaving(true);
      await updateCourseSettings({
        activeCourse: "graduate",
        graduateTarget: { sector, role },
      });
      await loadCatalog();
      toast.success("Target job role updated");
    } catch (err: any) {
      toast.error(err?.message || "Failed to update role");
    } finally {
      setSaving(false);
    }
  };

  const handlePromoteLevel = async () => {
    try {
      setSaving(true);
      await updateCourseSettings({ promote: true });
      await loadCatalog();
      toast.success("Congratulations! Moved up to the next CEFR level.");
    } catch {
      toast.error("Could not promote level");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !catalog) {
    return (
      <DashboardLayout title="Cloop English Courses">
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#34d399]" />
          <p className="text-sm font-semibold text-[#8ea096]">Loading Cloop English curriculum...</p>
        </div>
      </DashboardLayout>
    );
  }

  const supportLang = catalog.secondLanguage && !/^none|english$/i.test(catalog.secondLanguage)
    ? catalog.secondLanguage
    : null;
  const gigData = catalog.gig;
  const gradData = catalog.graduate;
  const currentSectorObj =
    gradData.catalog.sectors.find((s) => s.key === selectedSector) ||
    gradData.catalog.sectors[0];
  const levelInfo =
    gradData.catalog.levels[gradData.progress.level] || gradData.catalog.levels.basic;

  return (
    <DashboardLayout title="Cloop English Courses">
      <div className="max-w-4xl mx-auto space-y-6 pb-20 text-slate-100 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">

        {/* Header + 2-Course Switcher */}
        <div className="pt-1 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#16241c] text-[#34d399] border border-[#22362a] text-[10px] font-bold tracking-wider uppercase mb-2">
                <Radio className="w-3 h-3 animate-pulse" /> LIVE AI SPOKEN ENGLISH
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                Choose Your English Course
              </h1>
              <p className="text-xs sm:text-sm text-[#8ea096] font-medium mt-1">
                Switch between job-specific spoken English in your language or career coaching from your CV.
              </p>
            </div>

            {supportLang && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#14201a] border border-[#22362a] text-xs font-bold text-[#34d399]">
                <Globe className="w-3.5 h-3.5" />
                <span>Support: {supportLang}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleSwitchCourse("gig")}
              className={`text-left p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer ${
                activeCourse === "gig"
                  ? "bg-[#162920] border-[#34d399] shadow-lg shadow-[#34d399]/10"
                  : "bg-[#14201a] border-[#1e2f25] hover:border-[#2b4234]"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xl">🛵</span>
                {activeCourse === "gig" && (
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#34d399] text-[#063321]">
                    Active Course
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-black text-white">Gig Workers · Work English</h2>
              <p className="text-xs text-[#8ea096] mt-1 leading-relaxed">
                {gigData.stats.jobs} job roles, {gigData.stats.coreWords} core words & {gigData.stats.jobSentences} daily work sentences — explained in {supportLang || "simple English"} (6-min lessons).
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchCourse("graduate")}
              className={`text-left p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer ${
                activeCourse === "graduate"
                  ? "bg-[#162920] border-[#34d399] shadow-lg shadow-[#34d399]/10"
                  : "bg-[#14201a] border-[#1e2f25] hover:border-[#2b4234]"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xl">🎓</span>
                {activeCourse === "graduate" && (
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#34d399] text-[#063321]">
                    Active Course
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-black text-white">Graduates · Career & Interviews</h2>
              <p className="text-xs text-[#8ea096] mt-1 leading-relaxed">
                CV-built mock interviews, workplace, meetings, presentations & {gradData.stats.roles} fresher roles with readiness scores (8-min adaptive lessons).
              </p>
            </button>
          </div>
        </div>

        {/* ============================================================ */}
        {/* COURSE 1: GIG WORKERS VIEW */}
        {/* ============================================================ */}
        {activeCourse === "gig" ? (
          <div className="space-y-6">
            {/* Next Lesson Hero + Progress Summary */}
            <div className="bg-[#14201a] border border-[#234332] rounded-3xl p-5 sm:p-7 space-y-5 shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#182c22] text-[#34d399] border border-[#234332]">
                      {GIG_BADGE_MAP[gigData.nextPlan.role] || "🛵"} {gigData.nextPlan.roleName}
                    </span>
                    <span className="text-[11px] font-semibold text-[#8ea096]">
                      {gigData.progress.mastered.length} items mastered · ~6 min
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-white">
                    Next Lesson: {gigData.nextPlan.situation?.title || "Everyday Work Sentences"}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#8ea096]">
                    Practise in {supportLang || "simple English"}: {gigData.nextPlan.newSentences.slice(0, 2).map((s) => `"${s}"`).join(" · ")}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => navigate(`/assessment/gig_role_${gigData.nextPlan.role}/auto`)}
                  className="px-6 h-12 rounded-full bg-[#34d399] hover:bg-[#2ecc8f] text-[#063321] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shrink-0 shadow-md transition cursor-pointer"
                >
                  <Mic className="w-4 h-4" /> Start 6-Min Lesson <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {(gigData.progress.sentenceForToday || gigData.progress.soundsToPractise.length > 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#1e2f25]">
                  {gigData.progress.sentenceForToday && (
                    <div className="p-3.5 rounded-2xl bg-[#101914] border border-[#22362a]">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#34d399] flex items-center gap-1">
                        <Volume2 className="w-3 h-3" /> Sentence To Use At Work Today
                      </span>
                      <p className="text-sm font-bold text-white mt-1">
                        "{gigData.progress.sentenceForToday}"
                      </p>
                    </div>
                  )}

                  {gigData.progress.soundsToPractise.length > 0 && (
                    <div className="p-3.5 rounded-2xl bg-[#101914] border border-[#22362a]">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
                        Sounds To Practise
                      </span>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {gigData.progress.soundsToPractise.map((s) => (
                          <span key={s} className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#18241d] text-slate-200 border border-[#22362a]">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 12 Job Roles Grid */}
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#8ea096]">
                  Choose Your Job Role ({gigData.roles.length} Work Tracks)
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {gigData.roles.map((role) => {
                  const isCurrent = gigData.progress.role === role.key;
                  return (
                    <div
                      key={role.key}
                      onClick={() => handleSelectGigRole(role.key)}
                      className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group ${
                        isCurrent
                          ? "bg-[#162920] border-[#34d399]"
                          : "bg-[#14201a] border-[#1e2f25] hover:border-[#2b4234]"
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl">{GIG_BADGE_MAP[role.key] || "💼"}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#16241c] text-[#7d9387] border border-[#22362a]">
                            {role.situations.length} moments
                          </span>
                        </div>
                        <div>
                          <h4 className="text-base font-black text-white group-hover:text-[#34d399] transition-colors">
                            {role.name}
                          </h4>
                          <p className="text-[11px] text-[#8ea096] mt-1 line-clamp-1">
                            Words: {role.wordsSample.join(", ")}
                          </p>
                        </div>
                      </div>

                      <div className="pt-4">
                        <div className="w-full h-9 rounded-full bg-[#182c22] group-hover:bg-[#34d399] text-[#34d399] group-hover:text-[#063321] font-bold text-xs flex items-center justify-center gap-1.5 transition">
                          <Play className="w-3 h-3 fill-current" /> Open Work Moments
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* ============================================================ */
          /* COURSE 2: GRADUATES VIEW */
          /* ============================================================ */
          <div className="space-y-6">
            {/* Graduate Readiness & Next Recommended Lesson Hero */}
            <div className="bg-[#14201a] border border-[#234332] rounded-3xl p-5 sm:p-7 space-y-5 shadow-md">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#182c22] text-[#34d399] border border-[#234332]">
                      {levelInfo.name} · CEFR {levelInfo.cefr}
                    </span>
                    <span className="text-[11px] font-bold text-[#8ea096]">
                      Language Mix: Stage {gradData.progress.languageStage} of 5
                    </span>
                    {gradData.readiness.overall !== null && (
                      <span className="text-[11px] font-extrabold text-amber-300 inline-flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5" /> Readiness: {gradData.readiness.overall}/100
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-white">
                    Next Recommended · Lesson #{gradData.nextPlan.lessonNumber}: {gradData.nextPlan.trackName}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#8ea096]">
                    Tailored for <strong className="text-slate-200">{gradData.nextPlan.target.roleName}</strong> ({gradData.nextPlan.target.sectorName}) · Focus:{" "}
                    {gradData.nextPlan.items[0]?.title || gradData.nextPlan.trackName}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/assessment/grad_${gradData.nextPlan.track}/auto`)}
                  className="px-6 h-12 rounded-full bg-[#34d399] hover:bg-[#2ecc8f] text-[#063321] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shrink-0 shadow-md transition cursor-pointer"
                >
                  <Mic className="w-4 h-4" /> Start 8-Min Lesson <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Per-track readiness bars */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2 border-t border-[#1e2f25]">
                {gradData.catalog.tracks.map((tr) => {
                  const score = gradData.readiness[tr.key];
                  return (
                    <div key={tr.key} className="p-2.5 rounded-xl bg-[#101914] border border-[#22362a] space-y-1.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold text-[#8ea096] truncate">{tr.name.replace("Conversations in your role", "Role").replace("Everyday English at work", "Workplace")}</span>
                        <span className="text-[11px] font-black text-white">{score !== null && score !== undefined ? `${score}%` : "—"}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#1a2921] overflow-hidden">
                        <div className="h-full bg-[#34d399] rounded-full transition-all" style={{ width: `${score ?? 0}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Level-up progress or Promote CTA */}
              {gradData.levelUp?.next && (
                <div className="p-3.5 rounded-2xl bg-[#101914] border border-[#22362a] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#34d399] flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5" /> Path to {gradData.levelUp.next.toUpperCase()}
                    </span>
                    {gradData.levelUp.ready ? (
                      <p className="text-xs font-semibold text-emerald-200">
                        You have completed every requirement at {levelInfo.name}! Ready to move up.
                      </p>
                    ) : (
                      <p className="text-xs text-[#8ea096]">
                        Remaining: {gradData.levelUp.missing.slice(0, 3).join(" · ")}
                      </p>
                    )}
                  </div>
                  {gradData.levelUp.ready && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handlePromoteLevel}
                      className="px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs shrink-0 cursor-pointer"
                    >
                      Promote to {gradData.levelUp.next} →
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* CV Profile + Sector/Role Switcher Card */}
            <div className="bg-[#14201a] border border-[#1e2f25] rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#34d399]" /> Your CV & Target Role
                  </h3>
                  <p className="text-xs text-[#8ea096] mt-0.5">
                    {gradData.cvProfile.degree || gradData.cvProfile.skills?.length
                      ? `${gradData.cvProfile.degree ? `${gradData.cvProfile.degree} · ` : ""}Skills: ${(gradData.cvProfile.skills || []).slice(0, 5).join(", ") || "Ready"}`
                      : "Upload your PDF/DOCX resume or paste CV text so interview & role lessons use your real projects."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setCvModalOpen(true)}
                  className="px-4 py-2 rounded-full bg-[#182c22] hover:bg-[#223d2f] text-[#34d399] border border-[#234332] text-xs font-bold shrink-0 cursor-pointer"
                >
                  {gradData.cvProfile.degree || gradData.cvProfile.projects?.length ? "Update CV / Paste Text" : "Add CV / Paste Text"}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#8ea096] block mb-1">
                    Target Industry Sector ({gradData.stats.sectors})
                  </label>
                  <select
                    value={selectedSector}
                    onChange={(e) => {
                      const nextSector = gradData.catalog.sectors.find((s) => s.key === e.target.value);
                      const firstRole = nextSector?.roles[0]?.key || "";
                      if (firstRole) handleUpdateGradTarget(e.target.value, firstRole);
                    }}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#101914] border border-[#22362a] text-xs text-white"
                  >
                    {gradData.catalog.sectors.map((s) => (
                      <option key={s.key} value={s.key}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#8ea096] block mb-1">
                    Target Fresher Role ({gradData.stats.roles} total)
                  </label>
                  <select
                    value={selectedRole}
                    onChange={(e) => handleUpdateGradTarget(selectedSector, e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#101914] border border-[#22362a] text-xs text-white"
                  >
                    {(currentSectorObj?.roles || []).map((r) => (
                      <option key={r.key} value={r.key}>{r.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* 5 Graduate Tracks Grid */}
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#8ea096] px-1">
                Or Pick a Specific Graduate Track
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {gradData.catalog.tracks.map((tr) => {
                  const IconComp = GRAD_ICON_MAP[tr.key] || Sparkles;
                  const lockedBasicPresentations = tr.key === "presentations" && gradData.progress.level === "basic";
                  return (
                    <div
                      key={tr.key}
                      onClick={() => {
                        if (lockedBasicPresentations) {
                          toast.info("Presentations unlock at Intermediate level — practising Interview or Workplace builds toward it!");
                          return;
                        }
                        navigate(`/assessment/grad_${tr.key}`);
                      }}
                      className={`p-5 rounded-2xl border transition-all flex flex-col justify-between group ${
                        lockedBasicPresentations
                          ? "bg-[#111915] border-[#1a261f] opacity-75 cursor-not-allowed"
                          : "bg-[#14201a] border-[#1e2f25] hover:border-[#2b4234] cursor-pointer"
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                            style={{ backgroundColor: GRAD_COLOR_MAP[tr.key] || "#059669" }}
                          >
                            <IconComp className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#16241c] text-[#7d9387] border border-[#22362a]">
                            {lockedBasicPresentations ? "Unlocks B1" : "8-Min Session"}
                          </span>
                        </div>
                        <div>
                          <h4 className="text-lg font-black text-white group-hover:text-[#34d399] transition-colors">
                            {tr.name}
                          </h4>
                          <p className="text-xs text-[#8ea096] mt-1">{tr.subtitle}</p>
                        </div>
                      </div>

                      <div className="pt-4">
                        <button className="w-full h-10 rounded-full bg-white hover:bg-emerald-50 text-emerald-950 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {lockedBasicPresentations ? "Unlocks Next Level" : "View Units & Start"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <InterviewResumeModal
          isOpen={cvModalOpen}
          onClose={() => setCvModalOpen(false)}
          onProceed={() => {
            setCvModalOpen(false);
            loadCatalog();
          }}
          chapterTitle={gradData.nextPlan.target.roleName}
        />
      </div>
    </DashboardLayout>
  );
};

export default VoiceTracksView;
