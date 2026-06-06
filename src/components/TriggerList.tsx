import React from "react";

/**
 * Stressor interface representing metadata for a specific stress trigger.
 */
export interface Stressor {
  id: string;
  label: string;
  desc: string;
}

/**
 * Prop contracts for the TriggerList component.
 */
export interface TriggerListProps {
  /** Array of currently selected stressor IDs (e.g., ['backlog', 'sleep-deprivation']). */
  selectedTriggers: string[];
  /** Callback triggered when a stressor option toggle state changes. */
  onToggleTrigger: (id: string) => void;
  /** Static database array of stressor metadata. */
  stressors: Stressor[];
}

/**
 * TriggerList component renders a multi-select checklist of competitive exam stressors.
 * Wrapped in React.memo to optimize re-render efficiency.
 */
export const TriggerList: React.FC<TriggerListProps> = React.memo(function TriggerList({
  selectedTriggers,
  onToggleTrigger,
  stressors,
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold text-slate-200">
        2. Select your stressors or anxiety triggers (multi-select)
      </legend>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {stressors.map((stressor) => {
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
                  onChange={() => onToggleTrigger(stressor.id)}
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
  );
});
