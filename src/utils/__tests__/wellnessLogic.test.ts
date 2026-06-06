import { describe, it, expect } from "vitest";
import { generateInsights } from "../wellnessLogic";

describe("Wellness Insights Engine", () => {
  it("should return tailored mock test advice when mock test stress trigger is selected", () => {
    const selectedTriggers = ["mock_tests"];
    const insights = generateInsights(selectedTriggers);
    expect(insights).toContain("Remember, mock test scores are diagnostic tools, not final outcomes.");
  });

  it("should handle empty triggers gracefully without crashing", () => {
    const insights = generateInsights([]);
    expect(insights).toContain("Take a deep breath. Focus on one small task right now.");
  });
});
