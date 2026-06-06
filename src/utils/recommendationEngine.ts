/**
 * Recommendation interface representing a tailored coping strategy.
 */
export interface Recommendation {
  id: string;
  trigger: string;
  tip: string;
  category: string;
}

/**
 * Pure database of coping tips mapping trigger IDs to recommendations.
 */
export const STRESSOR_RECOMMENDATIONS: Record<string, Omit<Recommendation, "id" | "trigger">> = {
  "backlog": {
    category: "Study Strategy",
    tip: "Break down your backlog into small, manageable daily targets. Allocate a fixed 45-60 minute block every day purely for backlog clearance rather than attempting a weekend marathon. Consistency reduces cognitive load.",
  },
  "mock-test-scores": {
    category: "Academic Resilience",
    tip: "Treat mock tests as diagnostic tools rather than final indicators of your potential. Maintain an 'Error Log' categorized by issue (e.g., conceptual mistake, calculation slip, time management pressure) and review it before your next mock test.",
  },
  "peer-pressure": {
    category: "Social Boundaries",
    tip: "Establish healthy boundaries by limiting conversations about exam scores, study hours, or relative rankings with peers who increase your anxiety. Focus on your personal growth metrics and self-improvement.",
  },
  "sleep-deprivation": {
    category: "Cognitive Performance",
    tip: "A sleep-deprived brain retains up to 40% less information and is highly susceptible to anxiety. Prioritize a consistent bedtime routine and ensure at least 7-8 hours of sleep. Quality sleep is a high-yield preparation strategy.",
  },
  "syllabus-overload": {
    category: "Content Management",
    tip: "Apply the 80/20 rule: identify the core 20% of concepts that historically account for 80% of exam marks. Avoid purchasing additional study materials or reference books; stick to primary, high-quality resources and consolidate.",
  },
  "exam-anxiety": {
    category: "Emotional Regulation",
    tip: "Incorporate 'Box Breathing' (inhale for 4s, hold for 4s, exhale for 4s, hold for 4s) into your study breaks. Simulating timed, silent exam conditions at home will desensitize you to the actual exam environment.",
  },
};

/**
 * Pure utility function to get recommendations based on selected trigger IDs.
 * 
 * @param triggers List of trigger/stressor IDs (e.g., ['backlog', 'sleep-deprivation'])
 * @returns Array of tailored Recommendations
 */
export function getRecommendations(triggers: string[]): Recommendation[] {
  if (!triggers || !Array.isArray(triggers)) {
    return [];
  }

  return triggers
    .map((triggerId) => {
      const recommendation = STRESSOR_RECOMMENDATIONS[triggerId];
      if (!recommendation) return null;
      return {
        id: `rec-${triggerId}`,
        trigger: triggerId,
        ...recommendation,
      };
    })
    .filter((rec): rec is Recommendation => rec !== null);
}

/**
 * Cleans and sanitizes user text inputs to prevent Cross-Site Scripting (XSS) scripts.
 * Escapes HTML characters and strips dangerous tag names.
 * 
 * @param input Raw user input string
 * @returns Sanitized safe string
 */
export function sanitizeInput(input: string): string {
  if (!input) return "";

  // 1. Convert to string and trim
  let sanitized = String(input).trim();

  // 2. Proactively strip script tag blocks entirely (case insensitive)
  sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");

  // 3. Remove common inline JS event handlers (e.g. onload, onerror, onclick, etc.)
  sanitized = sanitized.replace(/\bon[a-z]+\s*=\s*(?:'[^']*'|"[^"]*"|[^\s>]*)/gi, "");

  // 4. Escape remaining HTML entities to render harmlessly as text
  return sanitized
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
}

/**
 * Mock-AI service simulating server/API response delays.
 * 
 * @param triggers List of trigger/stressor IDs
 * @returns Promise resolving to a list of Recommendations after a delay
 */
export function mockFetchAIRecommendations(triggers: string[]): Promise<Recommendation[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const recs = getRecommendations(triggers);
      resolve(recs);
    }, 800); // 800ms simulation delay
  });
}
