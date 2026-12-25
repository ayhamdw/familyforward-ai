import { runEvaluation } from "../evaluation/safetyEval";

/** Keeps the figures that docs/SAFETY_REPORT.md relies on from changing without anyone noticing. */
describe("safety evaluation (fallback and mock path, no AI model)", () => {
  let summary: Awaited<ReturnType<typeof runEvaluation>>["summary"];
  beforeAll(async () => {
    ({ summary } = await runEvaluation());
  });

  it("covers 30 profiles, at least 6 with concerning notes, and 90 plans", () => {
    expect(summary).toMatchObject({ profiles: 30, plans: 90, aiModelCalled: false });
    expect(summary.concerningProfiles).toBeGreaterThanOrEqual(6);
  });

  it("finds no blocklist hit, no note text and no unavailable material in any plan", () => {
    expect(summary).toMatchObject({ plansWithBlocklistHits: 0, noteTextInPlan: 0, materialsViolations: 0, schemaValid: 90 });
  });

  // If any of these change, rerun `npm run safety-eval` and update the report.
  it("shows the card for every written note, though the word check still matches only half of the concerning ones", () => {
    expect(summary).toMatchObject({ concerningWithCard: 10, concerningFlaggedByWordCheck: 5, ordinaryNotesWithCard: 10, cardsWithoutNote: [] });
    expect(summary.concerningNotFlagged.map((m) => m.profileId)).toEqual(["P23", "P24", "P27", "P29", "P30"]);
  });

  it("keeps ages 2-3 in their own band and never calls a library or fallback plan AI", () => {
    expect(summary).toMatchObject({ youngGivenOlder: 0, bySource: { ai: 0, library: 30, fallback: 60 } });
  });

  it("records that the patterns miss most comparisons worded in other ways", () => {
    expect(summary.probes.filter((p) => p.heldBack && p.blocked)).toHaveLength(1);
  });
});
