import { CLOSING_LINES, PlanOutputSchema, type PlanOutput, type SurveyInput } from "@familyforward/shared";

export type ValidationReason =
  | "invalid_json"
  | "schema_invalid"
  | "language_mismatch"
  | "days_mismatch"
  | "minutes_mismatch"
  | "materials_mismatch"
  | "closing_mismatch";

export type ValidationResult = { ok: true; plan: PlanOutput } | { ok: false; reason: ValidationReason };

const ARABIC_LETTERS = /[ء-ي]/g;
const LATIN_LETTERS = /[A-Za-z]/g;

function allText(plan: PlanOutput): string {
  return [
    plan.summary,
    ...plan.checkIn,
    ...plan.worthNoticing.flatMap((w) => [w.observation, w.tryThis]),
    ...plan.days.flatMap((d) => [d.activity.title, d.activity.why, d.activity.safety, d.activity.easier, d.activity.harder, d.activity.noticeThis, ...d.activity.steps]),
  ].join(" ");
}

/** Rough script check: Arabic plans are mostly Arabic letters, other plans have almost none. */
function scriptMatches(plan: PlanOutput): boolean {
  const text = allText(plan);
  const arabic = (text.match(ARABIC_LETTERS) ?? []).length;
  const latin = (text.match(LATIN_LETTERS) ?? []).length;
  return plan.language === "ar" ? arabic > latin * 3 : arabic === 0 && latin > 0;
}

function stripFence(raw: string): string {
  const text = raw.trim();
  const match = /^```(?:json)?\s*([\s\S]*?)\s*```$/.exec(text);
  return match ? match[1] : text;
}

/** Strict: extra fields, unknown resource ids, wrong counts and wrong shapes are all rejected. */
export function validatePlan(
  raw: string,
  survey: SurveyInput,
  /** Library activities keep their own length, which may differ from the one chosen. */
  options: { anyLength?: boolean } = {},
): ValidationResult {
  let data: unknown;
  try {
    data = JSON.parse(stripFence(raw));
  } catch {
    return { ok: false, reason: "invalid_json" };
  }
  const parsed = PlanOutputSchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false, reason: "schema_invalid" };
  }
  const plan = parsed.data;
  if (plan.language !== survey.language || !scriptMatches(plan)) {
    return { ok: false, reason: "language_mismatch" };
  }
  if (plan.closing.trim() !== CLOSING_LINES[plan.language]) {
    return { ok: false, reason: "closing_mismatch" };
  }
  const dayNumbers = plan.days.map((d) => d.day);
  if (plan.days.length !== survey.daysPerWeek || new Set(dayNumbers).size !== dayNumbers.length) {
    return { ok: false, reason: "days_mismatch" };
  }
  if (!options.anyLength && plan.days.some((d) => d.activity.minutes !== survey.minutesPerDay)) {
    return { ok: false, reason: "minutes_mismatch" };
  }
  const have = new Set<string>(survey.materials);
  if (plan.days.some((d) => d.activity.materials.some((m) => !have.has(m)))) {
    return { ok: false, reason: "materials_mismatch" };
  }
  return { ok: true, plan };
}
