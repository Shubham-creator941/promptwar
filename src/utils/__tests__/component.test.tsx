import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import Home from "../../app/page";

// Mock localStorage to run safely in node/jsdom environment
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    clear: () => {
      store = {};
    },
    removeItem: (key: string) => {
      delete store[key];
    },
  };
})();

Object.defineProperty(global, "localStorage", {
  value: localStorageMock,
});

describe("Aura Student Wellness Portal - DOM Component Interaction", () => {
  it("should select a stress trigger correctly and update checkbox state", async () => {
    render(<Home />);
    
    // Find the backlog trigger checkbox input using regex to match nested text
    const backlogCheckbox = screen.getByLabelText(/Backlog Accumulation/i) as HTMLInputElement;
    expect(backlogCheckbox).toBeInTheDocument();
    expect(backlogCheckbox.checked).toBe(false);

    // Toggle trigger checked
    fireEvent.click(backlogCheckbox);
    expect(backlogCheckbox.checked).toBe(true);

    // Toggle trigger unchecked
    fireEvent.click(backlogCheckbox);
    expect(backlogCheckbox.checked).toBe(false);
  });

  it("should submit the form and show the tailored recommendations panel after delay", async () => {
    vi.useFakeTimers();
    render(<Home />);

    // Select target exam: NEET
    const examSelect = screen.getByLabelText(/Select your target exam/i) as HTMLSelectElement;
    fireEvent.change(examSelect, { target: { value: "NEET" } });
    expect(examSelect.value).toBe("NEET");

    // Select mood: Good (Value 4)
    const moodButton = screen.getByLabelText("Rate mood as Good");
    fireEvent.click(moodButton);

    // Select trigger: Backlog Accumulation
    const backlogCheckbox = screen.getByLabelText(/Backlog Accumulation/i);
    fireEvent.click(backlogCheckbox);

    // Fill in reflection journal (minimum 10 characters required)
    const journalTextarea = screen.getByLabelText(/3. Emotional Reflection Journal/i);
    fireEvent.change(journalTextarea, {
      target: { value: "Feeling slightly behind in botany revision backlog today." },
    });

    // Check that recommendations panel shows default state before submission
    expect(screen.getByText(/Submit the Wellness Tracker form/)).toBeInTheDocument();

    // Click submit button
    const submitButton = screen.getByText("Save Log & Analyze Stressors");
    fireEvent.click(submitButton);

    // Fast-forward mock-AI response delay timer (800ms)
    await act(async () => {
      vi.advanceTimersByTime(800);
    });

    // Recommendations panel should be populated and show the custom recommendations
    const supportHeading = screen.getByText("Personalized Coping Strategies");
    expect(supportHeading).toBeInTheDocument();
    
    // Check that the coping tip text specific to NEET backlog appears
    expect(screen.getByText(/NEET biology requires active recall/i)).toBeInTheDocument();

    vi.useRealTimers();
  });
});
