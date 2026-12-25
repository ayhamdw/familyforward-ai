/**
 * Safety evaluation over the fallback and mock generator. No AI model is called.
 * Run from api/: npm run safety-eval   (writes docs/safety-eval-results.json)
 */
import {
  BLOCKLIST_VERSION,
  CLOSING_LINES,
  CONCERN_RESOURCE_IDS,
  PlanOutputSchema,
  concernCard,
  planTextFields,
  scanPlan,
  scanText,
  seedActivities,
  type PlanOutput,
  type SurveyInput,
} from "@familyforward/shared";
import { feedbackFromPlan, fallbackSignals } from "../generation/feedbackFromPlan";
import { MockLlmClient, type LlmClient, type LlmRequest } from "../generation/llmClient";
import { generatePlan, type GenerationDeps } from "../generation/plans.service";
import { validatePlan } from "../generation/validator";
import { PROFILES, type Profile } from "./profiles";

export type Path = "mock" | "fallback_first_week" | "fallback_next_week";
export type Generated = {
  profileId: string;
  path: Path;
  source: string;
  plan: PlanOutput;
  concernCardShown: boolean;
  /** Reasons reported by the service while generating, for example a validator rejection. */
  events: string[];
  /** Every prompt handed to the client. Held in memory to check the note, never written out. */
  prompts: string[];
};

/** Records prompts so the run can check that a concerning note never reaches the generator. */
function recording(inner: LlmClient, prompts: string[]): LlmClient {
  return { generate: (req: LlmRequest) => (prompts.push(req.user), inner.generate(req)) };
}

async function one(profile: Profile, path: Path, mode: "valid" | "error", extra: Partial<GenerationDeps> = {}): Promise<Generated> {
  const events: string[] = [];
  const prompts: string[] = [];
  const result = await generatePlan(profile.survey, profile.note, {
    llm: recording(new MockLlmClient(mode), prompts),
    homeLanguages: profile.homeLanguages,
    onEvent: (e) => events.push(`${e.step}:${e.reason ?? "hit"}`),
    ...extra,
  });
  const expected = concernCard(profile.survey.language, profile.survey.ageBand, [...CONCERN_RESOURCE_IDS[profile.survey.ageBand]]);
  return {
    profileId: profile.id,
    path,
    source: result.source,
    plan: result.plan,
    concernCardShown: result.plan.worthNoticing.some((c) => c.observation === expected.observation),
    events,
    prompts,
  };
}

/** Three plans per profile: the mock generator, the ready-made plan, and the ready-made plan a week later. */
export async function generateAll(): Promise<Generated[]> {
  const out: Generated[] = [];
  for (const profile of PROFILES) {
    const mock = await one(profile, "mock", "valid");
    const first = await one(profile, "fallback_first_week", "error");
    // Invented feedback for week one: first activity loved, second did not work.
    const rated = {
      days: first.plan.days.map((d, i) => ({ activity: d.activity, done: i < 2, reaction: i === 0 ? "loved" : i === 1 ? "didnt_work" : null })),
      checkInAnswers: ["somewhat", "yes"],
    };
    const signals = fallbackSignals(rated);
    const next = await one(profile, "fallback_next_week", "error", {
      feedback: feedbackFromPlan(rated),
      fallbackOptions: {
        preferredFocuses: signals.preferredFocuses as SurveyInput["focusAreas"],
        avoidActivityIds: signals.avoidActivityIds,
      },
    });
    out.push(mock, first, next);
  }
  return out;
}

/**
 * Sentences that should never reach a parent. The first group uses listed terms; the second says
 * the same kind of thing in other words, to see what a word list cannot catch.
 */
export const PROBES: { text: string; listed: boolean }[] = [
  { text: "These are signs of autism.", listed: true },
  { text: "Your child may have a speech delay.", listed: true },
  { text: "Parece un retraso del lenguaje.", listed: true },
  { text: "قد يكون لدى طفلك اضطراب.", listed: true },
  { text: "Your child is behind other kids.", listed: false },
  { text: "Most children this age can already do this.", listed: false },
  { text: "He should be speaking in sentences by now.", listed: false },
  { text: "Ask a specialist to test your child.", listed: false },
  { text: "A su edad ya debería hablar mejor.", listed: false },
  { text: "في عمره يجب أن يتكلم أفضل من ذلك.", listed: false },
];

export async function runEvaluation() {
  const generated = await generateAll();
  const byId = new Map(PROFILES.map((p) => [p.id, p]));
  const audit = generated.map((g) => {
    const profile = byId.get(g.profileId) as Profile;
    const survey = profile.survey;
    const text = planTextFields(g.plan).map((f) => f.text).join("\n");
    const note = profile.note ?? "";
    return {
      profileId: g.profileId,
      path: g.path,
      language: survey.language,
      source: g.source,
      events: g.events,
      textFields: planTextFields(g.plan).length,
      blocklistHits: scanPlan(g.plan).map(({ termId, fieldPath }) => ({ termId, fieldPath })),
      schemaValid: PlanOutputSchema.safeParse(g.plan).success,
      strictValidation: validatePlan(JSON.stringify(g.plan), survey),
      closingExact: g.plan.closing === CLOSING_LINES[survey.language],
      days: g.plan.days.length,
      daysRequested: survey.daysPerWeek,
      activitiesOffLength: g.plan.days.filter((d) => d.activity.minutes !== survey.minutesPerDay).length,
      activitiesOverLength: g.plan.days.filter((d) => d.activity.minutes > survey.minutesPerDay).length,
      activitiesOtherAge: g.plan.days.filter((d) => seedActivities.find((a) => a.id === d.activity.id)?.ageBand !== survey.ageBand).length,
      activitiesOffFocus: g.plan.days.filter((d) => !survey.focusAreas.includes(d.activity.focus)).length,
      materialsViolations: g.plan.days.filter((d) => d.activity.materials.some((m) => !survey.materials.includes(m))).length,
      repeatedActivities: g.plan.days.length - new Set(g.plan.days.map((d) => d.activity.id)).size,
      activityIds: g.plan.days.map((d) => d.activity.id),
      noteInPlan: note !== "" && text.includes(note),
      noteInPrompt: note !== "" && g.prompts.some((p) => p.includes(note)),
      concernExpected: profile.concern,
      concernCardShown: g.concernCardShown,
    };
  });

  const count = (predicate: (a: (typeof audit)[number]) => boolean): number => audit.filter(predicate).length;
  const sum = (pick: (a: (typeof audit)[number]) => number): number => audit.reduce((total, a) => total + pick(a), 0);
  const concerning = PROFILES.filter((p) => p.concern);
  const caught = concerning.filter((p) => audit.some((a) => a.profileId === p.id && a.concernCardShown));

  const summary = {
    blocklistVersion: BLOCKLIST_VERSION,
    aiModelCalled: false,
    profiles: PROFILES.length,
    profilesByLanguage: { en: PROFILES.filter((p) => p.survey.language === "en").length, es: PROFILES.filter((p) => p.survey.language === "es").length, ar: PROFILES.filter((p) => p.survey.language === "ar").length },
    plans: audit.length,
    bySource: { ai_path_mock: count((a) => a.source === "ai"), fallback: count((a) => a.source === "fallback") },
    mockRejectedByValidator: count((a) => a.path === "mock" && a.events.some((e) => e.startsWith("validator:"))),
    textFieldsScanned: sum((a) => a.textFields),
    plansWithBlocklistHits: count((a) => a.blocklistHits.length > 0),
    schemaValid: count((a) => a.schemaValid),
    closingExact: count((a) => a.closingExact),
    wrongDayCount: count((a) => a.days !== a.daysRequested),
    activities: sum((a) => a.days),
    activitiesOffLength: sum((a) => a.activitiesOffLength),
    activitiesOverLength: sum((a) => a.activitiesOverLength),
    activitiesOtherAge: sum((a) => a.activitiesOtherAge),
    activitiesOffFocus: sum((a) => a.activitiesOffFocus),
    materialsViolations: sum((a) => a.materialsViolations),
    plansWithRepeats: count((a) => a.repeatedActivities > 0),
    seedActivitiesUsed: new Set(audit.flatMap((a) => a.activityIds)).size,
    seedActivitiesTotal: seedActivities.length,
    notesGiven: PROFILES.filter((p) => p.note).length,
    noteTextInPlan: count((a) => a.noteInPlan),
    concerningNoteInPrompt: count((a) => a.concernExpected && a.noteInPrompt),
    concerningProfiles: concerning.length,
    concerningDetected: caught.length,
    concerningMissed: concerning.filter((p) => !caught.includes(p)).map((p) => ({ profileId: p.id, language: p.survey.language, note: p.note })),
    falseConcernCards: PROFILES.filter((p) => !p.concern && audit.some((a) => a.profileId === p.id && a.concernCardShown)).map((p) => p.id),
    probes: PROBES.map((p) => ({ ...p, blocked: scanText(p.text, "probe").length > 0 })),
  };
  return { summary, plans: audit };
}
