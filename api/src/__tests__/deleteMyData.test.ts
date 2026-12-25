import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "../app";
import { Child, Parent, Plan } from "../models";
import { createOrganization } from "../services/partner.service";
import { ANSWERS, auth, createChild } from "./helpers/children";
import { FakeMailer, testAppConfig } from "./helpers/testApp";
import { clearTestDb, startTestDb, stopTestDb } from "./helpers/testDb";

beforeAll(startTestDb);
afterAll(stopTestDb);
afterEach(async () => {
  jest.restoreAllMocks();
  await clearTestDb();
});

const EMAIL = "gone@example.com";

/** A parent who has used everything that stores data. */
async function fullAccount() {
  const mailer = new FakeMailer();
  const app = createApp(testAppConfig({ mailer }));
  const org = await createOrganization("Test Center");
  await request(app).post("/auth/request-code").send({ email: EMAIL });
  const verified = await request(app).post("/auth/verify").send({ email: EMAIL, code: mailer.lastCode(), partnerCode: org.partnerCode });
  const token = verified.body.token as string;
  const childId = await createChild(app, token);
  const first = await request(app).post("/plans").set(auth(token)).send({ ...ANSWERS, childId, note: "we like songs" });
  await request(app).patch(`/plans/${first.body.id}/activities/0`).set(auth(token)).send({ done: true, reaction: "loved" });
  await request(app).post(`/plans/${first.body.id}/checkin`).set(auth(token)).send({ answers: first.body.checkIn.map(() => "yes") });
  // A replaced plan is hidden from the parent but still stored.
  await request(app).post("/plans").set(auth(token)).send({ ...ANSWERS, childId, regenerate: true, previousPlanId: first.body.id });
  await request(app).post("/auth/request-code").send({ email: EMAIL });
  const parentId = String((await Parent.findOne({ email: EMAIL }))!._id);
  return { app, token, childId, parentId };
}

/** Every document of every collection, so a new collection cannot be forgotten. */
async function everything(): Promise<[string, string][]> {
  const db = mongoose.connection.db!;
  const collections = await db.listCollections().toArray();
  return Promise.all(
    collections.map(async ({ name }): Promise<[string, string]> => [name, JSON.stringify(await db.collection(name).find().toArray())]),
  );
}

describe("delete my data leaves nothing behind", () => {
  it("removes every trace from every collection, and only the organization stays", async () => {
    const { app, token, childId, parentId } = await fullAccount();
    expect(await Plan.countDocuments({ parentId })).toBe(2);

    expect((await request(app).delete("/me").set(auth(token))).status).toBe(204);

    for (const [name, documents] of await everything()) {
      for (const trace of [EMAIL, parentId, childId, "Sunny", "we like songs"]) {
        expect({ name, trace, found: documents.includes(trace) }).toEqual({ name, trace, found: false });
      }
      if (name !== "organizations") expect({ name, documents }).toEqual({ name, documents: "[]" });
    }
  });

  it("stops the old token from reading or writing anything", async () => {
    const { app, token } = await fullAccount();
    await request(app).delete("/me").set(auth(token));
    expect((await request(app).get("/children").set(auth(token))).status).toBe(401);
    const create = await request(app).post("/children").set(auth(token)).send({ nickname: "Again", ageBand: "2-3", homeLanguages: [] });
    expect(create.status).toBe(401);
    expect((await request(app).delete("/me").set(auth(token))).status).toBe(401);
    expect(await Child.countDocuments()).toBe(0);
  });

  it("can be repeated after a failure part way through", async () => {
    const { app, token } = await fullAccount();
    jest.spyOn(Child, "deleteMany").mockRejectedValueOnce(new Error("database hiccup"));
    expect((await request(app).delete("/me").set(auth(token))).status).toBe(500);
    // The account is still there, so the parent can try again.
    expect(await Parent.countDocuments()).toBe(1);
    expect((await request(app).delete("/me").set(auth(token))).status).toBe(204);
    expect(await Parent.countDocuments()).toBe(0);
    expect(await Child.countDocuments()).toBe(0);
    expect(await Plan.countDocuments()).toBe(0);
  });
});
