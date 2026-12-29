/**
 * LSE Calendar programme regs call slots "papers"; students usually say "modules".
 * Display helper only — underlying data keys stay as scraped.
 */
export function moduleLabel(label: string): string {
  return label
    .replace(/\bPapers\b/g, "Modules")
    .replace(/\bpapers\b/g, "modules")
    .replace(/\bPaper\b/g, "Module")
    .replace(/\bpaper\b/g, "module");
}

export function unitLabel(units: number | null | undefined): string {
  if (units === null || units === undefined) return "? units";
  if (units === 0) return "non-credit";
  if (units === 0.5) return "0.5 unit";
  if (units === 1) return "1 unit";
  return `${units} units`;
}

/** LSE Calendar "Unit value: Non-credit bearing" → scraped as 0. */
export function isNonCreditUnits(units: number | null | undefined): boolean {
  return units === 0;
}

export function termLabel(t: string): string {
  if (t === "AT") return "Autumn";
  if (t === "WT") return "Winter";
  if (t === "ST") return "Spring";
  if (t === "SM") return "Summer";
  return t;
}

/** CSS class for coloured term chips (Claude mock: Autumn orange, Winter blue). */
export function termChipClass(t: string): string {
  if (t === "AT") return "chip-term-at";
  if (t === "WT") return "chip-term-wt";
  if (t === "ST") return "chip-term-st";
  if (t === "SM") return "chip-term-sm";
  return "chip-unit";
}

/** Assessment bar segment colour by type keyword. */
export function assessmentColorClass(type: string): string {
  const t = type.toLowerCase();
  if (/exam|summative examination/.test(t)) return "bg-assess-exam";
  if (/participat|presentat|oral|class/.test(t)) return "bg-assess-participation";
  if (/coursework|essay|project|dissertation|poster|assignment|portfolio|blog/.test(t)) {
    return "bg-assess-coursework";
  }
  return "bg-assess-coursework";
}

const ASSESSMENT_COLORS = [
  "bg-assess-exam",
  "bg-assess-coursework",
  "bg-assess-participation",
  "bg-assess-amber",
  "bg-assess-rose",
];

/**
 * One color per component, so no two parts of a course's assessment look the same. Each keeps its type's
 * usual color (exam, coursework, participation) unless an earlier component has it; then the next free one.
 */
export function assessmentColorClasses(types: string[]): string[] {
  const usual = types.map(assessmentColorClass);
  const used = new Set<string>();
  const out = usual.map((c) => {
    if (used.has(c)) return null;
    used.add(c);
    return c;
  });
  const spare = ["bg-assess-amber", "bg-assess-rose", ...ASSESSMENT_COLORS];
  return out.map((c, n) => {
    if (c) return c;
    const next = spare.find((x) => !used.has(x)) ?? ASSESSMENT_COLORS[n % ASSESSMENT_COLORS.length];
    used.add(next);
    return next;
  });
}

export function colorForCode(code: string): string {
  let h = 0;
  for (let i = 0; i < code.length; i++) h = (h * 31 + code.charCodeAt(i)) >>> 0;
  const hue = h % 360;
  return `hsl(${hue} 45% 42%)`;
}

/**
 * Calendar key facts quote the previous session (e.g. "Total students 2025/26"
 * on a 2026/27 guide). Derive that label from the course session string.
 */
export function previousSessionLabel(session: string | null | undefined): string | null {
  if (!session) return null;
  const m = session.trim().match(/^(\d{4})\s*[/\-–]\s*(\d{2}|\d{4})$/);
  if (!m) return null;
  const start = Number(m[1]);
  if (!Number.isFinite(start)) return null;
  const prevStart = start - 1;
  const prevEnd = String(start).slice(-2);
  return `${prevStart}/${prevEnd}`;
}
