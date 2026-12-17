import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import {
  Loader2,
  CheckCircle2,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Sparkles,
  RotateCcw,
  ArrowRight,
  Volume2,
  Clock,
} from 'lucide-react'
import {
  getVoiceSessionResult,
  updateCourseSettings,
  type PostSessionResult,
  type VoiceSession,
} from '@/lib/api/voice-sessions'
import { getTrack } from '@/lib/course-catalog'
import { toast } from 'sonner'

export const PostSession: React.FC = () => {
  const { trackKey, chapterKey, sessionId } = useParams<{
    trackKey: string
    chapterKey: string
    sessionId: string
  }>()
  const navigate = useNavigate()

  const track = getTrack(trackKey || '')
  const isGig = (trackKey || '').startsWith('gig')
  const isGrad = (trackKey || '').startsWith('grad')
  const backPath = isGig || isGrad ? `/assessment/${trackKey}` : `/assessment/${trackKey}`
  const backLabel = isGig
    ? 'Work Moments'
    : isGrad
      ? trackKey?.replace('grad_', '').replace(/_/g, ' ') || 'Graduate Track'
      : track?.name || 'Chapters'

  const [data, setData] = useState<{ result: PostSessionResult; session: VoiceSession } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [promoting, setPromoting] = useState(false)

  // Collapsible tiers
  const [openSoundsOff, setOpenSoundsOff] = useState(false)
  const [openSmallThings, setOpenSmallThings] = useState(false)

  // Audio pronunciation preview via SpeechSynthesis
  const speakText = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.88
      utterance.lang = 'en-US'
      window.speechSynthesis.speak(utterance)
    }
  }

  useEffect(() => {
    if (!sessionId) return

    const sid = parseInt(sessionId, 10)
    getVoiceSessionResult(sid)
      .then((res) => {
        setData(res)
        setLoading(false)
      })
      .catch((err) => {
        console.error('[PostSession] Error fetching result:', err)
        setError(err.message || 'Failed to load session report')
        setLoading(false)
      })
  }, [sessionId])

  if (loading) {
    return (
      <DashboardLayout title="Compiling Report" mainClassName="flex-1 p-6 sm:p-10 overflow-y-auto bg-[#0e1612]">
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
          <Loader2 className="w-10 h-10 text-[#34d399] animate-spin" />
          <p className="text-base font-bold text-white">Cloop is preparing your practice summary...</p>
        </div>
      </DashboardLayout>
    )
  }

  if (error || !data) {
    return (
      <DashboardLayout title="Report Error" mainClassName="flex-1 p-6 sm:p-10 overflow-y-auto bg-[#0e1612]">
        <div className="text-center py-20 space-y-4 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
          <p className="text-red-400 font-semibold">{error || 'Session report not available'}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2.5 bg-[#34d399] hover:bg-[#2ecc8f] text-[#063321] font-bold rounded-xl text-sm transition cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </DashboardLayout>
    )
  }

  const { result, session } = data
  const minutes = Math.max(1, Math.round((result.durationSeconds || session.duration_seconds || 0) / 60))
  const evalData = result.courseEvaluation || null

  const fixFirst = result.tiers?.fixFirst || []
  const soundsOff = result.tiers?.soundsOff || []
  const smallThings = result.tiers?.smallThings || []
  const totalErrors = result.tiers?.totalCount || (fixFirst.length + soundsOff.length + smallThings.length)

  const handlePromote = async () => {
    try {
      setPromoting(true)
      await updateCourseSettings({ promote: true })
      toast.success('Level unlocked! Moved up to the next level.')
      navigate('/assessment')
    } catch {
      toast.error('Could not promote level right now')
    } finally {
      setPromoting(false)
    }
  }

  return (
    <DashboardLayout title="Session Summary" mainClassName="flex-1 p-6 sm:p-10 overflow-y-auto bg-[#0e1612]">
      <div className="max-w-3xl mx-auto space-y-8 pb-16 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">

        {/* Top bar: Back to track */}
        <button
          onClick={() => navigate(backPath)}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#8ea096] hover:text-white transition cursor-pointer capitalize"
        >
          <ArrowLeft className="w-4 h-4" /> Back to {backLabel}
        </button>

        {/* 1. Spoken Summary Box */}
        <div className="bg-[#14201a] rounded-3xl p-6 sm:p-8 border border-[#1e2f25] shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16271e] text-[#34d399] border border-[#233d2f] text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Practice Completed</span>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8ea096]">
              <Clock className="w-3.5 h-3.5 text-[#34d399]" />
              <span>{minutes} mins spoken</span>
            </div>
          </div>

          {/* Spoken paragraph */}
          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              You spoke for {minutes} {minutes === 1 ? 'minute' : 'minutes'} today.
            </h1>
            <p className="text-base text-[#8ea096] font-medium leading-relaxed">
              {result.summary || 'Great job completing your speaking practice today!'}
            </p>
          </div>

          {/* Quick Positive + Fix callout */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {result.learnerDidWell && (
              <div className="p-4 rounded-2xl bg-[#0c1f14] border border-[#1d3e29] space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#34d399]">
                  What you did well
                </span>
                <p className="text-xs sm:text-sm font-semibold text-emerald-100">
                  {result.learnerDidWell}
                </p>
              </div>
            )}

            {result.oneThingToFix && (
              <div className="p-4 rounded-2xl bg-[#162129] border border-[#203644] space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-400">
                  One thing to practise
                </span>
                <p className="text-xs sm:text-sm font-semibold text-sky-100">
                  {result.oneThingToFix}
                </p>
              </div>
            )}
          </div>

          {/* Full Session Audio Recording */}
          {session?.audio_url && (
            <div className="pt-3 border-t border-[#1e2f25] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-[#34d399]" /> Full Conversation Recording
                </span>
                <span className="text-[11px] text-[#8ea096]">S3 Audio</span>
              </div>
              <audio
                controls
                src={session.audio_url}
                className="w-full h-10 rounded-xl outline-none"
              >
                Your browser does not support audio playback.
              </audio>
            </div>
          )}
        </div>

        {/* 1.5 Course-Specific Evaluation (Gig Workers vs Graduates) */}
        {evalData?.course === 'gig' && (
          <div className="bg-[#14201a] rounded-3xl p-6 sm:p-7 border border-[#234332] space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#182c22] text-[#34d399] border border-[#234332]">
                🛵 Gig Work English Progress
              </span>
              {typeof evalData.totalMasteredCount === 'number' && (
                <span className="text-xs font-bold text-[#8ea096]">
                  {evalData.totalMasteredCount} words & sentences mastered overall
                </span>
              )}
            </div>

            {evalData.sentenceForToday && (
              <div className="p-4 rounded-2xl bg-[#101914] border border-[#22362a] space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#34d399]">
                  Sentence To Use At Work Today
                </span>
                <p className="text-base font-black text-white">"{evalData.sentenceForToday}"</p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#0c1f14] border border-[#1d3e29] space-y-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#34d399]">
                  Said Clearly Today ({(evalData.mastered || []).length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(evalData.mastered || []).length > 0 ? (
                    (evalData.mastered || []).map((w) => (
                      <span key={w} className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#16271e] text-emerald-100 border border-[#233d2f]">
                        {w}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#8ea096]">Completed warm-up practice.</span>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#101914] border border-[#22362a] space-y-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
                  Practise Again Next Time ({(evalData.toReview || []).length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(evalData.toReview || []).length > 0 ? (
                    (evalData.toReview || []).map((w) => (
                      <span key={w} className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#18221c] text-amber-100 border border-[#2b372f]">
                        {w}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#8ea096]">Zero carryover items needed!</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {evalData?.course === 'graduate' && (
          <div className="bg-[#14201a] rounded-3xl p-6 sm:p-7 border border-[#234332] space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#182c22] text-[#34d399] border border-[#234332]">
                🎓 Graduate Evaluation · {(evalData.level || 'basic').toUpperCase()}
              </span>
              <div className="flex items-center gap-3 text-xs font-bold text-[#8ea096]">
                {evalData.lessonScore !== null && evalData.lessonScore !== undefined && (
                  <span className="text-white">Lesson Score: {evalData.lessonScore}/5</span>
                )}
                {evalData.languageStage && (
                  <span>Language Mix Stage {evalData.languageStage}/5</span>
                )}
              </div>
            </div>

            {evalData.scores && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(['content', 'structure', 'fluency', 'accuracy'] as const).map((k) => (
                  <div key={k} className="p-3 rounded-2xl bg-[#101914] border border-[#22362a] space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#8ea096]">{k}</span>
                      <span className="text-xs font-black text-white">{evalData.scores?.[k]}/5</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#1a2921] overflow-hidden">
                      <div
                        className="h-full bg-[#34d399] rounded-full"
                        style={{ width: `${((evalData.scores?.[k] || 1) / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {evalData.speechMetrics && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-[#101914] border border-[#22362a]">
                  <span className="text-[10px] uppercase font-bold text-[#8ea096] block">Speaking Pace</span>
                  <span className="text-sm font-black text-white">
                    {evalData.speechMetrics.wordsPerMinute ? `${evalData.speechMetrics.wordsPerMinute} WPM` : '—'}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-[#101914] border border-[#22362a]">
                  <span className="text-[10px] uppercase font-bold text-[#8ea096] block">Fillers / Min</span>
                  <span className="text-sm font-black text-white">
                    {evalData.speechMetrics.fillersPerMinute ?? 0}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-[#101914] border border-[#22362a] col-span-2 sm:col-span-1">
                  <span className="text-[10px] uppercase font-bold text-[#8ea096] block">Overall Readiness</span>
                  <span className="text-sm font-black text-[#34d399]">
                    {evalData.readiness?.overall !== null && evalData.readiness?.overall !== undefined
                      ? `${evalData.readiness.overall}%`
                      : 'Keep building'}
                  </span>
                </div>
              </div>
            )}

            {evalData.levelUp?.ready && evalData.levelUp.next && (
              <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-700/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-extrabold text-amber-300">
                    Next Level Unlocked: {evalData.levelUp.next.toUpperCase()}
                  </span>
                  <p className="text-xs text-amber-100/80">You have cleared every milestone at your current level.</p>
                </div>
                <button
                  type="button"
                  disabled={promoting}
                  onClick={handlePromote}
                  className="px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs shrink-0 cursor-pointer"
                >
                  Promote Now →
                </button>
              </div>
            )}
          </div>
        )}

        {/* 2. Three-Tier Ranked Error List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#8ea096]">
              What Cloop Heard Today ({totalErrors} {totalErrors === 1 ? 'item' : 'items'})
            </h2>
          </div>

          {/* Tier 1: Fix These First */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-black text-white uppercase tracking-wider">
                Fix These First ({fixFirst.length})
              </span>
              <span className="text-[11px] text-[#62776d] font-medium">Important for clarity</span>
            </div>

            {fixFirst.length === 0 ? (
              <div className="p-5 rounded-2xl bg-[#14201a] border border-[#1e2f25] text-center text-sm font-medium text-[#8ea096]">
                🎉 No major errors detected! Your speech was very clear.
              </div>
            ) : (
              fixFirst.map((err, i) => (
                <div
                  key={err.id || i}
                  className="bg-[#14201a] rounded-2xl p-5 border border-[#1e2f25] shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-red-400 line-through">
                          "{err.said}"
                        </span>
                        <span className="text-xs font-bold text-[#62776d]">→</span>
                        <span className="text-sm font-extrabold text-[#34d399] bg-[#16271e] border border-[#233d2f] px-2 py-0.5 rounded-md inline-flex items-center gap-1.5">
                          "{err.correct}"
                          <button
                            onClick={() => err.correct && speakText(err.correct)}
                            className="text-[#34d399] hover:text-white p-0.5 transition cursor-pointer"
                            title="Hear correct pronunciation"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      </div>
                      {err.detail && (
                        <p className="text-xs text-[#8ea096] font-medium">{err.detail}</p>
                      )}
                    </div>

                    {err.count && err.count > 1 && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#16271e] text-[#8ea096] border border-[#233d2f] shrink-0">
                        {err.count}× today
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Tier 2: These Sound a Bit Off */}
          {soundsOff.length > 0 && (
            <div className="bg-[#14201a] rounded-2xl border border-[#1e2f25] overflow-hidden shadow-xs">
              <button
                onClick={() => setOpenSoundsOff((prev) => !prev)}
                className="w-full p-5 flex items-center justify-between text-left hover:bg-[#18261f] transition cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-white uppercase tracking-wider">
                    These Sound a Bit Off
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#16271e] text-[#8ea096] border border-[#233d2f]">
                    {soundsOff.length}
                  </span>
                </div>
                {openSoundsOff ? <ChevronUp className="w-4 h-4 text-[#8ea096]" /> : <ChevronDown className="w-4 h-4 text-[#8ea096]" />}
              </button>

              {openSoundsOff && (
                <div className="p-5 pt-0 space-y-3 border-t border-[#18261e]">
                  {soundsOff.map((err, i) => (
                    <div key={err.id || i} className="p-3.5 rounded-xl bg-[#0e1612] border border-[#18261e] space-y-1">
                      <div className="flex items-center gap-2 flex-wrap text-xs sm:text-sm">
                        <span className="line-through text-red-400">"{err.said}"</span>
                        <span className="text-[#62776d]">→</span>
                        <span className="font-bold text-white flex items-center gap-1.5">
                          "{err.correct}"
                          <button
                            onClick={() => err.correct && speakText(err.correct)}
                            className="text-[#34d399] hover:text-white p-0.5 transition cursor-pointer"
                            title="Hear correct pronunciation"
                          >
                            <Volume2 className="w-3 h-3" />
                          </button>
                        </span>
                      </div>
                      {err.detail && <p className="text-[11px] text-[#8ea096]">{err.detail}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tier 3: Small Things */}
          {smallThings.length > 0 && (
            <div className="bg-[#14201a] rounded-2xl border border-[#1e2f25] overflow-hidden shadow-xs">
              <button
                onClick={() => setOpenSmallThings((prev) => !prev)}
                className="w-full p-5 flex items-center justify-between text-left hover:bg-[#18261f] transition cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-white uppercase tracking-wider">
                    Small Things
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#16271e] text-[#8ea096] border border-[#233d2f]">
                    {smallThings.length}
                  </span>
                </div>
                {openSmallThings ? <ChevronUp className="w-4 h-4 text-[#8ea096]" /> : <ChevronDown className="w-4 h-4 text-[#8ea096]" />}
              </button>

              {openSmallThings && (
                <div className="p-5 pt-0 space-y-3 border-t border-[#18261e]">
                  {smallThings.map((err, i) => (
                    <div key={err.id || i} className="p-3.5 rounded-xl bg-[#0e1612] border border-[#18261e] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap text-xs sm:text-sm">
                        <span className="text-[#8ea096]">"{err.said}"</span>
                        <span className="text-[#62776d]">→</span>
                        <span className="font-bold text-white flex items-center gap-1.5">
                          "{err.correct}"
                          <button
                            onClick={() => err.correct && speakText(err.correct)}
                            className="text-[#34d399] hover:text-white p-0.5 transition cursor-pointer"
                            title="Hear correct pronunciation"
                          >
                            <Volume2 className="w-3 h-3" />
                          </button>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3. Three "What Next?" Cards */}
        <div className="space-y-4 pt-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#8ea096] px-1">
            What Next?
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Card 1: Repeat */}
            <div
              onClick={() => navigate(`/assessment/${trackKey}/${chapterKey}`)}
              className="bg-[#14201a] hover:bg-[#18261f] p-5 rounded-2xl border border-[#1e2f25] hover:border-[#34d399]/60 transition-all cursor-pointer space-y-3 shadow-xs group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#16271e] border border-[#233d2f] group-hover:bg-[#34d399] group-hover:text-[#063321] flex items-center justify-center text-[#34d399] transition-colors">
                <RotateCcw className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white group-hover:text-[#34d399] transition-colors">
                  Do This Again
                </h3>
                <p className="text-xs text-[#8ea096] mt-1">
                  Practise the same session to build muscle memory.
                </p>
              </div>
            </div>

            {/* Card 2: Next Lesson */}
            <div
              onClick={() => navigate(isGig || isGrad ? '/assessment' : `/assessment/${trackKey}`)}
              className="bg-[#14201a] hover:bg-[#18261f] p-5 rounded-2xl border border-[#1e2f25] hover:border-[#34d399]/60 transition-all cursor-pointer space-y-3 shadow-xs group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#16271e] border border-[#233d2f] group-hover:bg-[#34d399] group-hover:text-[#063321] text-[#34d399] flex items-center justify-center transition-colors">
                <ArrowRight className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white group-hover:text-[#34d399] transition-colors">
                  {isGig || isGrad ? 'Back to Course Hub' : 'Next Chapter'}
                </h3>
                <p className="text-xs text-[#8ea096] mt-1">
                  {isGig || isGrad ? 'Start your next recommended session.' : `Explore other chapters in ${track?.name || 'this track'}.`}
                </p>
              </div>
            </div>

            {/* Card 3: Free Chat */}
            <div
              onClick={() => navigate('/assessment/free_practice/free_talk')}
              className="bg-[#14201a] hover:bg-[#18261f] p-5 rounded-2xl border border-[#1e2f25] hover:border-[#34d399]/60 transition-all cursor-pointer space-y-3 shadow-xs group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#16271e] border border-[#233d2f] group-hover:bg-[#34d399] group-hover:text-[#063321] text-[#34d399] flex items-center justify-center transition-colors">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white group-hover:text-[#34d399] transition-colors">
                  Free Practice
                </h3>
                <p className="text-xs text-[#8ea096] mt-1">
                  Tell Cloop anything you want to practise.
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  )
}

export default PostSession
