import type { PlanOutput } from "@familyforward/shared";
import { MockLlmClient, type LlmClient, type LlmRequest, type MockMode } from "../../generation/llmClient";

/** Stands in for an AI model that does as asked: the mock's plan, with the requested minutes. */
export function aiLike(modes: MockMode | MockMode[] = "valid"): LlmClient & { readonly calls: number } {
  const mock = new MockLlmClient(modes);
  return {
    source: "ai",
    get calls() {
      return mock.calls;
    },
    async generate(req: LlmRequest) {
      const raw = await mock.generate(req);
      let plan: PlanOutput;
      try {
        plan = JSON.parse(raw) as PlanOutput;
      } catch {
        return raw;
      }
      for (const day of plan.days) day.activity.minutes = req.survey.minutesPerDay;
      return JSON.stringify(plan);
    },
  };
}
