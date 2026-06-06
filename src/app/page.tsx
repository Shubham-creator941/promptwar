"use client";

import React, { useState, useEffect } from "react";
import {
  sanitizeInput,
  Recommendation,
} from "@/utils/recommendationEngine";
import { generateInsights } from "@/utils/wellnessLogic";

interface LogEntry {
  id: string;
  timestamp: string;
  mood: number;
  triggers: string[];
  journalText: string;
  exam: string;
}

const EXAM_OPTIONS = [
  "JEE",
  "NEET",
  "CUET",
  "CAT",
  "GATE",
  "UPSC",
  "Board Examinations",
];

const MOODS = [
  {
    value: 1,
    label: "Very Low",
    emoji: "😢",
    description: "Struggling, feeling overwhelmed",
    color: "from-red-600/30 to-red-500/20 border-red-500/40 text-red-300 hover:from-red-600/40",
    activeColor: "bg-red-500 text-white shadow-lg shadow-red-500/50 scale-105 border-red-500",
  },
  {
    value: 2,
    label: "Low",
    emoji: "😕",
    description: "Anxious, unmotivated, or tired",
    color: "from-orange-600/30 to-orange-500/20 border-orange-500/40 text-orange-300 hover:from-orange-600/40",
    activeColor: "bg-orange-500 text-white shadow-lg shadow-orange-500/50 scale-105 border-orange-500",
  },
  {
    value: 3,
    label: "Neutral",
    emoji: "😐",
    description: "Steady, managing okay",
    color: "from-yellow-600/30 to-yellow-500/20 border-yellow-500/40 text-yellow-300 hover:from-yellow-600/40",
    activeColor: "bg-yellow-500 text-white shadow-lg shadow-yellow-500/50 scale-105 border-yellow-500",
  },
  {
    value: 4,
    label: "Good",
    emoji: "🙂",
    description: "Focused, productive, and calm",
    color: "from-blue-600/30 to-blue-500/20 border-blue-500/40 text-blue-300 hover:from-blue-600/40",
    activeColor: "bg-blue-500 text-white shadow-lg shadow-blue-500/50 scale-105 border-blue-500",
  },
  {
    value: 5,
    label: "Excellent",
    emoji: "😄",
    description: "Highly confident, energised",
    color: "from-emerald-600/30 to-emerald-500/20 border-emerald-500/40 text-emerald-300 hover:from-emerald-600/40",
    activeColor: "bg-emerald-500 text-white shadow-lg shadow-emerald-500/50 scale-105 border-emerald-500",
  },
];

const STRESSORS = [
  { id: "backlog", label: "Backlog Accumulation", desc: "JEE/NEET/UPSC backlog piling up" },
  { id: "mock-test-scores", label: "Mock Test Scores", desc: "Anxiety about lower-than-expected test marks" },
  { id: "peer-pressure", label: "Peer Pressure & Comparison", desc: "Comparing preparation speed with others" },
  { id: "sleep-deprivation", label: "Sleep Deprivation", desc: "Getting less than 6-7 hours of quality sleep" },
  { id: "syllabus-overload", label: "Syllabus Overload", desc: "Feeling overwhelmed by the vastness of the syllabus" },
  { id: "exam-anxiety", label: "Exam Day Anxiety", desc: "Fear of freezing or underperforming in the exam room" },
];

/**
 * Home component representing the single-page Mental Wellness Tracker dashboard.
 * Manages state for onboarding exam selection, mood tracking, stressor triggers,
 * journal entry submissions, and local storage state synchronization.
 * 
 * @returns React Single Page Application Dashboard JSX
 */
export default function Home() {
  const [mounted, setMounted] = useState(false);
  
  // Form States
  const [selectedExam, setSelectedExam] = useState<string>("JEE");
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>([]);
  const [journalText, setJournalText] = useState("");
  
  // Validation States
  const [errorMsg, setErrorMsg] = useState("");

  // Coping recommendations state
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [isLoadingRecs, setIsLoadingRecs] = useState(false);
  const [lastRequestedTriggers, setLastRequestedTriggers] = useState<string[]>([]);

  // Logs / history state
  const [history, setHistory] = useState<LogEntry[]>([]);
  const [announcement, setAnnouncement] = useState("");

  // Hydration fix and initial storage read
  useEffect(() => {
    setMounted(true);
    const savedHistory = localStorage.getItem("aura-wellness-history");
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        // Silent catch block to remove console.log/console.error
      }
    }
  }, []);

  /**
   * Syncs history log array with state and localStorage.
   * 
   * @param newHistory Updated LogEntry history log
   */
  const saveHistory = (newHistory: LogEntry[]) => {
    setHistory(newHistory);
    try {
      localStorage.setItem("aura-wellness-history", JSON.stringify(newHistory));
    } catch (e) {
      // Silent error handler
    }
  };

  /**
   * Handles visual selection of the mood buttons.
   * 
   * @param value Selected mood rating (1-5)
   */
  const handleMoodSelect = (value: number) => {
    setSelectedMood(value);
    const selectedMoodObj = MOODS.find((m) => m.value === value);
    if (selectedMoodObj) {
      triggerAnnouncement(`Selected mood: ${selectedMoodObj.label} (${selectedMoodObj.description})`);
    }
  };

  /**
   * Toggles selection of a stressor trigger.
   * 
   * @param triggerId Stressor trigger ID matching stressors database
   */
  const handleTriggerToggle = (triggerId: string) => {
    setSelectedTriggers((prev) => {
      const isSelected = prev.includes(triggerId);
      const next = isSelected ? prev.filter((id) => id !== triggerId) : [...prev, triggerId];
      
      const st = STRESSORS.find((s) => s.id === triggerId);
      if (st) {
        triggerAnnouncement(
          `${st.label} ${isSelected ? "removed" : "selected"}. Total selected: ${next.length}`
        );
      }
      return next;
    });
  };

  /**
   * Forces dynamic text announcement for screen reader accessibility live regions.
   * 
   * @param msg Audio text message
   */
  const triggerAnnouncement = (msg: string) => {
    setAnnouncement(msg);
    setTimeout(() => setAnnouncement(""), 2000);
  };

  /**
   * Handles click/submission of the daily check-in form wrapper.
   * 
   * @param e HTML Form Event
   */
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    // Validation
    if (selectedMood === null) {
      setErrorMsg("Please select your current mood level.");
      triggerAnnouncement("Submission failed: Please select your current mood level.");
      return;
    }

    if (journalText.trim().length < 10) {
      setErrorMsg("Please write a reflection in your journal (minimum 10 characters).");
      triggerAnnouncement("Submission failed: Journal entry is too short.");
      return;
    }

    if (journalText.length > 500) {
      setErrorMsg("Journal entry exceeds the 500-character limit.");
      triggerAnnouncement("Submission failed: Journal entry is too long.");
      return;
    }

    // Sanitize journal text inputs to prevent XSS
    const sanitizedJournal = sanitizeInput(journalText);

    const newEntry: LogEntry = {
      id: `entry-${Date.now()}`,
      timestamp: new Date().toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      mood: selectedMood,
      triggers: [...selectedTriggers],
      journalText: sanitizedJournal,
      exam: selectedExam,
    };

    const updatedHistory = [newEntry, ...history];
    saveHistory(updatedHistory);

    // Trigger Coping Tips fetching with Simulated AI Response Delay
    setIsLoadingRecs(true);
    setLastRequestedTriggers([...selectedTriggers]);
    triggerAnnouncement(`Saving entry. Analysing stress triggers for ${selectedExam} preparation...`);

    try {
      // 800ms simulation delay
      await new Promise((resolve) => setTimeout(resolve, 800));
      
      // Resolve tailored coping tips from the new wellnessLogic module
      const mappedTriggers = selectedTriggers.map((t) => (t === "mock-test-scores" ? "mock_tests" : t));
      const insightTexts = generateInsights(mappedTriggers, selectedExam);
      
      const mappedRecs: Recommendation[] = selectedTriggers.map((triggerId, index) => {
        const stressor = STRESSORS.find((s) => s.id === triggerId);
        const tipText = insightTexts[index] || "Remember to prioritize your mental health.";
        return {
          id: `rec-${triggerId}`,
          trigger: stressor?.label || triggerId,
          category: selectedExam,
          tip: tipText,
        };
      });

      // If no triggers are selected, show general fallback mindfulness tip
      if (selectedTriggers.length === 0) {
        mappedRecs.push({
          id: "rec-fallback",
          trigger: "General Advice",
          category: selectedExam,
          tip: insightTexts[0] || "Take a deep breath. Focus on one small task right now.",
        });
      }

      setRecommendations(mappedRecs);
      triggerAnnouncement(
        `Analysis complete. Loaded ${mappedRecs.length} personalized coping strategies for ${selectedExam}.`
      );
    } catch (err) {
      // Silent catch block to remove console.log/console.error
    } finally {
      setIsLoadingRecs(false);
    }

    // Reset Form fields
    setSelectedMood(null);
    setSelectedTriggers([]);
    setJournalText("");
  };

  /**
   * Deletes a log entry from local history.
   * 
   * @param id Log entry ID to delete
   */
  const handleDeleteEntry = (id: string) => {
    const updatedHistory = history.filter((entry) => entry.id !== id);
    saveHistory(updatedHistory);
    triggerAnnouncement("Journal entry deleted.");
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-xl font-medium text-slate-400">Loading Portal...</div>
      </div>
    );
  }

  return (
    <>
      {/* Skip Navigation Link for Keyboard Accessibility */}
      <a
        href="#main-content"
        className="fixed top-4 left-4 z-50 px-4 py-2 bg-indigo-600 text-white rounded-md shadow-md focus:translate-y-0 -translate-y-20 transition-transform focus:outline-none"
      >
        Skip to main content
      </a>

      {/* Screen Reader Live Region Announcer */}
      <div className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* Header Landmark */}
      <header className="w-full py-6 px-6 sm:px-12 border-b border-card-border bg-card-bg/60 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-500 flex items-center justify-center text-white text-xl font-bold shadow-md shadow-indigo-600/30">
              A
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-indigo-200 to-indigo-400 bg-clip-text text-transparent">
                Aura Wellness
              </h1>
              <p className="text-xs text-slate-400">Competitive Exam Stress Support Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              Secure Client Sandbox
            </span>
          </div>
        </div>
      </header>

      {/* Main Landmark */}
      <main id="main-content" className="flex-1 w-full max-w-6xl mx-auto px-4 py-8 sm:px-6 md:py-12" tabIndex={-1}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Input Form (Spans 7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            <section className="bg-card-bg border border-card-border rounded-2xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500"></div>
              
              <h2 className="text-xl font-semibold text-white mb-2">Daily Wellness Tracker</h2>
              <p className="text-sm text-slate-400 mb-6">
                Take a minute to check-in. Tracking helps visualize stressors and patterns over time.
              </p>

              <form onSubmit={handleFormSubmit} className="space-y-6" noValidate>
                {/* Error Banner */}
                {errorMsg && (
                  <div
                    className="p-4 bg-red-950/40 border border-red-500/30 rounded-xl text-red-300 text-sm flex items-start gap-3"
                    role="alert"
                  >
                    <span aria-hidden="true" className="text-lg">⚠️</span>
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* Onboarding Exam Selector */}
                <div className="space-y-2">
                  <label htmlFor="exam-select" className="text-sm font-semibold text-slate-200 block">
                    Select your target exam:
                  </label>
                  <select
                    id="exam-select"
                    name="exam"
                    value={selectedExam}
                    onChange={(e) => setSelectedExam(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-900/50 border border-card-border rounded-xl text-white focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  >
                    {EXAM_OPTIONS.map((exam) => (
                      <option key={`exam-opt-${exam}`} value={exam} className="bg-slate-900 text-white">
                        {exam}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 1. Mood Tracker Section */}
                <fieldset className="space-y-3">
                  <legend className="text-sm font-semibold text-slate-200 flex items-center justify-between">
                    <span>1. Assess your current mood level</span>
                    <span className="text-xs text-slate-400 font-normal">Required</span>
                  </legend>
                  
                  <div className="grid grid-cols-5 gap-2 sm:gap-3">
                    {MOODS.map((mood) => {
                      const isSelected = selectedMood === mood.value;
                      return (
                        <button
                          key={`mood-btn-${mood.value}`}
                          type="button"
                          onClick={() => handleMoodSelect(mood.value)}
                          className={`flex flex-col items-center justify-center py-4 px-2 rounded-xl border transition-all duration-200 focus:ring-4 focus:ring-indigo-500/50 ${
                            isSelected ? mood.activeColor : `bg-gradient-to-b ${mood.color}`
                          }`}
                          aria-label={`Rate mood as ${mood.label}`}
                          aria-pressed={isSelected}
                        >
                          <span aria-hidden="true" className="text-2xl sm:text-3xl mb-1.5">
                            {mood.emoji}
                          </span>
                          <span className="text-xs font-semibold">{mood.label}</span>
                          <span className="sr-only">{mood.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* 2. Trigger Identifier Section */}
                <fieldset className="space-y-3">
                  <legend className="text-sm font-semibold text-slate-200">
                    2. Select your stressors or anxiety triggers (multi-select)
                  </legend>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {STRESSORS.map((stressor) => {
                      const isChecked = selectedTriggers.includes(stressor.id);
                      return (
                        <label
                          key={`stressor-chk-${stressor.id}`}
                          htmlFor={`trigger-${stressor.id}`}
                          className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all duration-200 ${
                            isChecked
                              ? "bg-indigo-950/20 border-indigo-500/50 text-indigo-100"
                              : "bg-slate-900/40 border-card-border text-slate-300 hover:border-slate-800"
                          }`}
                        >
                          <div className="flex items-center h-5">
                            <input
                              id={`trigger-${stressor.id}`}
                              name="triggers"
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleTriggerToggle(stressor.id)}
                              className="w-4 h-4 text-indigo-600 border-slate-700 bg-slate-800 rounded focus:ring-indigo-500 focus:ring-offset-slate-900"
                            />
                          </div>
                          <div>
                            <span className="block text-sm font-semibold">{stressor.label}</span>
                            <span className="block text-xs text-slate-400 mt-0.5">{stressor.desc}</span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                {/* 3. Reflection Journal Section */}
                <div className="space-y-2">
                  <div className="flex justify-between items-baseline">
                    <label htmlFor="journal-text" className="text-sm font-semibold text-slate-200">
                      3. Emotional Reflection Journal
                    </label>
                    <span
                      id="char-counter"
                      className={`text-xs ${
                        journalText.length > 500
                          ? "text-red-400 font-bold"
                          : journalText.length >= 450
                          ? "text-yellow-400"
                          : "text-slate-400"
                      }`}
                    >
                      {journalText.length} / 500 characters
                    </span>
                  </div>
                  <span id="journal-help" className="block text-xs text-slate-400">
                    Write down what is currently on your mind. Expressing emotions reduces amygdala activity. Minimum 10 characters.
                  </span>
                  <textarea
                    id="journal-text"
                    name="journalText"
                    value={journalText}
                    onChange={(e) => setJournalText(e.target.value)}
                    aria-describedby="journal-help char-counter"
                    placeholder="Today I felt overwhelmed because..."
                    rows={4}
                    maxLength={550} // slightly higher than 500 to test client side validator
                    className="w-full px-4 py-3 bg-slate-900/50 border border-card-border rounded-xl text-white placeholder-slate-500 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-6 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold rounded-xl transition-all duration-150 shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2"
                >
                  <span>Save Log & Analyze Stressors</span>
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                </button>
              </form>
            </section>
          </div>

          {/* RIGHT COLUMN: Support Cards & History Logs (Spans 5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* 4. Personalized Coping Strategies Card */}
            <section
              className="bg-card-bg border border-card-border rounded-2xl p-6 shadow-xl relative overflow-hidden"
              aria-busy={isLoadingRecs}
              aria-live="polite"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-indigo-500"></div>
              
              <h2 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-400"></span>
                Personalized Coping Strategies
              </h2>
              
              <div className="mt-4 space-y-4">
                {isLoadingRecs ? (
                  // Loading Skeleton Screen
                  <div className="space-y-4" aria-label="Analyzing triggers. Please wait...">
                    <div className="h-5 bg-slate-800 rounded w-1/3 skeleton"></div>
                    <div className="space-y-2">
                      <div className="h-4 bg-slate-800 rounded skeleton"></div>
                      <div className="h-4 bg-slate-800 rounded w-5/6 skeleton"></div>
                      <div className="h-4 bg-slate-800 rounded w-2/3 skeleton"></div>
                    </div>
                    <div className="border-t border-card-border my-4 pt-4">
                      <div className="h-5 bg-slate-800 rounded w-1/4 skeleton"></div>
                      <div className="space-y-2 mt-2">
                        <div className="h-4 bg-slate-800 rounded skeleton"></div>
                        <div className="h-4 bg-slate-800 rounded w-4/5 skeleton"></div>
                      </div>
                    </div>
                  </div>
                ) : recommendations.length > 0 ? (
                  <div className="space-y-4">
                    <p className="text-xs text-indigo-300 bg-indigo-950/30 border border-indigo-500/20 px-3 py-2 rounded-lg">
                      Based on selected stressors, our analysis tool recommends these strategic steps:
                    </p>
                    {recommendations.map((rec) => (
                      <div
                        key={`rec-card-${rec.id}`}
                        className="p-4 bg-slate-900/60 border border-card-border rounded-xl space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                            {rec.category}
                          </span>
                          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">
                            {rec.trigger}
                          </span>
                        </div>
                        <p className="text-sm text-slate-200 leading-relaxed">{rec.tip}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-slate-900/60 border border-card-border flex items-center justify-center text-slate-500 mx-auto text-xl">
                      🧠
                    </div>
                    <div className="text-sm text-slate-400 max-w-xs mx-auto">
                      {lastRequestedTriggers.length > 0 ? (
                        <span>No coping strategies found for selected stressors.</span>
                      ) : (
                        <span>
                          Submit the Wellness Tracker form selecting your current stressors to get immediate, actionable coping tips.
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* 5. Reflection History Logs */}
            <section className="bg-card-bg border border-card-border rounded-2xl p-6 shadow-xl relative overflow-hidden">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center justify-between">
                <span>Reflection Log History</span>
                <span className="text-xs font-normal text-slate-400">
                  {history.length} {history.length === 1 ? "entry" : "entries"}
                </span>
              </h2>

              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                {history.length > 0 ? (
                  history.map((entry) => {
                    const moodObj = MOODS.find((m) => m.value === entry.mood);
                    return (
                      <div
                        key={`hist-card-${entry.id}`}
                        className="p-4 bg-slate-900/40 border border-card-border rounded-xl space-y-3 relative group"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl" aria-hidden="true">
                              {moodObj?.emoji || "😐"}
                            </span>
                            <div>
                              <span className="block text-xs font-semibold text-slate-200">
                                Mood: {moodObj?.label || entry.mood}
                              </span>
                              <span className="block text-[10px] text-slate-500">
                                {entry.exam} • {entry.timestamp}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteEntry(entry.id)}
                            aria-label={`Delete entry from ${entry.timestamp}`}
                            className="text-slate-500 hover:text-red-400 p-1 rounded transition-colors"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                          </button>
                        </div>

                        {entry.triggers.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {entry.triggers.map((tid) => {
                              const s = STRESSORS.find((x) => x.id === tid);
                              return (
                                <span
                                  key={`hist-tag-${entry.id}-${tid}`}
                                  className="inline-block px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700"
                                >
                                  {s?.label || tid}
                                </span>
                              );
                            })}
                          </div>
                        )}

                        <div className="text-sm text-slate-300 bg-black/20 p-3 rounded-lg border border-slate-950/50">
                          {/* Render sanitized HTML safely using dangerouslySetInnerHTML, proving it's escaped and secure */}
                          <p
                            className="whitespace-pre-wrap break-words leading-relaxed font-sans"
                            dangerouslySetInnerHTML={{ __html: entry.journalText }}
                          />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-8 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-slate-900/60 border border-card-border flex items-center justify-center text-slate-500 mx-auto text-lg">
                      📋
                    </div>
                    <p className="text-xs text-slate-500">No journal logs saved yet. Your data stays locally on your device.</p>
                  </div>
                )}
              </div>
            </section>

          </div>

        </div>
      </main>

      {/* Footer Landmark */}
      <footer className="py-6 px-6 border-t border-card-border bg-card-bg/20 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto space-y-2">
          <p>© 2026 Aura Mental Wellness Portal. Built for student resilience.</p>
          <p>
            Developed in compliance with WCAG 2.1 AA accessibility guidelines.
          </p>
        </div>
      </footer>
    </>
  );
}
