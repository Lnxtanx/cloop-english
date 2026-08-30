import React from 'react'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Clock,
  Mic,
  Play,
  CheckCircle2,
  ChevronRight,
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
          <p className="text-gray-500 font-semibold">Track not found.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2 bg-black text-white font-bold rounded-xl text-sm"
          >
            Go to Home
          </button>
        </div>
      </DashboardLayout>
    )
  }

  const IconComponent = ICON_MAP[track.icon] || Mic

  return (
    <DashboardLayout title={track.name} mainClassName="flex-1 p-6 sm:p-10 overflow-y-auto bg-[#F8F9FC]">
      <div className="max-w-4xl mx-auto space-y-8 pb-16">

        {/* Back link & Header */}
        <div className="space-y-4">
          <button
            onClick={() => navigate('/assessment')}
            className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-black transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to all tracks
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-xs">
            <div className="flex items-start gap-4">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm"
                style={{ backgroundColor: track.color }}
              >
                <IconComponent className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                  {track.name}
                </h1>
                <p className="text-sm text-gray-500 font-medium leading-relaxed max-w-xl">
                  {track.subtitle}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gray-100 text-gray-700 text-xs font-bold">
                <span>{track.chapters.length} Sessions</span>
              </span>
            </div>
          </div>
        </div>

        {/* Chapter List */}
        <div className="space-y-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-gray-400 px-1">
            Choose a Speaking Session
          </h2>

          <div className="space-y-3">
            {track.chapters.map((chapter: ChapterDef, index: number) => (
              <div
                key={chapter.key}
                onClick={() => navigate(`/assessment/${track.key}/${chapter.key}`)}
                className="group bg-white rounded-2xl p-5 sm:p-6 border border-gray-200/80 hover:border-gray-900 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-100 group-hover:bg-black group-hover:text-white text-gray-700 font-black text-sm flex items-center justify-center shrink-0 transition-colors">
                    {index + 1}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-base sm:text-lg font-bold text-gray-900 group-hover:text-black transition-colors">
                        {chapter.title}
                      </h3>
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-gray-100 text-gray-600">
                        {chapter.level}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-400">
                        <Clock className="w-3 h-3" /> ~{chapter.estimatedMinutes} mins
                      </span>
                    </div>

                    {chapter.topics.length > 0 && (
                      <ul className="text-xs text-gray-500 space-y-0.5">
                        {chapter.topics.slice(0, 2).map((topic, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <span className="w-1 h-1 rounded-full bg-gray-400" />
                            <span>{topic}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="shrink-0 flex items-center sm:self-center">
                  <button className="w-full sm:w-auto px-5 h-10 rounded-xl bg-gray-900 group-hover:bg-black text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all">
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
