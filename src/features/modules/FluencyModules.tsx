import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import {
  ChevronRight,
  MessageCircle,
  Sparkles,
  Briefcase,
  Users,
  Presentation,
  Compass,
  Loader2,
  Globe,
} from "lucide-react";
import { getEnglishCatalog, type EnglishCatalogResponse } from "@/lib/api/voice-sessions";

const GRAD_ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  interview: Briefcase,
  workplace: MessageCircle,
  meetings: Users,
  presentations: Presentation,
  roles: Compass,
};

export const FluencyModules: React.FC = () => {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState<EnglishCatalogResponse | null>(null);
  const [courseTab, setCourseTab] = useState<"gig" | "graduate">("graduate");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEnglishCatalog()
      .then((res) => {
        setCatalog(res);
        setCourseTab(res.activeCourse || "graduate");
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Practice Written English">
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#34d399]" />
          <p className="text-sm font-semibold text-[#8ea096]">Loading written practice modules...</p>
        </div>
      </DashboardLayout>
    );
  }

  const gradLevel = catalog?.graduate?.progress?.level || "basic";
  const cvTarget = catalog?.graduate?.cvProfile?.target;
  const targetSectorObj = catalog?.graduate?.catalog?.sectors?.find((s) => s.key === cvTarget?.sector);
  const targetRoleObj = targetSectorObj?.roles?.find((r) => r.key === cvTarget?.role);

  return (
    <DashboardLayout title="Practice Written English">
      <div className="max-w-4xl mx-auto space-y-6 pb-20 text-slate-100 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">

        {/* Header */}
        <div className="pt-1 space-y-1.5">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Practice Written English
          </h1>
          <p className="text-xs sm:text-base text-[#8ea096] font-medium leading-relaxed">
            Interactive roleplay chats and live grammar corrections aligned with Gig Worker and Graduate English.
          </p>
        </div>

        {/* Open AI Tutor Chat Banner */}
        <div className="bg-[#14201a] border border-[#1e2f25] p-5 sm:p-6 rounded-3xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#16241c] text-[#34d399] border border-[#22362a]">
              <Sparkles className="w-3 h-3" /> Free Practice & Doubts
            </span>
            <h3 className="text-lg sm:text-xl font-black text-white">Open Chat with AI Tutor</h3>
            <p className="text-xs sm:text-sm text-[#8ea096] max-w-xl">
              Ask any grammar question, rewrite emails, or practise open-ended sentences with live diff highlighting.
            </p>
          </div>
          <button
            onClick={() => navigate("/tutor-chat")}
            className="px-6 py-3 bg-white hover:bg-emerald-50 text-emerald-950 rounded-full text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 fill-current" /> Start Open Chat <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Course Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-full bg-[#14201a] border border-[#1e2f25]">
            <button
              onClick={() => setCourseTab("gig")}
              className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer ${
                courseTab === "gig" ? "bg-[#34d399] text-[#063321]" : "text-[#8ea096] hover:text-white"
              }`}
            >
              🛵 Gig Workers ({catalog?.gig?.roles?.length || 12} Jobs)
            </button>
            <button
              onClick={() => setCourseTab("graduate")}
              className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer ${
                courseTab === "graduate" ? "bg-[#34d399] text-[#063321]" : "text-[#8ea096] hover:text-white"
              }`}
            >
              🎓 Graduates (5 Tracks)
            </button>
          </div>

          {catalog?.secondLanguage && !/^none|english$/i.test(catalog.secondLanguage) && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#34d399]">
              <Globe className="w-3.5 h-3.5" /> Explanations available in {catalog.secondLanguage}
            </span>
          )}
        </div>

        {/* TAB 1: GIG WORKERS WRITTEN SCENARIOS */}
        {courseTab === "gig" ? (
          <div className="space-y-4">
            {(catalog?.gig?.roles || []).map((role) => (
              <div
                key={role.key}
                className="bg-[#14201a] border border-[#1e2f25] p-5 sm:p-6 rounded-3xl space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1e2f25] pb-3.5">
                  <div>
                    <h3 className="text-lg font-black text-white">{role.name}</h3>
                    <p className="text-xs text-[#8ea096] mt-0.5">
                      Key words: {role.wordsSample.join(", ")}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#16241c] text-[#7d9387] border border-[#22362a] self-start">
                    {role.situations.length} Work Moments
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {role.situations.slice(0, 4).map((sit) => (
                    <div
                      key={sit.key}
                      className="p-4 rounded-2xl bg-[#101914] border border-[#1e2f25] hover:border-[#34d399]/50 transition flex flex-col justify-between gap-3"
                    >
                      <div>
                        <h4 className="text-sm font-bold text-white">{sit.title}</h4>
                        <p className="text-xs text-[#8ea096] mt-1 line-clamp-1">
                          {sit.preview.join(" · ")}
                        </p>
                      </div>
                      <button
                        onClick={() => navigate(`/tutor-chat?track=gig_role_${role.key}&chapter=${sit.key}`)}
                        className="w-full py-2 px-3 bg-[#182c22] hover:bg-[#223d2f] text-[#34d399] border border-[#234332] rounded-full text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> Practise in Chat <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* TAB 2: GRADUATE WRITTEN SCENARIOS */
          <div className="space-y-5">
            {(catalog?.graduate?.catalog?.tracks || []).map((tr) => {
              const IconComp = GRAD_ICON_MAP[tr.key] || MessageCircle;
              let items: Array<{ key: string; title: string; subtitle?: string }> = [];

              if (tr.key === "interview") {
                items = (catalog?.graduate?.catalog?.unitsByTrack?.interview || [])
                  .filter((q) => q.levels.includes(gradLevel))
                  .slice(0, 4)
                  .map((q) => ({ key: q.key, title: q.title, subtitle: `${q.kind} · ${gradLevel}` }));
              } else if (tr.key === "workplace" || tr.key === "meetings") {
                items = (catalog?.graduate?.catalog?.unitsByTrack?.[tr.key]?.[gradLevel] || [])
                  .slice(0, 4)
                  .map((u) => ({ key: u.key, title: u.title, subtitle: `${gradLevel} scenario` }));
              } else if (tr.key === "presentations") {
                const lvl = gradLevel === "basic" ? "intermediate" : gradLevel;
                items = (catalog?.graduate?.catalog?.unitsByTrack?.presentations?.[lvl] || [])
                  .slice(0, 4)
                  .map((u) => ({ key: u.key, title: u.title, subtitle: u.technique }));
              } else if (tr.key === "roles" && targetRoleObj) {
                items = targetRoleObj.situations.slice(0, 4).map((s) => ({
                  key: `${targetSectorObj?.key}.${targetRoleObj.key}.${s.key}`,
                  title: s.title,
                  subtitle: `${targetRoleObj.name} (${s.level})`,
                }));
              }

              return (
                <div
                  key={tr.key}
                  className="bg-[#14201a] border border-[#1e2f25] p-5 sm:p-6 rounded-3xl space-y-4"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[#1e2f25] pb-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#182c22] border border-[#234332] text-[#34d399] flex items-center justify-center shrink-0">
                        <IconComp className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-black text-white">{tr.name}</h3>
                        <p className="text-xs text-[#8ea096]">{tr.subtitle}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {items.map((it) => (
                      <div
                        key={it.key}
                        className="p-4 rounded-2xl bg-[#101914] border border-[#1e2f25] hover:border-[#34d399]/50 transition flex flex-col justify-between gap-3"
                      >
                        <div>
                          <h4 className="text-sm font-bold text-white line-clamp-2">{it.title}</h4>
                          {it.subtitle && <p className="text-xs text-[#8ea096] mt-1">{it.subtitle}</p>}
                        </div>
                        <button
                          onClick={() => navigate(`/tutor-chat?track=grad_${tr.key}&chapter=${encodeURIComponent(it.key)}`)}
                          className="w-full py-2 px-3 bg-[#182c22] hover:bg-[#223d2f] text-[#34d399] border border-[#234332] rounded-full text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> Start Chat Session <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default FluencyModules;
