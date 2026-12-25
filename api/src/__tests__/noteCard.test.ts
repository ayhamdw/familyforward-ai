import { buildFallbackPlan, concernCard, CONCERN_RESOURCE_IDS, seedActivities, type Language } from "@familyforward/shared";
import request from "supertest";
import { createApp } from "../app";
import { createLlmClient, MockLlmClient } from "../generation/llmClient";
import { generatePlan } from "../generation/plans.service";
import { ANSWERS, auth, createChild } from "./helpers/children";
import { signIn } from "./helpers/signIn";
import { SURVEY } from "./helpers/surveys";
import { FakeMailer, testAppConfig } from "./helpers/testApp";
import { clearTestDb, startTestDb, stopTestDb } from "./helpers/testDb";

const card = (language: Language) => concernCard(language, "2-3", [...CONCERN_RESOURCE_IDS["2-3"]]);
// None of these matches a health word, so only the "any note" rule can show the card.
const NOTES: [Language, string][] = [
  ["en", "He doesn't look at me when I call his name"],
  ["es", "Nos gusta cocinar juntos"],
  ["ar", "لا يسمعني عندما أناديه"],
];

describe("every written note gets the card", () => {
  it.each(NOTES)("in %s, from a model, the library or the fallback", async (language, note) => {
    for (const llm of [new MockLlmClient("valid"), new MockLlmClient("error")]) {
      const result = await generatePlan({ ...SURVEY, language }, note, { llm, homeLanguages: ["es", "ar"] });
      expect(result.concern).toBe(false);
      expect(result.plan.worthNoticing[0]).toEqual(card(language));
      expect(result.plan.worthNoticing.length).toBeLessThanOrEqual(3);
      expect(JSON.stringify(result.plan)).not.toContain(note);
    }
  });

  it("is not added when there is no note or only spaces", async () => {
    for (const note of [undefined, "", "   "]) {
      const { plan } = await generatePlan(SURVEY, note, { llm: new MockLlmClient("valid") });
      expect(plan.worthNoticing).not.toContainEqual(card("en"));
    }
  });
});

describe("the default (mock) generator is not passed off as AI", () => {
  const mock = createLlmClient({ LLM_PROVIDER: "mock" });

  it("marks its plans as library plans and keeps each activity's own length", async () => {
    const survey = { ...SURVEY, minutesPerDay: 20 as const, daysPerWeek: 5 as const };
    const { plan, source, noteIgnored } = await generatePlan(survey, "loves trucks", { llm: mock });
    expect(source).toBe("library");
    expect(noteIgnored).toBe(true);
    for (const { activity } of plan.days) {
      expect(activity.minutes).toBe(seedActivities.find((a) => a.id === activity.id)!.minutes);
    }
    expect(plan).toEqual({ ...buildFallbackPlan(survey), worthNoticing: plan.worthNoticing });
  });
});

describe("a note sent when this week's plan already exists", () => {
  beforeAll(startTestDb);
  afterAll(stopTestDb);
  afterEach(clearTestDb);

  it("adds the card to that plan, once, and makes no new one", async () => {
    const mailer = new FakeMailer();
    const app = createApp(testAppConfig({ mailer }));
    const token = await signIn(app, mailer, "a@example.com");
    const childId = await createChild(app, token);
    const post = (note?: string) => request(app).post("/plans").set(auth(token)).send({ ...ANSWERS, childId, note });
    await post();
    expect((await post("we like songs")).status).toBe(409);
    await post("we like songs");
    const current = await request(app).get("/plans/current").set(auth(token));
    expect(current.body.worthNoticing.filter((c: { observation: string }) => c.observation === card("en").observation)).toHaveLength(1);
    expect(JSON.stringify(current.body)).not.toContain("we like songs");
  });
});
