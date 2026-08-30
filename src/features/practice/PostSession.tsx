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
  AlertCircle,
  Clock,
  MessageCircle,
} from 'lucide-react'
import { getVoiceSessionResult, type PostSessionResult, type VoiceSession } from '@/lib/api/voice-sessions'
import { getTrack, getChapter } from '@/lib/course-catalog'

export const PostSession: React.FC = () => {
  const { trackKey, chapterKey, sessionId } = useParams<{
    trackKey: string
    chapterKey: string
    sessionId: string
  }>()
  const navigate = useNavigate()

  const track = getTrack(trackKey || '')
  const chapter = getChapter(trackKey || '', chapterKey || '')

  const [data, setData] = useState<{ result: PostSessionResult; session: VoiceSession } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Collapsible tiers
  const [openSoundsOff, setOpenSoundsOff] = useState(false)
  const [openSmallThings, setOpenSmallThings] = useState(false)

  useEffect(() => {
    if (!sessionId) return

    const sid = parseInt(sessionId)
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
      <DashboardLayout title="Compiling Report">
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
          <p className="text-base font-bold text-gray-700">Ravi is preparing your practice summary...</p>
        </div>
      </DashboardLayout>
    )
  }

  if (error || !data) {
    return (
      <DashboardLayout title="Report Error">
        <div className="text-center py-20 space-y-4">
          <p className="text-red-600 font-semibold">{error || 'Session report not available'}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2.5 bg-black text-white font-bold rounded-xl text-sm"
          >
            Back to Home
          </button>
        </div>
      </DashboardLayout>
    )
  }

  const { result, session } = data
  const minutes = Math.max(1, Math.round((result.durationSeconds || session.duration_seconds || 0) / 60))
  const fixFirst = result.tiers?.fixFirst || []
  const soundsOff = result.tiers?.soundsOff || []
  const smallThings = result.tiers?.smallThings || []
  const totalErrors = result.tiers?.totalCount || 0

  return (
    <DashboardLayout title="Session Summary" mainClassName="flex-1 p-6 sm:p-10 overflow-y-auto bg-[#F8F9FC]">
      <div className="max-w-3xl mx-auto space-y-8 pb-16">

        {/* Top bar: Back to track */}
        <button
          onClick={() => navigate(`/assessment/${trackKey}`)}
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-black transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to {track?.name || 'Chapters'}
        </button>

        {/* 1. Spoken Summary Box (Design Doc Part 5.1 & 5.3) */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/80 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Practice Completed</span>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500">
              <Clock className="w-3.5 h-3.5" />
              <span>{minutes} mins spoken</span>
            </div>
          </div>

          {/* Spoken paragraph */}
          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
              You spoke for {minutes} {minutes === 1 ? 'minute' : 'minutes'} today.
            </h1>
            <p className="text-base text-gray-700 font-medium leading-relaxed">
              {result.summary || 'Great job completing your speaking practice today!'}
            </p>
          </div>

          {/* Quick Positive + Fix callout */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {result.learnerDidWell && (
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                  What you did well
                </span>
                <p className="text-xs sm:text-sm font-semibold text-emerald-950">
                  {result.learnerDidWell}
                </p>
              </div>
            )}

            {result.oneThingToFix && (
              <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-800">
                  One thing to practise
                </span>
                <p className="text-xs sm:text-sm font-semibold text-indigo-950">
                  {result.oneThingToFix}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 2. Three-Tier Ranked Error List (Design Doc Part 5A) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-gray-500">
              What Ravi Heard Today ({totalErrors} {totalErrors === 1 ? 'item' : 'items'})
            </h2>
          </div>

          {/* Tier 1: Fix These First (Always Open, Max 3) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-black text-gray-900 uppercase tracking-wider">
                Fix These First ({fixFirst.length})
              </span>
              <span className="text-[11px] text-gray-400 font-medium">Important for clarity</span>
            </div>

            {fixFirst.length === 0 ? (
              <div className="p-5 rounded-2xl bg-white border border-gray-200 text-center text-sm font-medium text-gray-500">
                🎉 No major errors detected! Your speech was very clear.
              </div>
            ) : (
              fixFirst.map((err, i) => (
                <div
                  key={err.id || i}
                  className="bg-white rounded-2xl p-5 border-2 border-indigo-100 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-gray-900 line-through text-red-500">
                          "{err.said}"
                        </span>
                        <span className="text-xs font-bold text-gray-400">→</span>
                        <span className="text-sm font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                          "{err.correct}"
                        </span>
                      </div>
                      {err.detail && (
                        <p className="text-xs text-gray-500 font-medium">{err.detail}</p>
                      )}
                    </div>

                    {err.count && err.count > 1 && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {err.count}× today
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Tier 2: These Sound a Bit Off (Collapsible) */}
          {soundsOff.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden shadow-xs">
              <button
                onClick={() => setOpenSoundsOff((prev) => !prev)}
                className="w-full p-5 flex items-center justify-between text-left hover:bg-gray-50 transition cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-gray-900 uppercase tracking-wider">
                    These Sound a Bit Off
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                    {soundsOff.length}
                  </span>
                </div>
                {openSoundsOff ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
              </button>

              {openSoundsOff && (
                <div className="p-5 pt-0 space-y-3 border-t border-gray-100">
                  {soundsOff.map((err, i) => (
                    <div key={err.id || i} className="p-3.5 rounded-xl bg-gray-50 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap text-xs sm:text-sm">
                        <span className="line-through text-gray-500">"{err.said}"</span>
                        <span className="text-gray-400">→</span>
                        <span className="font-bold text-gray-900">"{err.correct}"</span>
                      </div>
                      {err.detail && <p className="text-[11px] text-gray-500">{err.detail}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tier 3: Small Things (Collapsible) */}
          {smallThings.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden shadow-xs">
              <button
                onClick={() => setOpenSmallThings((prev) => !prev)}
                className="w-full p-5 flex items-center justify-between text-left hover:bg-gray-50 transition cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-gray-900 uppercase tracking-wider">
                    Small Things
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                    {smallThings.length}
                  </span>
                </div>
                {openSmallThings ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
              </button>

              {openSmallThings && (
                <div className="p-5 pt-0 space-y-3 border-t border-gray-100">
                  {smallThings.map((err, i) => (
                    <div key={err.id || i} className="p-3.5 rounded-xl bg-gray-50 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap text-xs sm:text-sm">
                        <span className="text-gray-500">"{err.said}"</span>
                        <span className="text-gray-400">→</span>
                        <span className="font-bold text-gray-900">"{err.correct}"</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3. Three "What Next?" Cards (Design Doc Part 9) */}
        <div className="space-y-4 pt-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-gray-500 px-1">
            What Next?
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Card 1: Repeat */}
            <div
              onClick={() => navigate(`/assessment/${trackKey}/${chapterKey}`)}
              className="bg-white p-5 rounded-2xl border border-gray-200/80 hover:border-black transition-all cursor-pointer space-y-3 shadow-xs group"
            >
              <div className="w-9 h-9 rounded-xl bg-gray-100 group-hover:bg-black group-hover:text-white flex items-center justify-center text-gray-700 transition-colors">
                <RotateCcw className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900 group-hover:text-black">
                  Do This Again
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Practise the same session to build muscle memory.
                </p>
              </div>
            </div>

            {/* Card 2: Next Chapter */}
            <div
              onClick={() => navigate(`/assessment/${trackKey}`)}
              className="bg-white p-5 rounded-2xl border border-gray-200/80 hover:border-black transition-all cursor-pointer space-y-3 shadow-xs group"
            >
              <div className="w-9 h-9 rounded-xl bg-indigo-50 group-hover:bg-indigo-600 group-hover:text-white text-indigo-700 flex items-center justify-center transition-colors">
                <ArrowRight className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900 group-hover:text-black">
                  Next Chapter
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Explore other chapters in {track?.name || 'this track'}.
                </p>
              </div>
            </div>

            {/* Card 3: Free Chat */}
            <div
              onClick={() => navigate('/assessment/free_practice/free_talk')}
              className="bg-white p-5 rounded-2xl border border-gray-200/80 hover:border-black transition-all cursor-pointer space-y-3 shadow-xs group"
            >
              <div className="w-9 h-9 rounded-xl bg-purple-50 group-hover:bg-purple-600 group-hover:text-white text-purple-700 flex items-center justify-center transition-colors">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-gray-900 group-hover:text-black">
                  Free Practice
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Tell Ravi anything you want to practise.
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
