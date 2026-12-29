import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseAssessmentDisplay } from "./assessmentDisplay";
import { assessmentColorClasses } from "./labels";

describe("assessment colors", () => {
  it("gives presentation, participation and essay three different colors", () => {
    expect(assessmentColorClasses(["Presentation", "Course participation", "Essay"])).toEqual([
      "bg-assess-participation",
      "bg-assess-amber",
      "bg-assess-coursework",
    ]);
  });
  it("never repeats a color within a real course, and the details below the bar match it", () => {
    const dir = path.join(__dirname, "..", "..", "public", "data", "courses");
    const mismatched: string[] = [];
    for (const f of readdirSync(dir)) {
      const c = JSON.parse(readFileSync(path.join(dir, f), "utf8"));
      const items = (c.assessment ?? []).filter((a: { weight: number }) => a.weight > 0);
      const bar = assessmentColorClasses(items.map((a: { type: string }) => a.type));
      expect(new Set(bar).size, c.code).toBe(items.length);
      const parts = parseAssessmentDisplay(c.assessmentText, c.assessment).parts;
      const rows = assessmentColorClasses(parts.map((p) => p.label));
      if (parts.length === items.length && rows.join() !== bar.join()) mismatched.push(c.code);
    }
    expect(mismatched).toEqual([]);
  });
});
