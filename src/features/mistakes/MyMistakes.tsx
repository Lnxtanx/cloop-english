import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Loader2,
  Volume2,
  ArrowRight,
} from "lucide-react";
import {
  getCumulativeMistakes,
  type CumulativeMistake,
} from "@/lib/api/voice-sessions";

/** Five-dot confidence ladder (design doc Part 5A.5) */
const ConfidenceDots: React.FC<{ dots: number }> = ({ dots }) => {
  return (
    <div className="flex items-center gap-[3px]">
      {[1, 2, 3, 4, 5].map((level) => (
        <div
          key={level}
          className={`w-2.5 h-2.5 rounded-full transition-colors ${
            level <= dots
              ? dots >= 5
                ? "bg-emerald-500"
                : dots >= 4
                  ? "bg-emerald-400"
                  : dots >= 3
                    ? "bg-amber-400"
                    : "bg-red-400"
              : "bg-gray-200"
          }`}
        />
      ))}
    </div>
  );
};

/** Mini inline sparkline */
const TrendSparkline: React.FC<{ values: number[] }> = ({ values }) => {
  if (!values || values.length === 0) return null;
  const max = Math.max(...values, 1);
  const isImproving =
    values.length >= 2 && values[values.length - 1] <= values[0];

  return (
    <div className="flex items-end gap-[2px] h-5">
      {values.map((v, i) => (
        <div
          key={i}
          className="w-[4px] rounded-sm transition-all"
          style={{
            height: `${Math.max(3, (v / max) * 100)}%`,
            backgroundColor: isImproving ? "#34d399" : "#fbbf24",
          }}
        />
      ))}
    </div>
  );
};

/** Error card for each mistake */
const ErrorCard: React.FC<{ mistake: CumulativeMistake }> = ({ mistake }) => {
  const trendLabel =
    mistake.confidenceDots >= 5
      ? "fixed ✓"
      : mistake.confidenceDots >= 4
        ? "nearly there"
        : mistake.confidenceDots >= 3
          ? "improving"
          : mistake.confidenceDots >= 2
            ? "stable"
            : "needs work";

  return (
    <div
      className={`p-4 rounded-xl border transition-all ${
        mistake.isFixed
          ? "bg-emerald-50/50 border-emerald-200/80"
          : "bg-white border-gray-200/80"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5 min-w-0 flex-1">
          {/* Said → Correct */}
          <div className="flex items-center gap-2 flex-wrap text-sm">
            {mistake.isFixed ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            ) : null}
            <span
              className={`font-medium ${mistake.isFixed ? "text-gray-400" : "line-through text-gray-500"}`}
            >
              "{mistake.said}"
            </span>
            <span className="text-gray-400">→</span>
            <span
              className={`font-bold ${mistake.isFixed ? "text-emerald-600" : "text-gray-900"}`}
            >
              "{mistake.correct}"
            </span>
          </div>

          {/* Detail */}
          {mistake.detail && !mistake.isFixed && (
            <p className="text-[11px] text-gray-500 font-medium">
              {mistake.detail}
            </p>
          )}

          {/* Confidence + count + trend */}
          <div className="flex items-center gap-3 flex-wrap">
            <ConfidenceDots dots={mistake.confidenceDots} />
            <span className="text-[11px] font-bold text-gray-500">
              {mistake.countThisWeek}× this week
            </span>
            {mistake.trend && mistake.trend.length > 1 && (
              <>
                <TrendSparkline values={mistake.trend} />
                <span className="text-[10px] font-semibold text-gray-400 italic">
                  {trendLabel}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Audio buttons (placeholder) */}
        {!mistake.isFixed && (
          <button
            className="shrink-0 w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 cursor-not-allowed"
            title="Audio playback coming soon"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};

/** Category section */
const CategorySection: React.FC<{
  title: string;
  mistakes: CumulativeMistake[];
  defaultOpen?: boolean;
}> = ({ title, mistakes, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);

  if (mistakes.length === 0) return null;

  return (
    <div className="space-y-2">
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between px-1 py-1 cursor-pointer"
      >
        <span className="text-xs font-black uppercase tracking-wider text-gray-600">
          {title}{" "}
          <span className="font-bold text-gray-400">({mistakes.length})</span>
        </span>
        {open ? (
          <ChevronUp className="w-4 h-4 text-gray-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-400" />
        )}
      </button>
      {open && (
        <div className="space-y-2">
          {mistakes.map((m, i) => (
            <ErrorCard key={`${m.said}-${m.correct}-${i}`} mistake={m} />
          ))}
        </div>
      )}
    </div>
  );
};

export const MyMistakes: React.FC = () => {
  const navigate = useNavigate();
  const [mistakes, setMistakes] = useState<CumulativeMistake[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCumulativeMistakes()
      .then((data) => {
        setMistakes(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const active = mistakes.filter((m) => !m.isFixed);
  const fixed = mistakes.filter((m) => m.isFixed);

  const sounds = active.filter((m) => m.category === "SOUNDS");
  const sentences = active.filter((m) => m.category === "SENTENCES");
  const speaking = active.filter((m) => m.category === "SPEAKING");

  if (loading) {
    return (
      <DashboardLayout title="My Mistakes">
        <div className="flex flex-col items-center justify-center py-20 space-y-3 text-gray-400">
          <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
          <p className="text-xs font-semibold">Loading your error patterns...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (mistakes.length === 0) {
    return (
      <DashboardLayout title="My Mistakes">
        <div className="flex flex-col items-center justify-center py-20 space-y-4 text-gray-500">
          <AlertTriangle className="w-10 h-10 text-gray-300" />
          <p className="text-sm font-semibold text-gray-700">
            No mistakes tracked yet
          </p>
          <p className="text-xs text-gray-400 max-w-sm text-center">
            Complete a speaking practice session and Cloop will track your errors
            here so you can see what to work on.
          </p>
          <button
            onClick={() => navigate("/assessment")}
            className="px-5 py-2.5 bg-black text-white font-bold rounded-xl text-sm cursor-pointer hover:bg-zinc-800 transition-colors"
          >
            Start Practising
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="My Mistakes">
      <div className="max-w-3xl mx-auto space-y-6 pb-16">
        {/* Header */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">
              My Mistakes
            </h2>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-gray-100 text-gray-600">
              {active.length} active · {fixed.length} fixed
            </span>
          </div>
          <p className="text-sm text-gray-500 font-medium">
            Everything Cloop heard across your sessions, ranked by what matters
            most.
          </p>
        </div>

        {/* Active Errors by Category */}
        <div className="space-y-5">
          <CategorySection
            title="Sounds"
            mistakes={sounds}
            defaultOpen={sounds.length > 0}
          />
          <CategorySection
            title="Sentences"
            mistakes={sentences}
            defaultOpen={sounds.length === 0 && sentences.length > 0}
          />
          <CategorySection
            title="Speaking"
            mistakes={speaking}
            defaultOpen={
              sounds.length === 0 &&
              sentences.length === 0 &&
              speaking.length > 0
            }
          />
        </div>

        {/* Audio placeholder */}
        {active.length > 0 && (
          <div className="flex items-center gap-3 px-1">
            <button
              className="flex items-center gap-2 text-xs font-bold text-gray-400 cursor-not-allowed"
              title="Coming soon"
            >
              <Volume2 className="w-4 h-4" />
              Hear my top three
            </button>
            <button
              onClick={() => navigate("/assessment")}
              className="flex items-center gap-2 text-xs font-bold text-purple-600 hover:text-purple-800 transition-colors cursor-pointer ml-auto"
            >
              Practise all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Fixed Errors */}
        {fixed.length > 0 && (
          <div className="space-y-3 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-2 px-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <h3 className="text-xs font-black uppercase tracking-wider text-emerald-700">
                Fixed ({fixed.length})
              </h3>
            </div>
            <p className="text-[11px] text-gray-500 font-medium px-1">
              You haven't made these mistakes in 3+ sessions. Well done!
            </p>
            <div className="space-y-2">
              {fixed.map((m, i) => (
                <ErrorCard key={`fixed-${m.said}-${i}`} mistake={m} />
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MyMistakes;
