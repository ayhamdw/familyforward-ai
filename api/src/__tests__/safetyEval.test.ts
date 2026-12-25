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

  it("records the known gap: half of the concerning notes are not recognised", () => {
    // If this changes, rerun `npm run safety-eval` and update the report.
    expect(summary.concerningDetected).toBe(5);
    expect(summary.concerningMissed.map((m) => m.profileId)).toEqual(["P23", "P24", "P27", "P29", "P30"]);
  });
});
