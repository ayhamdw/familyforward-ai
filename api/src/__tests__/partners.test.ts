import request from "supertest";
import { createApp } from "../app";
import { Organization, Parent, Plan } from "../models";
import { createOrganization, suppress } from "../services/partner.service";
import { ANSWERS, auth, createChild } from "./helpers/children";
import { FakeMailer, testAppConfig } from "./helpers/testApp";
import { clearTestDb, startTestDb, stopTestDb } from "./helpers/testDb";

beforeAll(startTestDb);
afterAll(stopTestDb);
afterEach(clearTestDb);

function setup() {
  const mailer = new FakeMailer();
  const app = createApp(
    testAppConfig({
      mailer,
      authLimits: { windowMs: 60_000, requestCodePerIp: 1000, requestCodePerEmail: 100, verifyPerIp: 1000, verifyPerEmail: 100 },
    }),
  );
  return { app, mailer };
}
type Ctx = ReturnType<typeof setup>;

async function verify({ app, mailer }: Ctx, email: string, partnerCode?: string) {
  await request(app).post("/auth/request-code").send({ email });
  return request(app).post("/auth/verify").send({ email, code: mailer.lastCode(), partnerCode });
}

/** A family with one child and one plan. Returns what is needed to add more. */
async function family(ctx: Ctx, email: string, partnerCode: string) {
  const token = (await verify(ctx, email, partnerCode)).body.token as string;
  const childId = await createChild(ctx.app, token);
  const plan = await request(ctx.app).post("/plans").set(auth(token)).send({ ...ANSWERS, childId });
  return { token, childId, planId: plan.body.id as string };
}

const stats = (ctx: Ctx, key: string) => request(ctx.app).get("/partners/stats").set("authorization", `Bearer ${key}`);

describe("partner code at signup", () => {
  it("is optional", async () => {
    const ctx = setup();
    expect((await verify(ctx, "a@example.com")).status).toBe(200);
    expect((await verify(ctx, "b@example.com", "   ")).status).toBe(200);
    expect(await Parent.countDocuments({ organizationId: { $exists: true } })).toBe(0);
  });

  it("links a new account, ignoring case and spaces", async () => {
    const ctx = setup();
    const org = await createOrganization("Test Center");
    const typed = ` ${org.partnerCode.slice(0, 4).toLowerCase()} ${org.partnerCode.slice(4)} `;
    expect((await verify(ctx, "a@example.com", typed)).status).toBe(200);
    expect(String((await Parent.findOne())!.organizationId)).toBe(org.id);
  });

  it("rejects an unknown code without using up the emailed code", async () => {
    const ctx = setup();
    const bad = await verify(ctx, "a@example.com", "NOPE2345");
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe("invalid_partner_code");
    expect(await Parent.countDocuments()).toBe(0);
    const retry = await request(ctx.app).post("/auth/verify").send({ email: "a@example.com", code: ctx.mailer.lastCode() });
    expect(retry.status).toBe(200);
  });

  it("does not reveal whether a partner code exists to someone without the emailed code", async () => {
    const ctx = setup();
    await request(ctx.app).post("/auth/request-code").send({ email: "a@example.com" });
    const wrong = ctx.mailer.lastCode() === "000000" ? "111111" : "000000";
    const res = await request(ctx.app).post("/auth/verify").send({ email: "a@example.com", code: wrong, partnerCode: "NOPE2345" });
    expect(res.body.error.code).toBe("invalid_code");
  });

  it("never changes an existing account", async () => {
    const ctx = setup();
    const org = await createOrganization("Test Center");
    await verify(ctx, "a@example.com");
    expect((await verify(ctx, "a@example.com", org.partnerCode)).status).toBe(200);
    expect((await Parent.findOne())!.organizationId).toBeUndefined();
  });
});

describe("GET /partners/stats", () => {
  it("needs the organization's own key; the family code and a sign-in token do not work", async () => {
    const ctx = setup();
    const org = await createOrganization("Test Center");
    const token = (await verify(ctx, "a@example.com", org.partnerCode)).body.token as string;
    for (const key of ["", "wrong", org.partnerCode, token]) {
      expect((await stats(ctx, key)).status).toBe(401);
    }
    expect((await request(ctx.app).get("/partners/stats")).status).toBe(401);
    const saved = (await Organization.findOne())!;
    expect(saved.statsKeyHash).not.toContain(org.statsKey);
    expect(JSON.stringify(saved.toObject())).not.toContain(org.statsKey);
  });

  it("suppresses every count under 5", async () => {
    const ctx = setup();
    const org = await createOrganization("Test Center");
    for (let i = 0; i < 4; i += 1) await family(ctx, `p${i}@example.com`, org.partnerCode);
    const res = await stats(ctx, org.statsKey);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      organization: "Test Center",
      minimumReportable: 5,
      families: null,
      childProfiles: null,
      weeklyPlans: null,
      activitiesDone: null,
      checkInsCompleted: null,
    });
  });

  it("returns counts only, for this organization only", async () => {
    const ctx = setup();
    const org = await createOrganization("Test Center");
    const other = await createOrganization("Other Center");
    const families = [];
    for (let i = 0; i < 5; i += 1) families.push(await family(ctx, `p${i}@example.com`, org.partnerCode));
    await family(ctx, "elsewhere@example.com", other.partnerCode);
    for (const f of families) {
      await request(ctx.app).patch(`/plans/${f.planId}/activities/0`).set(auth(f.token)).send({ done: true, reaction: "loved" });
    }

    const res = await stats(ctx, org.statsKey);
    expect(res.body).toEqual({
      organization: "Test Center",
      minimumReportable: 5,
      families: 5,
      childProfiles: 5,
      weeklyPlans: 5,
      activitiesDone: 5,
      checkInsCompleted: null,
    });
    expect(JSON.stringify(res.body)).not.toMatch(/example\.com|Sunny|[a-f0-9]{24}/);
    expect((await stats(ctx, other.statsKey)).body.families).toBeNull();
  });

  it("suppresses a count of 5 or more that comes from fewer than 5 families", async () => {
    const ctx = setup();
    const org = await createOrganization("Test Center");
    const families = [];
    for (let i = 0; i < 5; i += 1) families.push(await family(ctx, `p${i}@example.com`, org.partnerCode));
    // All three done activities twice over belong to two families.
    for (const f of families.slice(0, 2)) {
      for (const index of [0, 1, 2]) {
        await request(ctx.app).patch(`/plans/${f.planId}/activities/${index}`).set(auth(f.token)).send({ done: true, reaction: null });
      }
    }
    expect(await Plan.countDocuments({ "days.done": true })).toBe(2);
    expect((await stats(ctx, org.statsKey)).body.activitiesDone).toBeNull();
  });

  it("drops a family from the counts once they delete their data", async () => {
    const ctx = setup();
    const org = await createOrganization("Test Center");
    const families = [];
    for (let i = 0; i < 5; i += 1) families.push(await family(ctx, `p${i}@example.com`, org.partnerCode));
    expect((await stats(ctx, org.statsKey)).body.families).toBe(5);
    await request(ctx.app).delete("/me").set(auth(families[0].token));
    expect((await stats(ctx, org.statsKey)).body.families).toBeNull();
  });

  it("treats both limits the same way", () => {
    expect(suppress({ total: 4, families: 5 })).toBeNull();
    expect(suppress({ total: 50, families: 4 })).toBeNull();
    expect(suppress({ total: 0, families: 0 })).toBeNull();
    expect(suppress({ total: 5, families: 5 })).toBe(5);
  });
});
