import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { User, Globe, ShieldCheck, MessageSquare, Target, BarChart3, GraduationCap, Sparkles, Mic } from "lucide-react";
import { loginUser } from "@/lib/api/auth";
import { useDocumentHead } from "@/hooks/useDocumentHead";

export const Index: React.FC = () => {
  const navigate = useNavigate();
  const [guestId, setGuestId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useDocumentHead({
    description:
      "Practice English speaking with Cloop — an AI voice-to-voice coach. Real-time grammar corrections, fluency scoring, and personalised feedback across job interviews, everyday conversations, pronunciation, and grammar tracks.",
  });

  useEffect(() => {
    const token = localStorage.getItem("cloop_token");
    if (token) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const value = guestId.trim();
    if (!value) {
      setError("Please enter your Guest ID or Registered Email.");
      return;
    }

    try {
      setIsLoading(true);
      await loginUser(value);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err?.message || "Failed to log in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    {
      icon: <Mic className="w-5 h-5 text-[#22C55E]" />,
      iconBg: "bg-[#E9FBF0]",
      title: "Voice-to-Voice Practice",
      desc: "Speak out loud and get a spoken AI coach that listens back",
      tags: ["Live", "Spoken"],
    },
    {
      icon: <MessageSquare className="w-5 h-5 text-black" />,
      iconBg: "bg-zinc-100",
      title: "Real-Time Corrections",
      desc: "Grammar, word choice, and pronunciation fixed as you speak",
      tags: ["Grammar", "Accuracy"],
    },
    {
      icon: <BarChart3 className="w-5 h-5 text-[#F59E0B]" />,
      iconBg: "bg-[#FEF3C7]",
      title: "Fluency Feedback",
      desc: "Post-session strengths and improvement priorities",
      tags: ["Analytics", "Insights"],
    },
    {
      icon: <GraduationCap className="w-5 h-5 text-black" />,
      iconBg: "bg-zinc-100",
      title: "Structured Tracks",
      desc: "Job interviews, everyday talk, grammar, and pronunciation",
      tags: ["Scenarios", "Structured"],
    },
  ];

  const fluencyTracks = [
    { label: "Practice for a Job Interview", icon: <GraduationCap className="w-4 h-4" /> },
    { label: "Talk to People Every Day", icon: <MessageSquare className="w-4 h-4" /> },
    { label: "Make Correct Sentences", icon: <Target className="w-4 h-4" /> },
    { label: "Say Words Clearly", icon: <Globe className="w-4 h-4" /> },
    { label: "Practice Anything You Want", icon: <Sparkles className="w-4 h-4" /> },
  ];

  const howItWorks = [
    {
      title: "Choose a Scenario",
      desc: "Pick a track such as a job interview, an everyday conversation, or a pronunciation drill with 7–10 minute guided sessions.",
    },
    {
      title: "Speak Out Loud",
      desc: "Your AI tutor listens while you talk and responds by voice, in a private, judgement-free environment.",
    },
    {
      title: "Get Instant Feedback",
      desc: "Grammar, word choice, and tone corrections appear in real time, with sentence-level diffs you can review.",
    },
    {
      title: "Track Your Progress",
      desc: "After each session you get strengths, one improvement priority, and fluency scoring across clarity, smoothness, correctness, and detail.",
    },
  ];

  const faqs = [
    {
      q: "How does the AI voice-to-voice English practice work?",
      a: "You pick a track and a guided chapter, then speak out loud. The AI coach listens to your voice, responds naturally by speech, and corrects your grammar, word choice, and pronunciation in real time. After the session you receive strengths and improvement priorities.",
    },
    {
      q: "Do I need special equipment to practice?",
      a: "No. You just need a computer or phone with a modern browser (Chrome or Edge recommended) and a microphone. The microphone is used only inside the practice session and your practice data stays private.",
    },
    {
      q: "Who is Cloop English for?",
      a: "It is built for professionals preparing for job interviews, learners who want to speak more fluently every day, non-native speakers working on grammar and pronunciation, and anyone who wants a private AI speaking coach.",
    },
    {
      q: "What practice tracks are available?",
      a: "There are five tracks: Practice for a Job Interview, Talk to People Every Day, Make Correct Sentences, Say Words Clearly (pronunciation), and Practice Anything You Want. Each track is split into short, focused chapters.",
    },
    {
      q: "Is it really free?",
      a: "Yes. Cloop English is currently in beta and free to use. Create your learner profile in under a minute and start practising.",
    },
    {
      q: "Is there a human tutor?",
      a: "Cloop English uses an AI tutor for instant, always-available feedback. If you prefer a human, our coaching team can guide how to get the most out of your tracks.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0e1612] text-slate-100 font-['Plus_Jakarta_Sans','Inter',system-ui,sans-serif]">
      {/* Top sticky tagline bar */}
      <div className="w-full bg-[#0a110e] py-2 px-4 text-center text-[10px] sm:text-xs text-[#768a7f] tracking-wide border-b border-[#18261e]">
        <span>AI Spoken English Practice • Real-Time Grammar Correction • Scenario Practice • Fluency Analytics</span>
      </div>

      {/* NAVBAR */}
      <header className="flex items-center justify-between px-4 md:px-10 py-3 md:py-4 bg-[#0a110e]/90 backdrop-blur-md border-b border-[#18261e]">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 cursor-pointer" aria-label="Cloop English — Home">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-black text-lg shadow-sm shrink-0">
            C.
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-white font-black text-xl md:text-2xl tracking-tight">Cloop</span>
            <span className="text-[10px] font-extrabold text-emerald-300 bg-emerald-950/80 border border-emerald-800/60 px-2 py-0.5 rounded uppercase tracking-wider">
              English
            </span>
          </div>
        </Link>

        {/* Beta pill */}
        <div className="flex items-center gap-1.5 md:gap-2 bg-[#16241c] border border-[#22362a] text-[#34d399] rounded-full px-3 md:px-4 py-1 text-xs md:text-sm font-bold shadow-xs whitespace-nowrap">
          <Sparkles className="w-3.5 h-3.5 text-[#34d399]" />
          <span>Beta – Free</span>
        </div>
      </header>

      {/* HERO */}
      <main className="flex flex-col items-center px-4 md:px-5 pt-6 md:pt-10 pb-10 md:pb-16">
        {/* Headline */}
        <section id="top" className="text-center max-w-2xl mb-6 md:mb-8 space-y-3">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white leading-tight tracking-tight">
            Master English Fluency with an <span className="text-[#34d399]">AI Voice-To-Voice Spoken Coach</span>
          </h1>
          <p className="text-xs sm:text-base text-[#8ea096] font-medium max-w-lg mx-auto leading-relaxed">
            Speak out loud, get instant grammar corrections, and practise real scenarios like job interviews —
            all with a voice-to-voice AI English tutor that listens and responds like a real conversation.
          </p>

          {/* Fluency Track Pills */}
          <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 pt-2 max-w-lg mx-auto" aria-label="English practice tracks">
            {fluencyTracks.map((track, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#14201a] border border-[#1e2f25] text-slate-200 rounded-full text-xs font-semibold shadow-xs"
              >
                {track.icon}
                {track.label}
              </span>
            ))}
          </div>
        </section>

        {/* Feature Badges */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 w-full max-w-3xl mb-8" aria-label="Key features">
          {features.map((f, i) => (
            <div
              key={i}
              className="bg-[#14201a] rounded-2xl p-4 flex flex-col gap-2 shadow-sm border border-[#1e2f25] hover:border-[#2b4234] transition-all"
            >
              <div className="w-9 h-9 rounded-xl bg-[#16271e] border border-[#233d2f] text-[#34d399] flex items-center justify-center shrink-0">
                {f.icon}
              </div>
              <h3 className="text-white font-bold text-sm leading-snug">{f.title}</h3>
              <p className="text-[#8ea096] text-xs leading-relaxed hidden sm:block">{f.desc}</p>
              <div className="flex flex-wrap gap-1 mt-auto pt-1">
                {f.tags.map((tag, j) => (
                  <span
                    key={j}
                    className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-[#101914] text-[#768a7f] border border-[#1e2f25]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* LOGIN & SIGNUP CARD */}
        <section className="w-full max-w-md bg-[#14201a] rounded-2xl sm:rounded-3xl shadow-2xl border border-[#1e2f25] px-5 sm:px-8 py-6 sm:py-8 space-y-6" aria-label="Access Cloop English">
          {/* Sign Up Section for New Users */}
          <div className="text-center space-y-2">
            <h2 className="text-base sm:text-lg font-black text-white">New to Cloop English?</h2>
            <p className="text-xs text-[#8ea096]">Create your learner profile in 1 minute</p>
            <Link
              to="/signup"
              className="w-full block py-3 bg-[#34d399] hover:bg-[#2ecc8f] text-[#063321] font-extrabold rounded-xl text-sm transition-all duration-200 shadow-md active:scale-95 cursor-pointer mt-1 text-center"
            >
              Start Learning Free
            </Link>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-[#1e2f25]" />
            <span className="text-[11px] text-[#62776d] uppercase font-bold tracking-wider">or sign in</span>
            <div className="flex-1 h-px bg-[#1e2f25]" />
          </div>

          {/* Sign In Section */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="guest-id" className="text-xs font-bold uppercase tracking-wider text-[#8ea096] block">
                User ID / Registered Email
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#62776d]" />
                <input
                  id="guest-id"
                  name="guest-id"
                  type="text"
                  value={guestId}
                  onChange={(e) => setGuestId(e.target.value)}
                  placeholder="e.g. GUEST-12345 or your email"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#1e2f25] bg-[#101914] text-sm text-white placeholder-[#62776d] focus:outline-none focus:border-[#34d399] focus:bg-[#121c17] transition font-medium"
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-950/40 border border-red-800/60 text-red-400 text-xs p-3 rounded-xl flex items-center gap-2 font-medium">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              id="login-btn"
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-white hover:bg-emerald-50 text-emerald-950 font-extrabold rounded-xl text-sm transition-all duration-200 shadow-sm active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? "Redirecting…" : "Continue Learning"}
            </button>
          </form>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="mt-12 sm:mt-16 w-full max-w-3xl space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-white">How Voice-To-Voice English Practice Works</h2>
            <p className="text-sm text-[#8ea096] max-w-xl mx-auto">
              Cloop English turns every practice session into a real spoken conversation — no typing required.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {howItWorks.map((step, i) => (
              <div key={i} className="bg-[#14201a] rounded-2xl p-5 border border-[#1e2f25] space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#34d399] text-[#063321] text-xs font-black flex items-center justify-center">{i + 1}</span>
                  <h3 className="text-white font-bold text-sm">{step.title}</h3>
                </div>
                <p className="text-[#8ea096] text-xs leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* TRACKS */}
        <section id="practice-tracks" className="mt-12 sm:mt-16 w-full max-w-3xl space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-white">Five Focused English Speaking Tracks</h2>
            <p className="text-sm text-[#8ea096] max-w-xl mx-auto">
              Every track is split into short guided chapters of about 7–10 minutes, so you can practise speaking a little every day.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#14201a] rounded-2xl p-5 border border-[#1e2f25] space-y-2">
              <h3 className="text-white font-bold text-sm">Practice for a Job Interview</h3>
              <p className="text-[#8ea096] text-xs leading-relaxed">
                From self-introduction to tricky questions, STAR stories, and finishing with confidence. Perfect for interview English.
              </p>
            </div>
            <div className="bg-[#14201a] rounded-2xl p-5 border border-[#1e2f25] space-y-2">
              <h3 className="text-white font-bold text-sm">Talk to People Every Day</h3>
              <p className="text-[#8ea096] text-xs leading-relaxed">
                Greetings, small talk, meeting new people, opinions, and casual conversations that make daily English feel natural.
              </p>
            </div>
            <div className="bg-[#14201a] rounded-2xl p-5 border border-[#1e2f25] space-y-2">
              <h3 className="text-white font-bold text-sm">Make Correct Sentences</h3>
              <p className="text-[#8ea096] text-xs leading-relaxed">
                Fix common grammar mistakes in real speech — articles, tenses, questions, prepositions, and sentence structure.
              </p>
            </div>
            <div className="bg-[#14201a] rounded-2xl p-5 border border-[#1e2f25] space-y-2">
              <h3 className="text-white font-bold text-sm">Say Words Clearly</h3>
              <p className="text-[#8ea096] text-xs leading-relaxed">
                Pronunciation drills for sounds, word stress, sentence stress, and intonation so people understand you easily.
              </p>
            </div>
            <div className="bg-[#14201a] rounded-2xl p-5 border border-[#1e2f25] space-y-2">
              <h3 className="text-white font-bold text-sm">Practice Anything You Want</h3>
              <p className="text-[#8ea096] text-xs leading-relaxed">
                Tell Cloop what you want to practise — a presentation, a meeting, a speech, or any real conversation you are facing.
              </p>
            </div>
            <div className="bg-[#14201a] rounded-2xl p-5 border border-[#1e2f25] space-y-2">
              <h3 className="text-white font-bold text-sm">Chat &amp; Grammar Help</h3>
              <p className="text-[#8ea096] text-xs leading-relaxed">
                Need a quick answer on grammar or a sentence? Message the AI English tutor anytime for instant help.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mt-12 sm:mt-16 w-full max-w-3xl space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-white">English Speaking Practice FAQs</h2>
            <p className="text-sm text-[#8ea096]">Everything you need to know before you start speaking with Cloop English.</p>
          </div>
          <div className="space-y-3">
            {faqs.map((item, i) => (
              <details key={i} className="group bg-[#14201a] rounded-2xl border border-[#1e2f25] px-5 py-4 open:border-[#2b4234]">
                <summary className="flex items-center justify-between cursor-pointer text-white font-bold text-sm list-none">
                  {item.q}
                  <span className="text-[#34d399] group-open:rotate-45 transition-transform text-base leading-none">+</span>
                </summary>
                <p className="text-[#8ea096] text-xs leading-relaxed mt-3">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-12 sm:mt-16 flex flex-col items-center gap-2 text-center">
          <p className="text-[#8ea096] text-xs">
            Official platform:{" "}
            <a
              href="https://english.cloopapp.com"
              className="text-[#34d399] font-bold hover:underline"
            >
              english.cloopapp.com
            </a>
          </p>
          <nav className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] text-[#62776d] mt-1" aria-label="Footer">
            <a href="#how-it-works" className="hover:text-[#34d399]">How it works</a>
            <a href="#practice-tracks" className="hover:text-[#34d399]">Practice tracks</a>
            <a href="#faq" className="hover:text-[#34d399]">FAQ</a>
            <Link to="/signup" className="hover:text-[#34d399]">Sign up</Link>
          </nav>
          <p className="flex items-center gap-1.5 text-[#62776d] text-[11px]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#34d399]" />
            Built by Cloop. All rights reserved.
          </p>
        </footer>
      </main>
    </div>
  );
};