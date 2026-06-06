import { describe, it, expect } from "vitest";
import {
  getRecommendations,
  sanitizeInput,
  mockFetchAIRecommendations,
  STRESSOR_RECOMMENDATIONS,
} from "./recommendationEngine";

describe("recommendationEngine - getRecommendations", () => {
  it("should return empty array for empty, undefined, or invalid inputs", () => {
    expect(getRecommendations([])).toEqual([]);
    expect(getRecommendations(undefined as any)).toEqual([]);
    expect(getRecommendations(null as any)).toEqual([]);
  });

  it("should return correct recommendation for a single trigger", () => {
    const recs = getRecommendations(["backlog"]);
    expect(recs).toHaveLength(1);
    expect(recs[0]).toEqual({
      id: "rec-backlog",
      trigger: "backlog",
      category: STRESSOR_RECOMMENDATIONS["backlog"].category,
      tip: STRESSOR_RECOMMENDATIONS["backlog"].tip,
    });
  });

  it("should return multiple recommendations for multiple triggers", () => {
    const recs = getRecommendations(["backlog", "sleep-deprivation"]);
    expect(recs).toHaveLength(2);
    expect(recs[0].trigger).toBe("backlog");
    expect(recs[1].trigger).toBe("sleep-deprivation");
  });

  it("should filter out unknown triggers gracefully", () => {
    const recs = getRecommendations(["backlog", "unknown-trigger", "sleep-deprivation"]);
    expect(recs).toHaveLength(2);
    expect(recs.map((r) => r.trigger)).toEqual(["backlog", "sleep-deprivation"]);
  });
});

describe("recommendationEngine - sanitizeInput", () => {
  it("should return empty string for null, undefined, or empty string", () => {
    expect(sanitizeInput("")).toBe("");
    expect(sanitizeInput(null as any)).toBe("");
    expect(sanitizeInput(undefined as any)).toBe("");
  });

  it("should remove script tag blocks entirely", () => {
    const dirty = "Hello <script>alert('xss')</script> world!";
    const clean = sanitizeInput(dirty);
    expect(clean).toBe("Hello  world!");
  });

  it("should escape brackets and other HTML special characters", () => {
    const dirty = "<div>Hello & welcome</div>";
    const clean = sanitizeInput(dirty);
    expect(clean).toBe("&lt;div&gt;Hello &amp; welcome&lt;&#x2F;div&gt;");
  });

  it("should strip inline event handlers", () => {
    const dirty = '<img src="x" onerror="alert(1)">';
    const clean = sanitizeInput(dirty);
    expect(clean).toContain("src=&quot;x&quot;");
    expect(clean).not.toContain("onerror");
  });

  it("should trim and normalize strings", () => {
    const dirty = "   My reflection text   ";
    const clean = sanitizeInput(dirty);
    expect(clean).toBe("My reflection text");
  });
});

describe("recommendationEngine - mockFetchAIRecommendations", () => {
  it("should resolve with recommendations after a delay", async () => {
    const promise = mockFetchAIRecommendations(["backlog"]);
    const recs = await promise;
    expect(recs).toHaveLength(1);
    expect(recs[0].trigger).toBe("backlog");
  });
});
