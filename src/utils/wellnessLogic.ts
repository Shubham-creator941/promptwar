/**
 * Generates tailored coping insights based on selected stress triggers and target exam.
 * Provides custom exam-specific tips for JEE, NEET, CUET, CAT, GATE, UPSC, and Board Examinations
 * to optimize exam-strategy coping.
 * 
 * @param selectedTriggers Array of trigger IDs (e.g. ['mock_tests', 'backlog'])
 * @param selectedExam The selected onboarding exam (e.g. 'JEE', 'NEET', 'UPSC')
 * @returns Array of safe, actionable insight strings
 */
export function generateInsights(selectedTriggers: string[], selectedExam?: string): string[] {
  if (!selectedTriggers || selectedTriggers.length === 0) {
    return ["Take a deep breath. Focus on one small task right now."];
  }

  const insights: string[] = [];
  const exam = selectedExam ? selectedExam.trim().toUpperCase() : "";

  selectedTriggers.forEach((trigger) => {
    switch (trigger) {
      case "mock_tests":
      case "mock-test-scores":
        if (exam === "JEE") {
          insights.push(
            "For JEE, mock test scores are diagnostic tools. Focus on physics/math pacing, avoid panic in calculation-heavy sections, and manage rank anxiety by targeting concept accuracy."
          );
        } else if (exam === "NEET") {
          insights.push(
            "For NEET, speed and accuracy are critical. Analyze mock tests to reduce negative marking in biology/chemistry, and practice daily MCQ drills under timed conditions."
          );
        } else if (exam === "UPSC") {
          insights.push(
            "For UPSC, mock tests build stamina and analytical depth. Practice option elimination systematically in Prelims mocks, and focus on time-bound structured answer writing."
          );
        } else if (exam === "CAT") {
          insights.push(
            "For CAT, mock tests are about sectional stamina. Focus on QA/DILR question selection, and practice adaptive toggle strategies across sections."
          );
        } else if (exam === "GATE") {
          insights.push(
            "For GATE, mock tests are crucial for virtual calculator mastery. Keep an error log of conceptual slips in core technical topics and math sections."
          );
        } else if (exam === "CUET") {
          insights.push(
            "For CUET, mock tests are designed to practice fast conceptual retrieval. Focus on NCERT syllabus speed drills and time-bound sections."
          );
        } else if (exam === "BOARD EXAMINATIONS") {
          insights.push(
            "For Board Examinations, mock tests help you practice speed writing and clear answer presentation. Focus on writing out complete steps in subjective questions."
          );
        } else {
          // Default advice matching test suite exactly
          insights.push("Remember, mock test scores are diagnostic tools, not final outcomes.");
        }
        break;

      case "backlog":
        if (exam === "JEE") {
          insights.push(
            "JEE syllabus is highly cumulative. Break down physics/math backlogs into small, daily targets and solve previous years' questions (PYQs) systematically."
          );
        } else if (exam === "NEET") {
          insights.push(
            "NEET biology requires active recall. Dedicate 30 minutes daily to biology taxonomy/anatomy backlog revisions using active recall cards."
          );
        } else if (exam === "UPSC") {
          insights.push(
            "UPSC syllabus is vast. Consolidate your current affairs backlog by sticking to one standard monthly compiler, and avoid multiple reference books."
          );
        } else {
          insights.push(
            "Break down your backlog into small, daily targets. Allocate a fixed 45-60 minute block every day purely for backlog clearance."
          );
        }
        break;

      case "peer-pressure":
      case "peer_pressure":
        if (exam === "JEE" || exam === "NEET") {
          insights.push(
            "Limit discussions of mock scores and rank percentages with peers. Your rank is determined by continuous self-improvement, not peer comparisons."
          );
        } else {
          insights.push(
            "Avoid discussing mock scores or prep levels with peers who trigger comparison anxiety. Focus on your personal growth metrics."
          );
        }
        break;

      case "sleep-deprivation":
      case "sleep_deprivation":
        if (exam === "JEE" || exam === "GATE") {
          insights.push(
            "Mathematical reasoning and problem-solving ability decrease by 40% when sleep-deprived. Prioritize 7-8 hours of sleep for peak cognitive output."
          );
        } else if (exam === "NEET") {
          insights.push(
            "Active memory consolidation of biological facts occurs during deep sleep. A minimum of 7 hours of rest is a high-yield memory strategy."
          );
        } else {
          insights.push(
            "A sleep-deprived brain retains up to 40% less information. Prioritize a consistent bedtime routine and ensure at least 7-8 hours of sleep."
          );
        }
        break;

      case "syllabus-overload":
      case "syllabus_overload":
        insights.push(
          "Apply the 80/20 rule: focus on high-yield core topics. Consolidate your resources rather than searching for new study materials."
        );
        break;

      case "exam-anxiety":
      case "exam_anxiety":
        insights.push(
          "Incorporate box breathing (inhale 4s, hold 4s, exhale 4s, hold 4s) into study breaks. Simulating timed, silent exams at home builds resilience."
        );
        break;

      default:
        break;
    }
  });

  if (insights.length === 0) {
    return ["Take a deep breath. Focus on one small task right now."];
  }

  return insights;
}
