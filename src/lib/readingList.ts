/**
 * Put reading-list entries back together. Older scrapes started a new line at every italic title, so one
 * reading ("Davis, Mike. 2006." / "Planet of Slums" / ". London: Verso.") was saved as three.
 * Lists with no sign of that splitting are returned unchanged.
 */
const NAME = "[\\p{Lu}][\\p{L}'’\\-]+";
const PARTICLE = "(?:(?:de|du|van|von|der|den|la|le|el|al|di|da|Van|De|Le|La)\\s+)*";

/** Looks like the start of a reading: "Davis, Mike", "Parnell, S., & …", "M. Osborne", "Heydemann and Lynch, eds". */
const ENTRY_START = new RegExp(
  `^[“"‘'*•]?(?:${PARTICLE}${NAME}(?:\\s+${NAME})?,\\s+(?:\\p{Lu}[\\p{L}'’\\-]*\\.?|eds?\\b)` +
    `|(?:\\p{Lu}\\.[\\s-]?)+\\s*${PARTICLE}${NAME}` +
    `|${NAME}(?:,\\s+${NAME})*\\s+(?:and|&)\\s+${NAME},?\\s*(?:\\(?eds?\\b|\\(?\\d{4}))`,
  "u",
);
const EDITOR_NOTE = /^[\p{L}.\s'’-]+,\s*(?:\(?eds?\b|translated|trans\b)/u;
/** Can only continue the previous line: punctuation, lower case, a volume number, brackets, a link. */
const CONTINUES = /^(?:[.,;:)\]’”&]|\(|\[|\d|https?:|\p{Ll})/u;
/** Previous line is clearly unfinished: "… in", "Burke, Peter," or an opening quote or bracket. */
const UNFINISHED = /(?:[,;:&(\[“‘]|\b(?:in|and|the|of|by|from|see))$/iu;
/** "Paul Boyer," / "Barton J. Bernstein, ‘The …" / "Steffen Hertog. 2023." / "A. Le Sueur, M. Sunkin & J. Murkens," */
const FULL_NAME = `(?:${NAME}|\\p{Lu}\\.)(?:[\\s-]+(?:\\p{Lu}\\.?|${NAME})){1,3}`;
const NAME_FIRST = new RegExp(
  `^${FULL_NAME}(?:(?:,\\s+|,?\\s+(?:and|&)\\s+)${FULL_NAME}){0,4}(?:,$|,?\\s*\\(eds?\\.?\\),?|,\\s*eds?\\.?,?$|,\\s*[‘“'"]|\\.\\s+\\(?\\d{4}|\\s+\\(\\d{4})`,
  "u",
);
/** An introductory line such as "Indicative texts (ordered by week) include:" */
const INTRO = /^\p{Lu}[^“‘]{3,140}:$/u;
/** Only names and a date so far ("Dicken, P.", "Chant, S. H. (2007)."), so the title must come next. */
const AUTHOR_WORD = /^[(“]?(?:\p{Lu}[\p{L}'’.\-]*|and|&|eds?|et|al|de|du|van|von|der|la|le|\d{4})[.,;)]*$/u;
const authorsOnly = (l: string) => l.length < 120 && /[.,)]$/.test(l) && l.split(/\s+/).every((w) => AUTHOR_WORD.test(w)) && /,|\d{4}/.test(l);
const PARTICLE_START = new RegExp(`^(?:de|du|van|von|der|la|le|el|al|di|da)\\s+${NAME},`, "u");

function join(a: string, b: string): string {
  const tight = /^[.,;:)\]’”]/.test(b) || /[(\[“‘]$/.test(a);
  return tight ? a + b : `${a} ${b}`;
}

/** "• …" or a numbered list: "1. Walter LeFeber, …" */
const BULLET = /^(?:[•·▪●]\s*|\d{1,2}\.\s+(?=\p{Lu}))/u;

/** Some guides run every reading together in one paragraph: "A (2001) …; B (2005) …". Split those at the semicolons. */
function splitParagraph(entry: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < entry.length; i++) {
    if ("([".includes(entry[i])) depth++;
    else if (")]".includes(entry[i])) depth = Math.max(0, depth - 1);
    else if (entry[i] === ";" && depth === 0 && /^\s+[\p{Lu}‘“•]/u.test(entry.slice(i + 1, i + 4))) {
      parts.push(entry.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(entry.slice(start));
  const dated = parts.filter((x) => /\b(?:1[89]|20)\d{2}\b/.test(x)).length;
  return parts.length > 1 && dated / parts.length >= 0.7 ? parts.map((x) => x.trim().replace(BULLET, "")).filter(Boolean) : [entry];
}

export function joinReadingLines(lines: string[]): string[] {
  return joinFragments(lines).flatMap(splitParagraph).map((l) => l.replace(BULLET, ""));
}

function joinFragments(lines: string[]): string[] {
  const clean = lines.map((l) => l.trim()).filter(Boolean);
  const split = clean.some((l, i) => i > 0 && (/^[.,;)]/.test(l) || (UNFINISHED.test(clean[i - 1]) && !clean[i - 1].endsWith(":"))));
  const volume = clean.some((l, i) => i > 0 && /^\d+\s*(?:\(\d+\))?\s*:/.test(l));
  if (!split && !volume) return clean;

  const out: string[] = [];
  let parts = 0; // fragments in the current entry
  for (const line of clean) {
    const prev = out[out.length - 1];
    const particle = PARTICLE_START.test(line);
    const bullet = BULLET.test(line);
    const starts =
      bullet || particle || INTRO.test(line) || NAME_FIRST.test(line) || (ENTRY_START.test(line) && !EDITOR_NOTE.test(line)) ||
      /^\p{Lu}[\p{L}'’-]+,\s+\p{Lu}/u.test(line);
    const continues =
      prev !== undefined &&
      !bullet &&
      ((UNFINISHED.test(prev) && !INTRO.test(prev)) ||
        (parts === 1 && authorsOnly(prev)) ||
        (CONTINUES.test(line) && !particle) ||
        (!starts && !INTRO.test(prev)));
    if (continues) {
      out[out.length - 1] = join(prev, line);
      parts++;
    } else {
      out.push(line);
      parts = 1;
    }
  }
  return out;
}
