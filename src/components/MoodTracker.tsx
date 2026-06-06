import React from "react";

/**
 * Mood interface representing mood metadata.
 */
export interface Mood {
  value: number;
  label: string;
  emoji: string;
  description: string;
  color: string;
  activeColor: string;
}

/**
 * Prop contracts for the MoodTracker component.
 */
export interface MoodTrackerProps {
  /** The currently selected mood value (1-5), or null if not yet selected. */
  selectedMood: number | null;
  /** Callback triggered when a mood level button is clicked. */
  onSelectMood: (value: number) => void;
  /** Static database array of mood metadata. */
  moods: Mood[];
}

/**
 * MoodTracker component renders a 1-5 mood assessment scale using accessible button elements.
 * Wrapped in React.memo to optimize re-render efficiency.
 */
export const MoodTracker: React.FC<MoodTrackerProps> = React.memo(function MoodTracker({
  selectedMood,
  onSelectMood,
  moods,
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold text-slate-200 flex items-center justify-between">
        <span>1. Assess your current mood level</span>
        <span className="text-xs text-slate-400 font-normal">Required</span>
      </legend>
      
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {moods.map((mood) => {
          const isSelected = selectedMood === mood.value;
          return (
            <button
              key={`mood-btn-${mood.value}`}
              type="button"
              onClick={() => onSelectMood(mood.value)}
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
  );
});
