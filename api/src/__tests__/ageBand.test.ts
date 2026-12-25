import { seedActivities, selectFallbackActivities } from "@familyforward/shared";
import { allSurveys } from "./helpers/surveys";

describe("ages 2-3 never get a 4-5 activity", () => {
  const young = allSurveys().filter((s) => s.ageBand === "2-3");

  it("holds for every survey combination, even when last week's activities are all to be avoided", () => {
    const everyYoungId = seedActivities.filter((a) => a.ageBand === "2-3").map((a) => a.id);
    for (const survey of young) {
      for (const avoidActivityIds of [[], everyYoungId]) {
        const picked = selectFallbackActivities(survey, seedActivities, { avoidActivityIds, preferredFocuses: ["feelings"] });
        expect(picked).toHaveLength(survey.daysPerWeek);
        expect(picked.every((a) => a.ageBand === "2-3")).toBe(true);
        // The library is large enough that no week needs a repeat.
        expect(new Set(picked.map((a) => a.id)).size).toBe(picked.length);
      }
    }
  });

  it("repeats only when nothing else in the age band fits", () => {
    const two = seedActivities.filter((a) => a.ageBand === "2-3" && a.materialKeys.length === 0).slice(0, 2);
    const other = seedActivities.filter((a) => a.ageBand === "4-5" && a.materialKeys.length === 0);
    const picked = selectFallbackActivities({ ...young[0], materials: [], daysPerWeek: 5 }, [...two, ...other]);
    expect(picked).toHaveLength(5);
    expect(new Set(picked.map((a) => a.id))).toEqual(new Set(two.map((a) => a.id)));
  });
});
