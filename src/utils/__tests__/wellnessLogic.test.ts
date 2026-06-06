import { describe, it, expect } from "vitest";
import { generateInsights } from "../wellnessLogic";

describe("Wellness Insights Engine", () => {
  it("should return tailored mock test advice when mock test stress trigger is selected (no exam specified)", () => {
    const selectedTriggers = ["mock_tests"];
    const insights = generateInsights(selectedTriggers);
    expect(insights).toContain("Remember, mock test scores are diagnostic tools, not final outcomes.");
  });

  it("should handle empty triggers gracefully without crashing", () => {
    const insights = generateInsights([]);
    expect(insights).toContain("Take a deep breath. Focus on one small task right now.");
  });

  it("should return exam-specific mock test advice when JEE is selected", () => {
    const selectedTriggers = ["mock_tests"];
    const insights = generateInsights(selectedTriggers, "JEE");
    expect(insights[0]).toContain("For JEE, mock test scores are diagnostic tools");
    expect(insights[0]).toContain("physics/math pacing");
  });

  it("should return exam-specific mock test advice when NEET is selected", () => {
    const selectedTriggers = ["mock_tests"];
    const insights = generateInsights(selectedTriggers, "NEET");
    expect(insights[0]).toContain("For NEET, speed and accuracy are critical");
    expect(insights[0]).toContain("biology/chemistry");
  });

  it("should return exam-specific mock test advice when UPSC is selected", () => {
    const selectedTriggers = ["mock_tests"];
    const insights = generateInsights(selectedTriggers, "UPSC");
    expect(insights[0]).toContain("For UPSC, mock tests build stamina");
    expect(insights[0]).toContain("structured answer writing");
  });

  it("should return exam-specific backlog advice when NEET is selected", () => {
    const selectedTriggers = ["backlog"];
    const insights = generateInsights(selectedTriggers, "NEET");
    expect(insights[0]).toContain("NEET biology requires active recall");
  });
});
