import React, { useState, useEffect, useRef } from 'react'
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  Sparkles,
  Briefcase,
  Building2,
  Trash2,
  Play,
  ArrowRight,
  X,
  Loader2,
  AlertCircle,
  RotateCcw,
} from 'lucide-react'
import {
  uploadInterviewResume,
  submitGraduateCvText,
  getSavedResume,
  deleteSavedResume,
  SavedResumeProfile,
} from '@/lib/api/voice-sessions'
import { toast } from 'sonner'

interface InterviewResumeModalProps {
  isOpen: boolean
  onClose: () => void
  onProceed: (resumeAttached: boolean) => void
  chapterTitle?: string
}

export const InterviewResumeModal: React.FC<InterviewResumeModalProps> = ({
  isOpen,
  onClose,
  onProceed,
  chapterTitle,
}) => {
  const [savedResume, setSavedResume] = useState<SavedResumeProfile | null>(null)
  const [isLoadingProfile, setIsLoadingProfile] = useState<boolean>(true)
  const [showUploadForm, setShowUploadForm] = useState<boolean>(false)

  // Upload Form state
  const [inputMode, setInputMode] = useState<'file' | 'text'>('file')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [cvText, setCvText] = useState<string>('')
  const [targetRole, setTargetRole] = useState<string>('')
  const [targetCompany, setTargetCompany] = useState<string>('')
  const [isParsing, setIsParsing] = useState<boolean>(false)
  const [isDeleting, setIsDeleting] = useState<boolean>(false)
  const [dragActive, setDragActive] = useState<boolean>(false)
  const [errorMessage, setErrorMessage] = useState<string>('')

  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // Load existing profile when modal opens
  useEffect(() => {
    if (!isOpen) return

    let isMounted = true
    setIsLoadingProfile(true)
    setErrorMessage('')
    setSelectedFile(null)

    getSavedResume()
      .then((resume) => {
        if (!isMounted) return
        setSavedResume(resume)
        if (!resume) {
          setShowUploadForm(true)
        } else {
          setShowUploadForm(false)
        }
      })
      .catch((err) => {
        console.error('Error fetching resume profile:', err)
        if (isMounted) setShowUploadForm(true)
      })
      .finally(() => {
        if (isMounted) setIsLoadingProfile(false)
      })

    return () => {
      isMounted = false
    }
  }, [isOpen])

  if (!isOpen) return null

  // File selection handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0])
    }
  }

  const validateAndSetFile = (file: File) => {
    setErrorMessage('')
    const nameLower = file.name.toLowerCase()
    const validExtensions = ['.pdf', '.docx', '.txt']
    const hasValidExt = validExtensions.some((ext) => nameLower.endsWith(ext))

    if (!hasValidExt) {
      setErrorMessage('Please upload a PDF, DOCX, or TXT file.')
      return
    }

    if (file.size > 6 * 1024 * 1024) {
      setErrorMessage('File size exceeds 6MB. Please upload a smaller resume.')
      return
    }

    setSelectedFile(file)
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0])
    }
  }

  // Submit and Parse (File or Pasted CV Text)
  const handleUploadAndProceed = async () => {
    if (inputMode === 'text') {
      if (cvText.trim().length < 80) {
        setErrorMessage('Please paste at least 80 characters of your CV or LinkedIn profile.')
        return
      }
      try {
        setIsParsing(true)
        setErrorMessage('')
        const result = await submitGraduateCvText(cvText.trim())
        toast.success(`CV analysed! Best fit: ${result.cvProfile.target.role.replace(/_/g, ' ')}`)
        onProceed(true)
      } catch (err: any) {
        setErrorMessage(err.message || 'Failed to parse CV text. Please try again.')
        toast.error(err.message || 'Failed to parse CV text.')
      } finally {
        setIsParsing(false)
      }
      return
    }

    if (!selectedFile) {
      setErrorMessage('Please choose a resume file to upload.')
      return
    }

    try {
      setIsParsing(true)
      setErrorMessage('')

      const result = await uploadInterviewResume(
        selectedFile,
        targetRole.trim() || undefined,
        targetCompany.trim() || undefined
      )

      toast.success('Resume analyzed successfully!')
      setSavedResume(result.resume)
      onProceed(true)
    } catch (err: any) {
      console.error('Resume upload error:', err)
      setErrorMessage(err.message || 'Failed to analyze resume. Please try again.')
      toast.error(err.message || 'Failed to analyze resume.')
    } finally {
      setIsParsing(false)
    }
  }

  // Delete saved resume
  const handleDeleteResume = async () => {
    try {
      setIsDeleting(true)
      await deleteSavedResume()
      setSavedResume(null)
      setShowUploadForm(true)
      toast.success('Saved resume cleared.')
    } catch {
      toast.error('Failed to clear resume.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-[#14201a] border border-[#234332] rounded-3xl shadow-2xl overflow-hidden font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif] text-slate-100">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#1e2f25] flex items-center justify-between bg-[#101914]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#182c22] border border-[#2a4d38] flex items-center justify-center text-[#34d399] shadow-xs">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white tracking-tight">
                Interview Practice Setup
              </h2>
              <p className="text-xs text-[#8ea096]">
                {chapterTitle ? `Session: ${chapterTitle}` : 'Tailor AI questions to your real profile'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#7d9387] hover:text-white hover:bg-[#1a2b21] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {isLoadingProfile ? (
            <div className="py-16 text-center space-y-3">
              <Loader2 className="w-8 h-8 text-[#34d399] animate-spin mx-auto" />
              <p className="text-xs text-[#8ea096] font-medium">Checking your interview profile...</p>
            </div>
          ) : isParsing ? (
            <div className="py-16 text-center space-y-4">
              <div className="relative w-16 h-16 mx-auto">
                <div className="absolute inset-0 rounded-full bg-[#34d399]/20 animate-ping" />
                <div className="relative w-16 h-16 rounded-full bg-[#182c22] border border-[#34d399]/50 flex items-center justify-center text-[#34d399]">
                  <Sparkles className="w-8 h-8 animate-pulse" />
                </div>
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">Analyzing Your Resume</h3>
                <p className="text-xs text-[#8ea096] max-w-sm mx-auto">
                  Extracting your skills, past projects, and target role in-memory. Zero files are stored on cloud servers.
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16241c] border border-[#234332] text-[11px] text-[#34d399] font-semibold">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Preparing customized interviewer persona...
              </div>
            </div>
          ) : savedResume && !showUploadForm ? (
            /* ============================================================ */
            /* View 1: Returning User with Saved Resume                     */
            /* ============================================================ */
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-[#101914] border border-[#22362a] space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#182c22] border border-[#2a4d38] flex items-center justify-center text-[#34d399] shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white line-clamp-1">
                          {savedResume.fileName}
                        </h4>
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#16241c] text-[#34d399] border border-[#234332]">
                          Active CV
                        </span>
                      </div>
                      <p className="text-[11px] text-[#8ea096] mt-0.5">
                        Uploaded {new Date(savedResume.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleDeleteResume}
                    disabled={isDeleting}
                    title="Remove saved resume"
                    className="p-2 text-[#7d9387] hover:text-red-400 hover:bg-red-950/20 rounded-lg transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Candidate Briefing Card */}
                <div className="pt-2 border-t border-[#1e2f25] space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#7d9387] font-medium">Target Role:</span>
                    <span className="text-white font-bold">
                      {savedResume.targetRole || savedResume.data?.primary_role || 'Job Candidate'}
                    </span>
                  </div>

                  {savedResume.targetCompany && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#7d9387] font-medium">Target Company:</span>
                      <span className="text-white font-bold">{savedResume.targetCompany}</span>
                    </div>
                  )}

                  {savedResume.data?.top_skills && savedResume.data.top_skills.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] text-[#7d9387] font-semibold block">Detected Skills:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {savedResume.data.top_skills.slice(0, 6).map((skill, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-[#16241c] border border-[#22362a] text-[11px] text-[#34d399] font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {savedResume.data?.key_projects_or_experience?.[0] && (
                    <div className="pt-1 text-[11px] text-[#8ea096] bg-[#14201a] p-2.5 rounded-xl border border-[#1e2f25]">
                      <span className="font-bold text-white block">
                        Recent Highlight:{' '}
                        <span className="text-[#34d399]">
                          {savedResume.data.key_projects_or_experience[0].title}
                        </span>
                      </span>
                      <p className="line-clamp-2 mt-0.5">
                        {savedResume.data.key_projects_or_experience[0].highlights}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2.5 pt-1">
                <button
                  onClick={() => onProceed(true)}
                  className="w-full h-12 rounded-full bg-[#34d399] hover:bg-[#2ecc8f] text-[#063321] font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" /> Start Interview with this Resume
                </button>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    onClick={() => setShowUploadForm(true)}
                    className="text-xs font-bold text-[#8ea096] hover:text-[#34d399] transition flex items-center gap-1.5 cursor-pointer py-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Upload Different Resume
                  </button>

                  <button
                    onClick={() => onProceed(false)}
                    className="text-xs font-bold text-[#7d9387] hover:text-white transition cursor-pointer py-1"
                  >
                    Practice General (Without CV) →
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* ============================================================ */
            /* View 2: Upload New Resume Form                               */
            /* ============================================================ */
            <div className="space-y-4">
              {/* Privacy Notice Banner */}
              <div className="p-3 rounded-2xl bg-[#101914] border border-[#1e2f25] flex items-center gap-2.5 text-xs text-[#8ea096]">
                <Sparkles className="w-4 h-4 text-[#34d399] shrink-0" />
                <span>
                  Your CV is parsed <strong className="text-white">strictly in-memory</strong>. We do not store your file on S3 or any cloud storage.
                </span>
              </div>

              {/* Mode Switcher: File vs Pasted CV Text */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#101914] border border-[#22362a]">
                <button
                  type="button"
                  onClick={() => { setInputMode('file'); setErrorMessage('') }}
                  className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                    inputMode === 'file' ? 'bg-[#182c22] text-[#34d399]' : 'text-[#8ea096] hover:text-white'
                  }`}
                >
                  Upload PDF / DOCX
                </button>
                <button
                  type="button"
                  onClick={() => { setInputMode('text'); setErrorMessage('') }}
                  className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                    inputMode === 'text' ? 'bg-[#182c22] text-[#34d399]' : 'text-[#8ea096] hover:text-white'
                  }`}
                >
                  Paste CV / LinkedIn Text
                </button>
              </div>

              {inputMode === 'file' ? (
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-2xl p-6 text-center transition cursor-pointer ${
                  dragActive
                    ? 'border-[#34d399] bg-[#16291e]'
                    : selectedFile
                    ? 'border-[#34d399]/60 bg-[#101914]'
                    : 'border-[#22362a] hover:border-[#34d399]/40 bg-[#101914]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {selectedFile ? (
                  <div className="space-y-2">
                    <div className="w-12 h-12 rounded-2xl bg-[#182c22] border border-[#2a4d38] flex items-center justify-center text-[#34d399] mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{selectedFile.name}</p>
                      <p className="text-[11px] text-[#8ea096]">
                        {(selectedFile.size / 1024).toFixed(1)} KB • Ready to analyze
                      </p>
                    </div>
                    <span className="text-[11px] text-[#34d399] font-bold block pt-1">
                      Click to choose a different file
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="w-12 h-12 rounded-2xl bg-[#182c22] border border-[#22362a] flex items-center justify-center text-[#34d399] mx-auto">
                      <UploadCloud className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">
                        Click or drag your CV / Resume here
                      </p>
                      <p className="text-xs text-[#8ea096] mt-0.5">
                        Supports PDF, Word (.docx), or Text (max 6MB)
                      </p>
                    </div>
                  </div>
                )}
              </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#8ea096]">
                    Paste CV / Resume or LinkedIn Summary (min 80 chars)
                  </label>
                  <textarea
                    rows={6}
                    value={cvText}
                    onChange={(e) => setCvText(e.target.value)}
                    placeholder="Paste your degree, college, projects, internships, and skills here..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#101914] border border-[#22362a] text-xs text-white placeholder:text-[#526359] focus:outline-none focus:border-[#34d399] transition"
                  />
                </div>
              )}

              {/* Optional Job Context Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#8ea096] flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-[#34d399]" /> Target Role (Optional)
                  </label>
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g. React Developer, Data Analyst"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#101914] border border-[#22362a] text-xs text-white placeholder:text-[#526359] focus:outline-none focus:border-[#34d399] transition"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#8ea096] flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#34d399]" /> Target Company (Optional)
                  </label>
                  <input
                    type="text"
                    value={targetCompany}
                    onChange={(e) => setTargetCompany(e.target.value)}
                    placeholder="e.g. Google, TCS, Startup"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#101914] border border-[#22362a] text-xs text-white placeholder:text-[#526359] focus:outline-none focus:border-[#34d399] transition"
                  />
                </div>
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="p-3 rounded-xl bg-red-950/30 border border-red-800/50 flex items-center gap-2 text-xs text-red-300">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-2">
                <button
                  onClick={handleUploadAndProceed}
                  disabled={inputMode === 'file' ? !selectedFile : cvText.trim().length < 80}
                  className={`w-full h-12 rounded-full font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-sm ${
                    (inputMode === 'file' ? selectedFile : cvText.trim().length >= 80)
                      ? 'bg-[#34d399] hover:bg-[#2ecc8f] text-[#063321]'
                      : 'bg-[#182c22] text-[#5c7366] cursor-not-allowed border border-[#234332]'
                  }`}
                >
                  <Sparkles className="w-4 h-4" /> Analyze CV & Save Profile
                </button>

                <div className="flex items-center justify-between pt-1">
                  {savedResume ? (
                    <button
                      onClick={() => setShowUploadForm(false)}
                      className="text-xs font-bold text-[#8ea096] hover:text-white transition cursor-pointer py-1"
                    >
                      ← Back to Saved Resume
                    </button>
                  ) : <div />}

                  <button
                    onClick={() => onProceed(false)}
                    className="text-xs font-bold text-[#7d9387] hover:text-[#34d399] transition cursor-pointer py-1"
                  >
                    Skip & Practice General Interview →
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
export default InterviewResumeModal
