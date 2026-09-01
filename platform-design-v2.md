# Spoken English Fluency Platform — Design Document

**Audience:** First-generation English speakers in India
**Engine:** Google Gemini 3.1 Flash Live — sole vendor, native audio-to-audio
**Version:** 2.0 — August 2026

---

## Part 0 — What is wrong with the current build

Read this first. The rest is the fix.

### 0.1 Pronunciation is being scored from a transcript. It cannot be.

The dashboard shows **Pronunciation 57 / Phonetics & Stress**, and the improvement panel says *"Pronunciation assessment limited due to transcript-only analysis."*

Two separate failures:

1. **A technical limitation message is leaking into the user-facing report.** Users should never see the words "transcript-only analysis."
2. **The score is not measuring pronunciation.** A speech-to-text transcript is produced by a system whose entire job is to normalise accent variation away. If a learner says *"I sink so,"* good STT returns *"I think so."* The error you most need to catch is the exact error the transcript destroys.

This matters more for your audience than any other. Mother-tongue influence, `/θ/`→`/t/`, `/v/`↔`/w/`, and word stress are *the* problems first-generation speakers have.

**The fix is architectural, and it is the reason this version drops the STT pipeline entirely.** Gemini 3.1 Flash Live is audio-to-audio. It hears the raw waveform. It never sees a normalised transcript. Every pronunciation error in this document is caught by the model listening, not by parsing text.

### 0.2 "57 / 100 — Developing" is a retention killer for this audience

A first-generation English speaker already carries shame about their English. That is the emotional starting condition of your entire market. The first thing your product does after they finish is show them a large **57**, a half-empty ring, and the word **Developing** — then nine more things to absorb, in English, from someone who just told you they struggle with English.

A learner who scores 57 on session one and 59 on session two sees "still Developing." They churn. The number is technically honest and behaviourally wrong.

### 0.3 The report is written in the language the user is trying to learn

*"Responses tend to be brief — more elaboration would demonstrate proficiency."*

"Elaboration." "Demonstrate proficiency." This sentence is harder than anything the learner said during the session.

### 0.4 Eight dimensions is four too many at the top level

Several overlap (Grammar vs. Sentence Construction; Coherence vs. Conversational). A learner cannot act on eight numbers. Four learner-facing areas, with the full error list beneath them.

### 0.5 Minor but real

- **Contrast.** Orange text on orange background at low opacity. Much of this audience is on a ₹10,000 phone, outdoors, in daylight.
- **"Complete Assessment," "Examiner," "Verified AI Assessment."** Exam framing. Tests are what this audience is afraid of.
- **"Question 0"** is a visible off-by-one bug.

---

## Part 1 — Design principles

| # | Principle | In practice |
|---|---|---|
| 1 | **One vendor, native audio** | Gemini 3.1 Flash Live end to end. No STT layer, no phoneme API, no TTS. The model hears the learner directly. |
| 2 | **Voice in, voice out** | Every instruction and every piece of feedback is spoken. Text is a subtitle, never the only channel. |
| 3 | **Practice, not exam** | No examiner, no assessment, no red. |
| 4 | **One correction per turn, full list at the end** | The session stays gentle. The dashboard is complete. |
| 5 | **Count and trend, never fake accuracy** | "You said this 4 times, down from 9" — not "Pronunciation 57%." |
| 6 | **Rank by cost to the learner** | The full error list is ordered by what actually stops people understanding them. |
| 7 | **First language is an asset** | Instructions and feedback in Hindi/Marathi/Tamil/Telugu/Bengali. English for the practice itself. |
| 8 | **The learner talks more than the tutor** | Pedagogically correct and 3.6× cheaper. See Part 7. |

---

## Part 2 — Information architecture

```
HOME
 ├── Continue where you left off        [1 tap to resume]
 ├── Practice for a Job Interview       ← Track 1
 ├── Talk to People Every Day           ← Track 2
 ├── Make Correct Sentences             ← Track 3
 ├── Say Words Clearly                  ← Track 4
 ├── Practice Anything You Want         ← Custom prompt
 └── My Mistakes                        ← the error dashboard, always reachable
```

Six tiles. Each has an icon, a name in the learner's language, and a 🔊 button that reads it aloud.

---

## Part 3 — The four tracks

Tracks are **speaking missions**, not reading lessons. Each chapter is a 6–8 minute live voice session.

### Track 1 — Practice for a Job Interview

**A. General interview skills**

| Ch | Learner-facing name | What the tutor does |
|---|---|---|
| 1 | Getting ready | Asks about the job they're applying for; practises saying the company and role name aloud |
| 2 | Telling them about yourself | Drills a 4-line self-introduction until smooth |
| 3 | The questions everyone asks | Why this job · strengths · weaknesses · where do you see yourself |
| 4 | Talking about what you've done | Builds one STAR story from their real life, repeats it 3× |
| 5 | When you don't know the answer | "Could you repeat that?" · "I'm not sure, but…" · explaining gaps |
| 6 | Finishing well | Closing lines · asking a question back · thank-you message |

**B. Practice for a specific job** — the differentiator

The learner picks a stream, then a role. The tutor *becomes* an interviewer for that role.

| Stream | Fresher roles |
|---|---|
| **B.Com / Commerce** | Accounts assistant · Billing executive · Tally operator · Bank clerk / PO · Audit assistant · Insurance advisor |
| **BA / Arts** | BPO voice process · Customer support executive · Data entry operator · HR recruiter · Content / social media executive · Teaching assistant |
| **B.Sc** | Lab technician · Medical representative (MR) · QA / production trainee · Hospital front desk |
| **B.Tech / BCA / Diploma** | IT helpdesk / desktop support · Software trainee · Testing trainee · Field service engineer · Network technician |
| **Retail & Sales** | Retail store associate · Telecom / FMCG sales executive · Field sales executive · Real estate sales |
| **Hotel Management** | Front office associate · F&B service steward · Housekeeping supervisor |
| **Nursing & Allied Health** | Staff nurse · Ward assistant · Pharmacy assistant |
| **Banking & NBFC** | Relationship manager · Loan officer · Collections executive · Teller |
| **Logistics & Operations** | Warehouse executive · Last-mile / delivery supervisor · Dispatch coordinator |
| **Aviation & Travel** | Airport ground staff · Cabin crew · Travel desk executive |
| **Beauty & Wellness** | Salon consultant · Gym / fitness trainer |

Each role carries: 12–15 real interview questions, 20–30 role-specific words to practise (which double as **pronunciation targets** — see Part 6), the interviewer's typical tone, and the two or three questions that trip freshers up in that role.

A BPO hiring manager sounds nothing like a hospital matron. That difference is the product.

### Track 2 — Talk to People Every Day

| Ch | Name | Missions |
|---|---|---|
| 1 | Saying hello | Greet a neighbour · Ask how someone is · End a chat politely |
| 2 | Talking with friends | Make a plan · Invite someone · Say no politely |
| 3 | At home | Talk about your day · Ask elders respectfully · Say how you feel |
| 4 | Meeting new people | Introduce yourself at a function · Small talk · Give a compliment |
| 5 | At work, not about work | Lunch break chat · Weekend talk · Festival wishes |
| 6 | Saying what you think | Give an opinion · Disagree politely · Apologise · Fix a misunderstanding |

### Track 3 — Make Correct Sentences

Grammar, never as rules. The tutor never says "present continuous." It says: *"You said 'I am liking it.' We say 'I like it.' Say it with me."*

| Ch | Name | Errors this chapter hunts |
|---|---|---|
| 1 | Building a sentence | Missing articles · subject–verb order · plurals |
| 2 | Talking about now | *is liking / am having* · he go → he goes |
| 3 | Before and later | Past tense endings · irregular verbs · will vs. going to |
| 4 | Asking questions | do/does/did · Wh- word order · negatives |
| 5 | Joining your ideas | in/on/at · because/so/but · word order |
| 6 | Longer sentences | Modals · comparatives · Indian-English fixes (*prepone*, *revert*, *doing the needful*) |

### Track 4 — Say Words Clearly

Now fully deliverable on Gemini Live, because the model hears audio. See Part 6 for what it can and cannot claim.

| Ch | Name | Target |
|---|---|---|
| 1 | The sounds of English | Long vs. short vowels; sounds absent from most Indian languages |
| 2 | The hard sounds | `th` · `v`/`w` · `z`/`j` · `p`/`f` · silent letters |
| 3 | Which part of the word is loud | Two-syllable stress (PREsent / preSENT), longer words |
| 4 | Which word in the sentence is loud | Sentence stress, weak forms, linking |
| 5 | Going up and going down | Question vs. statement intonation; polite vs. rude |
| 6 | Speaking so people understand | Pace, clarity, reducing MTI, self-recording |

### Track 5 — Practice Anything You Want

```
What do you want to practise today?
Speak or type it. Example: "I have a visa interview next week."
                     [ 🎤 ]
```

Voice input is the default — the learner can say the topic in Hindi or Tamil. The tutor confirms in English: *"Okay — a visa interview. I'll be the visa officer. Ready?"*

Free input routes into one of four session shapes: **role-play**, **Q&A drill**, **explain-a-topic**, or **guided conversation**. Anything unclassifiable defaults to guided conversation.

---

## Part 4 — The live session

### 4.1 Before

```
┌─────────────────────────────────┐
│  Practising: Telling them        │
│  about yourself                  │
│                                  │
│  About 7 minutes                 │
│  Ravi will ask, you answer       │
│                                  │
│  🔊 [Hear this in Hindi]         │
│                                  │
│      ●  Start talking            │
└─────────────────────────────────┘
```

A named tutor with a warm Indian-English voice — Ravi, Meera, Anjali. Not "Eva, EXAMINER."

### 4.2 During

The screen shows almost nothing, on purpose. A learner watching a timer is not listening.

```
┌─────────────────────────────────┐
│         ◉  Ravi is listening     │
│                                  │
│      ▁▃▅▇▅▃▁  (your voice)       │
│                                  │
│  "I completed my B.Com from      │
│   Mumbai University..."          │  ← optional subtitle
│                                  │
│         ⏸  Pause    ✓  Finish    │
└─────────────────────────────────┘
```

Removed: the timer, the question counter, and *"Eva is evaluating in real time"* — that sentence manufactures exam anxiety and serves no purpose.

### 4.3 The correction loop

This is the product.

```
Ravi:     "Tell me about your education."
Learner:  "I am completing my B.Com in 2024."
Ravi:     "Almost! You finished already, so — 'I completed my B.Com in 2024.'
           Say it."
Learner:  "I completed my B.Com in 2024."
Ravi:     "Perfect. Now — which subject did you enjoy most?"
```

Rules:

- **One correction spoken per turn.** Never two.
- **Model first, then ask for the repeat.** Never "that's wrong" without immediately supplying the right version.
- **Two attempts maximum.** Then *"we'll come back to this one"* and move on. Log it. A third drill is where learners quit.
- **Let small errors pass — but log every one.** This is the key split: the tutor is gentle out loud and exhaustive in the background. Correction rate stays low; capture rate stays at 100%.
- **Tutor turns are 1–2 sentences.** Hard cap.

---

## Part 5 — The dashboard

### 5.1 First screen — no score

```
┌───────────────────────────────────────────┐
│   You spoke for 6 minutes today.           │
│   That's 2 minutes more than last time.    │
│                                            │
│   ▁▂▃▃▄▅   ← last 6 sessions               │
│                                            │
│   🔊 Hear how you did                      │
└───────────────────────────────────────────┘
```

### 5.2 The four areas

| Area | Learner-facing question | Levels |
|---|---|---|
| **Speaking clearly** | Can people understand your words? | Getting started → Coming along → Mostly clear → Clear |
| **Speaking smoothly** | Do you stop and search for words? | " |
| **Speaking correctly** | Are your sentences right? | " |
| **Saying enough** | Do you give full answers? | " |

Sentence Construction folds into *Speaking correctly*. Comprehension, Coherence and Conversational become one hidden internal metric, surfaced only when badly out of line.

Each area expands into the errors that produced it.

### 5.3 The paragraph

Spoken aloud in the tutor's voice, shown as text, available in the learner's first language.

**Rules:** start with something specific they did well · name **one** thing to work on with their own example · end with the concrete next step · second person, short sentences · 60–90 words · never use *elaboration, proficiency, articulation, coherence, demonstrate, utilize.*

**Good:**

> Today you answered every question, and you didn't stop even when the question was hard. That is the most important thing. Your sentences were clear.
>
> One thing to fix: you said "I am having" a few times. In English we say "I have." You got it right the second time, so you already know it — it just needs practice.
>
> Next, try Chapter 4. You'll build one story about your last job and tell it three times.

**Do not ship:**

> Responses tend to be brief — more elaboration would demonstrate proficiency. Pronunciation assessment limited due to transcript-only analysis.

---

## Part 5A — The error list

Everything Gemini heard, listed. This is the section you asked for, and it is the heart of the dashboard.

### 5A.1 The tension, and how it is resolved

"Show every error" and "don't overwhelm a nervous beginner" pull against each other. A learner who finishes a 7-minute session and sees 23 red items will not come back.

Resolution: **the list is complete, but it is ranked and tiered.** Nothing is hidden; nothing is dumped either.

```
┌─────────────────────────────────────────────────┐
│  What I heard today                    23 things │
│                                                  │
│  ▸ Fix these first                          3   │  ← always open
│  ▸ These sound a bit off                    7   │  ← collapsed
│  ▸ Small things                            13   │  ← collapsed
│                                                  │
│  🔊 Hear the top three                          │
└─────────────────────────────────────────────────┘
```

Three tiers, defined by **cost to the learner**, not by grammatical category:

| Tier | Definition | Shown |
|---|---|---|
| **Fix these first** | Stops people understanding you, or would cost you the interview | Open by default, max 3 |
| **These sound a bit off** | Understandable but marks you as a non-native speaker | Collapsed |
| **Small things** | Native speakers make these too | Collapsed, no colour |

The tier count is always visible so nothing feels concealed.

### 5A.2 What one error looks like, expanded

```
┌─────────────────────────────────────────────────┐
│  You said "sink" — the word is "think"           │
│                                                  │
│  🔊 How you said it     🔊 How to say it         │
│                                                  │
│  You did this 4 times today                      │
│  Last month: 9 times  ▁▃▅▇  getting better       │
│                                                  │
│  Why it matters:                                 │
│  People may hear a different word. "I think"      │
│  and "I sink" mean different things.             │
│                                                  │
│  Put your tongue between your teeth and           │
│  blow air. Try: think, three, thank you.          │
│                                                  │
│  [ Practise this sound → ]                       │
└─────────────────────────────────────────────────┘
```

Five things every error card carries:

1. **Their own audio, played back.** The single most convincing feedback that exists. You have the session audio; use it.
2. **The correct version, spoken** in the tutor's voice.
3. **Count today, and trend across sessions.** Not a percentage — a count. This is the honest unit (Part 6.2).
4. **Why it matters, in plain words.** Consequence, not grammar terminology.
5. **A one-tap drill** that starts a 60-second Gemini Live micro-session on that single error.

### 5A.3 The error taxonomy

Ten types, every one detectable by a model that hears raw audio.

| # | Type | Example | Tier default |
|---|---|---|---|
| 1 | **Sound swap** | *sink* → *think* · *wery* → *very* · *jero* → *zero* | Fix first |
| 2 | **Word stress** | *PREsent* vs *preSENT* · *deVElopment* vs *deVELopment* | Sounds off |
| 3 | **Grammar** | *I am having two years experience* | Fix first |
| 4 | **Wrong word** | *I did my graduation* → *I graduated* | Sounds off |
| 5 | **Sentence shape** | *Why you are calling?* → *Why are you calling?* | Fix first |
| 6 | **Hesitation** | Long pauses, *umm*, restarts, *actually actually* | Sounds off |
| 7 | **Speed** | Too fast to follow, or too slow to sound confident | Sounds off |
| 8 | **Too short** | One-word answers where three sentences were needed | Fix first |
| 9 | **Indian English** | *prepone* · *revert back* · *doing the needful* · *out of station* | Small things |
| 10 | **Too quiet / unclear** | Trailing off, mumbling sentence endings | Fix first |

Types 1, 2, 6, 7 and 10 are **audio-only** — they exist nowhere in a transcript. They are the reason this architecture works and the previous one did not.

### 5A.4 Ranking

Order within a tier is by:

```
priority = frequency_today
         × severity_weight        (blocks understanding = 3, marks non-native = 2, minor = 1)
         × persistence            (appeared in N of last 5 sessions)
         × track_relevance        (is this the current chapter's target?)
```

An error made once is not more important than an error made nine times, and an error that has survived five sessions is the one worth attacking.

### 5A.5 "My Mistakes" — the cumulative view

Reachable from home at any time. This is what makes someone renew: it is a personal record, not a score.

```
┌─────────────────────────────────────────────────┐
│  My Mistakes                                     │
│                                                  │
│  SOUNDS                                          │
│    th  (think, three)   ●●○○○   4× this week     │
│                                  ▇▅▃▂  improving │
│    v/w (very, west)     ●●●○○   1× this week     │
│                                  ▃▂▁▁  nearly    │
│    z   (zero, zoo)      ●●●●○   0× this week ✓   │
│                                                  │
│  SENTENCES                                       │
│    "I am having" → "I have"     6× this week     │
│    Missing "the"/"a"            11× this week    │
│    Past tense endings           3× this week     │
│                                                  │
│  SPEAKING                                        │
│    Long pauses                  down from 12 → 5 │
│    One-word answers             down from 8 → 2  │
│                                                  │
│  🔊 Hear my top three     [ Practise all → ]    │
└─────────────────────────────────────────────────┘
```

The dots are a **five-step confidence ladder**, not a percentage. What drives them is described in Part 6.2.

### 5A.6 Retiring an error

An error moves to a **Fixed** list after three consecutive sessions with zero occurrences, and the learner is told:

> *"You haven't said 'I am having' in three sessions. That one's fixed."*

The Fixed list is permanent and always visible. For a learner who has been told their English is bad their whole life, a growing list of things they have *beaten* is worth more than any score you could show them.

---

## Part 6 — Pronunciation on Gemini alone

### 6.1 What the architecture buys you

Gemini 3.1 Flash Live is documented as an audio-to-audio model with **acoustic nuance detection**. It receives the waveform. There is no transcript step in which *sink* silently becomes *think*.

Practically, this means the model can be asked:

> The learner just said the word "think." Did they produce the `/θ/` sound, or substitute `/t/`, `/s/`, or `/d/`? Also judge word stress and hesitation. Report via `log_error`.

That is a qualitative judgement from audio — which is exactly what a human teacher makes, and it is enough to run the entire correction loop and populate the entire error dashboard.

### 6.2 What you must not claim

You cannot honestly print **"Pronunciation: 57%"** or **"/θ/ accuracy: 31%"**. Those are outputs of a forced-alignment acoustic scorer, not of a language model listening. A number like that implies a measurement you did not make.

**What you show instead, and why it is better:**

| Don't show | Show |
|---|---|
| `/θ/ accuracy: 31%` | *"You said 'sink' for 'think' — 4 times today, 9 times last month"* |
| `Pronunciation: 57/100` | *"3 sounds people find hard to understand"* |
| `Word stress: 64%` | *"You stressed the wrong part in: PREsent, deVElopment"* |

Counts and trends are honest, defensible, and more actionable than any percentage. A learner cannot do anything with 31%. They can do something with *"you said it wrong four times, here are the four."*

The five-dot ladder in "My Mistakes" is driven by **error frequency per minute of speech over the last five sessions**, not by an accuracy model. Document this internally so nobody is tempted to relabel it as accuracy later.

### 6.3 Making detection reliable

Three techniques, in order of value:

**1. Seed target words into the session.** Every chapter and every job role carries a list of words that contain its target sounds. The tutor steers questions so those words come up naturally. A BPO role config makes the candidate say *"customer," "shift," "resolve," "escalate."* A B.Com config makes them say *"invoice," "verify," "three," "thousand."* You get repeated observations of the same phonemes instead of hoping the sound appears.

**2. Ask for a judgement on a known target.** Detection is far more reliable when the model knows what word was expected. "Did they produce `/θ/` in *think*?" is a much easier question than "find all mispronunciations."

**3. Confidence-gate the display.** `log_error` carries a confidence field. Only `high` confidence pronunciation errors enter *Fix these first*. `medium` goes to *Sounds a bit off*. `low` is logged for your analytics but never shown. A wrong pronunciation correction damages trust badly — this audience will believe you over themselves.

### 6.4 The Phase 1 experiment

Before building Track 4, record 20 real learners producing deliberate `/θ/`→`/t/`, `/v/`↔`/w/`, `/z/`→`/j/` and stress errors. Give Gemini Live the audio and the expected word, and measure precision and recall.

- **High precision, decent recall** → ship as designed.
- **Poor precision** → keep the drills, drop the specific-sound claims, report only what the tutor corrected live.

Run this in week 3, not month 6. It determines whether Track 4 is a feature or a marketing claim.

---

## Part 7 — Cost model

Verified against Google's published pricing for `gemini-3.1-flash-live-preview`:

| | Rate |
|---|---|
| Audio input | $3.00 / 1M tokens — **$0.005/min** |
| Audio output | $12.00 / 1M tokens — **$0.018/min** |
| Text output (tool calls, JSON) | **$4.50 / 1M tokens** |
| Text input | $0.75 / 1M tokens |

**Output audio costs 3.6× input audio.** The tutor talking is the expensive side, not the learner.

### Per session — 7 minutes, learner speaks 70%

| | Minutes | Cost |
|---|---|---|
| Audio input (mic open throughout) | 7.0 | $0.035 |
| Audio output (tutor 30%) | 2.1 | $0.038 |
| `log_error` tool calls (~25 × 60 tokens, text) | — | ~$0.007 |
| **Total** | | **$0.080 ≈ ₹7.6** |

### Per user per month

| Usage | Cost |
|---|---|
| 20 sessions (~2.3 hrs) | **₹152** |
| 40 sessions (~4.7 hrs) | **₹304** |
| 10 hours | **₹595 – ₹1,007** (depending on tutor talk share) |

Dropping the second vendor removes the single largest and most volatile line item. Costs are now **entirely** a function of two things you control in the prompt: session length, and how much the tutor talks.

### Five design consequences that follow directly from the pricing

1. **Cap tutor turns at 1–2 sentences.** A lecturing tutor is worse teaching *and* ~50% more expensive. These align — exploit it.
2. **Gate the uplink during tutor playback**, if you can live without barge-in. You are otherwise paying to stream silence.
3. **Log errors as text, not speech.** Text output is $4.50/1M against audio at $12.00/1M. The entire error dashboard costs under a paisa per session to populate.
4. **Consolidate after the session with the cheap text model.** Send the session's logged errors to `gemini-3.1-flash-lite` ($0.25/1M in, $1.50/1M out) to dedupe, rank and write the paragraph. Adds roughly ₹0.10 per session. Note the limitation: this pass sees text only, so **pronunciation errors must come from the live pass** — the consolidator can reorganise them but cannot find new ones.
5. **Sell sessions, not minutes.** "20 practice sessions a month" is understandable to this audience and caps your exposure. Unlimited minutes is not survivable at any price this market will pay.

---

## Part 8 — Session configuration

Every session assembles from four layers:

```
LAYER 1  Tutor persona      voice, name, warmth, pace
LAYER 2  Session shape      interview / conversation / drill / role-play
LAYER 3  Topic content      questions, vocabulary, pronunciation targets
LAYER 4  Learner profile    level, open errors, first language, history
```

### System instruction skeleton

```
You are {tutor_name}, a warm and patient English speaking coach in India.
The learner's first language is {L1}. Their English level is {level}.

Your job is to make them TALK. You speak as little as possible.

HARD RULES
- Your turns are 1-2 sentences. Never longer.
- Ask a question, then stop and listen.
- Correct at most ONE error per turn, out loud.
- To correct: say the right version, then ask them to repeat it.
- If they get it wrong twice, say "we'll come back to that" and move on.
- Never use grammar terms. Not "past tense", not "article", not "preposition".
- Never mention scores, levels, or assessment during the session.
- If they go silent for 4 seconds, ask an easier version of the question.
- If they answer in {L1}, gently ask them to try in English, and help them start.

LISTENING (this is separate from correcting)
You hear raw audio, not a transcript. Listen for ALL of these, and log every
one via log_error even when you do not correct it out loud:
  - sound swaps: th/t, th/s, v/w, z/j, p/f, and vowel length
  - word stress on the wrong syllable
  - grammar and sentence order
  - wrong word choice, including Indian-English usage
  - hesitation, filler words, restarts
  - speaking too fast, too slow, too quietly, or trailing off
  - answers that are too short for the question

Set confidence honestly. Use "high" only when you clearly heard it.

THIS SESSION
Shape: {session_shape}
Topic: {topic}
Pronunciation target words to steer toward: {target_words}
Target errors for this chapter: {target_errors}
Open errors from past sessions: {profile_errors}

Call session_complete when finished.
```

### `log_error` schema

```json
{
  "name": "log_error",
  "parameters": {
    "type": "sound_swap | word_stress | grammar | word_choice |
             sentence_shape | hesitation | speed | too_short |
             indian_english | unclear",
    "said": "what the learner actually said",
    "correct": "the correct version",
    "target_word": "think",
    "detail": "produced /s/ in place of /θ/",
    "severity": "blocks_understanding | sounds_non_native | minor",
    "confidence": "high | medium | low",
    "corrected_aloud": true,
    "learner_repeated_correctly": true,
    "audio_offset_ms": 84200
  }
}
```

`audio_offset_ms` is what powers the "🔊 How you said it" playback on every error card. Store the session audio; it is the most persuasive feedback you have.

`session_complete` returns aggregate facts — minutes spoken, words spoken, questions answered, longest unbroken turn — which feed the first dashboard screen.

---

## Part 9 — What comes next

Three cards, always. Never more.

```
┌──────────────────────────────────────────────────┐
│  What next?                                       │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐│
│  │ Do this     │ │ Next        │ │ Fix your    ││
│  │ again       │ │ chapter     │ │ top mistake ││
│  │             │ │             │ │             ││
│  │ You got 3   │ │ Talking     │ │ The "th"    ││
│  │ of 5 right  │ │ about what  │ │ sound —     ││
│  │             │ │ you've done │ │ 4 times     ││
│  └─────────────┘ └─────────────┘ └─────────────┘│
└──────────────────────────────────────────────────┘
```

**Card 1 — Repeat.** Only if they struggled. Framed as a choice.
**Card 2 — Next chapter.** The default path.
**Card 3 — Fix your top mistake.** Driven by the ranked error list. Four `I am having` errors in an interview session sends them to the Track 3 chapter that drills it; four `th` errors send them to Track 4 Chapter 2.

Card 3 is the mechanism that makes four tracks one product instead of four. It is also the reason the error taxonomy must map cleanly onto chapters — build that mapping table before you build the dashboard.

---

## Part 10 — Visual direction

| | Current | Change to |
|---|---|---|
| Background | Saturated orange, full bleed | Off-white or very light warm grey |
| Accent | Orange on orange | One warm accent, used sparingly |
| Error colours | Red/warning icons | Neutral. Tier by position and weight, not by red. |
| Text contrast | Low-opacity white on orange | Minimum 7:1 — assume ₹10,000 Android in daylight |
| Type size | Small | 18px body minimum; 22px for anything spoken aloud |
| UI language | English only | Learner's language, English toggle |
| Tone words | Examiner, Assessment, Verified | Practice, Session, Coach |

Every screen with text carries a 🔊 button. Assume some learners will not read the screen at all.

---

## Part 11 — Build order

| Phase | Weeks | Ship |
|---|---|---|
| **1 — Voice loop** | 1–3 | Gemini Live connected. One track (Interview Prep, general). Correction loop working. `log_error` firing. No dashboard yet. Test on 10 real learners. **Run the Part 6.4 pronunciation experiment in week 3.** |
| **2 — Error dashboard** | 4–7 | Three-tier ranked list · error cards with own-audio playback · "My Mistakes" cumulative view · spoken paragraph · three next-step cards. |
| **3 — Breadth** | 8–11 | Tracks 2 and 3. Role configs for the top 10 fresher roles. Custom prompt box. |
| **4 — Pronunciation track** | 12–14 | Track 4, scoped by what the week-3 experiment showed is reliably detectable. Target-word seeding. One-tap sound drills. |
| **5 — Language & polish** | 15–18 | Hindi first, then Marathi/Tamil/Telugu/Bengali. Contrast fixes. Offline-tolerant session resume. |

---

## Open questions

1. **Does the tutor ever speak the learner's first language mid-session?** Recommendation: only to unblock someone stuck, never as default. Worth testing — the shame barrier may be higher than the pedagogy suggests.
2. **How many errors before the list demoralises?** 23 items with three open is a guess. Instrument it. If people stop opening the dashboard, the tiering is wrong.
3. **What happens on a bad network?** A dropped Live session mid-answer is the worst possible failure for a nervous learner. Needs graceful resume.
4. **Own-audio playback may backfire.** Hearing yourself is the most convincing feedback and possibly the most discouraging. Ship it behind a tap, never autoplay, and watch whether people use it.
5. **Institutional sales.** At ₹150–300 per user per month in Gemini costs, a ₹200 consumer plan is thin. Colleges and BPO training centres pay per seat and have budget — and a trainer needs a cohort view of the error dashboard, which is a different build.
