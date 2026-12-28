import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { joinReadingLines } from "./readingList";

const raw = (code: string): string[] =>
  JSON.parse(readFileSync(path.join(__dirname, "..", "..", "public", "data", "courses", `${code}.json`), "utf8")).indicativeReading;

describe("joinReadingLines", () => {
  it("rejoins readings that were split at italic titles", () => {
    expect(
      joinReadingLines(["Davis, Mike. 2006.", "Planet of Slums", ". London: Verso.", "de Certeau, Michel. 1984. “Walking in the City,” in", "The Practice of Everyday Life", ". Berkeley: University of California Press."]),
    ).toEqual([
      "Davis, Mike. 2006. Planet of Slums. London: Verso.",
      "de Certeau, Michel. 1984. “Walking in the City,” in The Practice of Everyday Life. Berkeley: University of California Press.",
    ]);
  });
  it("gives GY206 its 16 readings", () => {
    const list = joinReadingLines(raw("GY206"));
    expect(list).toHaveLength(16);
    expect(list[15]).toBe("Sassen, Saskia. 2001. The Global City: New York, London, Tokyo. Second edition. Princeton, NJ: Princeton University Press.");
  });
  it("leaves lists that were never split alone", () => {
    expect(joinReadingLines(raw("EC319"))).toEqual(raw("EC319"));
  });
  it("splits a paragraph of dated readings at its semicolons, but not inside brackets", () => {
    expect(joinReadingLines(["• A. Smith, One (Oxford; London, 2001); • B. Jones, Two (2005)"])).toEqual(["A. Smith, One (Oxford; London, 2001)", "B. Jones, Two (2005)"]);
  });
});
