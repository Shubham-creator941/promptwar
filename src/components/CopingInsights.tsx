import React from "react";
import { Recommendation } from "@/utils/recommendationEngine";

/**
 * Prop contracts for the CopingInsights component.
 */
export interface CopingInsightsProps {
  /** Array of computed Recommendation items matching the user's stressors. */
  recommendations: Recommendation[];
  /** Flag conveying if the mock-AI analysis is in progress. */
  isLoading: boolean;
  /** Flag conveying if the submitted coping recommendations should be visible. */
  showRecommendations: boolean;
  /** Tracked stressors list of the last submission trigger. */
  lastRequestedTriggers: string[];
}

/**
 * CopingInsights component displays customized coping tips matching checked student stressors.
 * Wrapped in React.memo for re-render efficiency and includes WCAG AA polite live-announcements.
 */
export const CopingInsights: React.FC<CopingInsightsProps> = React.memo(function CopingInsights({
  recommendations,
  isLoading,
  showRecommendations,
  lastRequestedTriggers,
}) {
  return (
    <section
      aria-label="Personalized Coping Insights"
      aria-live="polite"
      aria-busy={isLoading}
      className="bg-card-bg border border-card-border rounded-2xl p-6 shadow-xl relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-indigo-500"></div>
      
      <h2 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-indigo-400"></span>
        Personalized Coping Strategies
      </h2>
      
      <div className="mt-4 space-y-4">
        {isLoading ? (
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
        ) : showRecommendations && recommendations.length > 0 ? (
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
              {lastRequestedTriggers.length > 0 && !showRecommendations ? (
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
  );
});
