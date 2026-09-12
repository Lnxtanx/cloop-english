import React from 'react'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Clock,
  Mic,
  Play,
  Briefcase,
  MessageCircle,
  PenLine,
  Volume2,
  Sparkles,
} from 'lucide-react'
import { getTrack, ChapterDef } from '@/lib/course-catalog'

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Briefcase,
  MessageCircle,
  PenLine,
  Volume2,
  Sparkles,
}

export const TrackChapters: React.FC = () => {
  const { trackKey } = useParams<{ trackKey: string }>()
  const navigate = useNavigate()

  const track = getTrack(trackKey || '')

  if (!track) {
    return (
      <DashboardLayout title="Track Not Found">
        <div className="text-center py-20 space-y-4">
          <p className="text-[#8ea096] font-semibold">Track not found.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2.5 bg-[#34d399] text-[#063321] font-bold rounded-full text-sm cursor-pointer"
          >
            Go to Home
          </button>
        </div>
      </DashboardLayout>
    )
  }

  const IconComponent = ICON_MAP[track.icon] || Mic

  return (
    <DashboardLayout title={track.name}>
      <div className="max-w-3xl mx-auto space-y-6 pb-24 text-slate-100 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">

        {/* Back link & Header */}
        <div className="space-y-4">
          <button
            onClick={() => navigate('/assessment')}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#8ea096] hover:text-[#34d399] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to all tracks
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#14201a] border border-[#1e2f25] p-6 sm:p-7 rounded-3xl shadow-sm">
            <div className="flex items-start gap-4">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm"
                style={{ backgroundColor: track.color }}
              >
                <IconComponent className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {track.name}
                </h1>
                <p className="text-xs sm:text-sm text-[#8ea096] font-normal leading-relaxed max-w-xl">
                  {track.subtitle}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16241c] text-[#7d9387] border border-[#22362a] text-xs font-bold uppercase tracking-wider">
                <span>{track.chapters.length} Sessions</span>
              </span>
            </div>
          </div>
        </div>

        {/* Chapter List */}
        <div className="space-y-3 pt-1">
          <div className="text-xs font-black uppercase tracking-wider text-[#7f978a] px-1">
            Choose a Speaking Session
          </div>

          <div className="space-y-3">
            {track.chapters.map((chapter: ChapterDef, index: number) => (
              <div
                key={chapter.key}
                onClick={() => navigate(`/assessment/${track.key}/${chapter.key}`)}
                className="group bg-[#14201a] border border-[#1e2f25] hover:border-[#2b4234] rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-sm transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#182c22] border border-[#234332] text-[#34d399] font-black text-sm flex items-center justify-center shrink-0">
                    {index + 1}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-[#34d399] transition-colors">
                        {chapter.title}
                      </h3>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-[#16241c] text-[#7d9387] border border-[#22362a]">
                        {chapter.level}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8ea096]">
                        <Clock className="w-3 h-3" /> ~{chapter.estimatedMinutes} mins
                      </span>
                    </div>

                    {chapter.topics.length > 0 && (
                      <ul className="text-xs text-[#8ea096] space-y-0.5">
                        {chapter.topics.slice(0, 2).map((topic, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <span className="w-1 h-1 rounded-full bg-[#34d399]/60" />
                            <span>{topic}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="shrink-0 flex items-center sm:self-center">
                  <button className="w-full sm:w-auto px-5 h-10 rounded-full bg-white hover:bg-emerald-50 text-emerald-950 font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all group-hover:scale-[1.01] cursor-pointer">
                    <Play className="w-3.5 h-3.5 fill-current" /> Start Practice
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </DashboardLayout>
  )
}

export default TrackChapters
