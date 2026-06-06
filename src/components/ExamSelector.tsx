import React from "react";

/**
 * Prop contracts for the ExamSelector component.
 */
export interface ExamSelectorProps {
  /** The currently selected target exam (e.g., "JEE", "NEET"). */
  selectedExam: string;
  /** Callback triggered when the select dropdown value changes. */
  onChange: (exam: string) => void;
  /** Static list of exam options available for selection. */
  options: string[];
}

/**
 * ExamSelector component allows students to select their target competitive exam.
 * Wrapped in React.memo to optimize re-render efficiency.
 */
export const ExamSelector: React.FC<ExamSelectorProps> = React.memo(function ExamSelector({
  selectedExam,
  onChange,
  options,
}) {
  return (
    <div className="space-y-2">
      <label htmlFor="exam-select" className="text-sm font-semibold text-slate-200 block">
        Select your target exam:
      </label>
      <select
        id="exam-select"
        name="exam"
        value={selectedExam}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-2.5 bg-slate-900/50 border border-card-border rounded-xl text-white focus:ring-indigo-500 focus:border-indigo-500 text-sm"
      >
        {options.map((exam) => (
          <option key={`exam-opt-${exam}`} value={exam} className="bg-slate-900 text-white">
            {exam}
          </option>
        ))}
      </select>
    </div>
  );
});
