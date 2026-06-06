/**
 * Generates tailored coping insights based on selected stress triggers.
 * @param selectedTriggers Array of trigger IDs (e.g. ['mock_tests', 'backlog'])
 * @returns Array of insight strings
 */
export function generateInsights(selectedTriggers: string[]): string[] {
  if (!selectedTriggers || selectedTriggers.length === 0) {
    return ["Take a deep breath. Focus on one small task right now."];
  }

  const insights: string[] = [];

  selectedTriggers.forEach((trigger) => {
    switch (trigger) {
      case "mock_tests":
      case "mock-test-scores":
        insights.push("Remember, mock test scores are diagnostic tools, not final outcomes.");
        break;
      case "backlog":
        insights.push("Break down your backlog into small, daily targets. Allocate a fixed 45-60 minute block every day purely for backlog clearance.");
        break;
      case "peer-pressure":
      case "peer_pressure":
        insights.push("Avoid discussing mock scores or prep levels with peers who trigger comparison anxiety. Focus on your personal growth metrics.");
        break;
      case "sleep-deprivation":
      case "sleep_deprivation":
        insights.push("A sleep-deprived brain retains up to 40% less information. Prioritize a consistent bedtime routine and ensure at least 7-8 hours of sleep.");
        break;
      case "syllabus-overload":
      case "syllabus_overload":
        insights.push("Apply the 80/20 rule: focus on high-yield core topics. Consolidate your resources rather than searching for new study materials.");
        break;
      case "exam-anxiety":
      case "exam_anxiety":
        insights.push("Incorporate box breathing (inhale 4s, hold 4s, exhale 4s, hold 4s) into study breaks. Simulating timed, silent exams at home builds resilience.");
        break;
      default:
        // Graceful handling of unknown triggers
        break;
    }
  });

  if (insights.length === 0) {
    return ["Take a deep breath. Focus on one small task right now."];
  }

  return insights;
}
