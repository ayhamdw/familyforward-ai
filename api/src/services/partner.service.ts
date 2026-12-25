import { createHash, randomBytes, randomInt } from "node:crypto";
import type { Types } from "mongoose";
import { Child, Organization, Parent, Plan } from "../models";

/** Counts below this are never reported, and neither is any count drawn from fewer families. */
export const MIN_REPORTABLE = 5;

// No 0/O or 1/I: families type this from paper.
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 8;

export const hashStatsKey = (key: string): string => createHash("sha256").update(key).digest("hex");

/** Creates an organization. The stats key is returned once and only its hash is stored. */
export async function createOrganization(name: string): Promise<{ id: string; partnerCode: string; statsKey: string }> {
  const partnerCode = Array.from({ length: CODE_LENGTH }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("");
  const statsKey = randomBytes(32).toString("base64url");
  const org = await Organization.create({ name, partnerCode, statsKeyHash: hashStatsKey(statsKey) });
  return { id: String(org._id), partnerCode, statsKey };
}

/** null means suppressed. */
export type PartnerStats = {
  minimumReportable: number;
  families: number | null;
  childProfiles: number | null;
  weeklyPlans: number | null;
  activitiesDone: number | null;
  checkInsCompleted: number | null;
};

type Tally = { total: number; families: number };

/** A count is shown only if it, and the number of families behind it, are both at least the minimum. */
export function suppress({ total, families }: Tally): number | null {
  return total >= MIN_REPORTABLE && families >= MIN_REPORTABLE ? total : null;
}

/** Sums rows that hold one family each. */
const tally = (rows: { n: number }[]): Tally => ({ total: rows.reduce((sum, r) => sum + r.n, 0), families: rows.length });

export async function organizationStats(organizationId: Types.ObjectId): Promise<PartnerStats> {
  const ids = await Parent.find({ organizationId }).distinct("_id");
  const mine = { parentId: { $in: ids } };
  // Replaced plans are hidden from families, so they are not counted.
  const live = { ...mine, replacedAt: null };
  const perFamily = { $group: { _id: "$parentId", n: { $sum: 1 } } };

  const [children, plans, done, checkIns] = await Promise.all([
    Child.aggregate<{ n: number }>([{ $match: mine }, perFamily]),
    Plan.aggregate<{ n: number }>([{ $match: live }, perFamily]),
    Plan.aggregate<{ n: number }>([{ $match: live }, { $unwind: "$days" }, { $match: { "days.done": true } }, perFamily]),
    Plan.aggregate<{ n: number }>([{ $match: { ...live, "checkInAnswers.0": { $exists: true } } }, perFamily]),
  ]);

  return {
    minimumReportable: MIN_REPORTABLE,
    families: suppress({ total: ids.length, families: ids.length }),
    childProfiles: suppress(tally(children)),
    weeklyPlans: suppress(tally(plans)),
    activitiesDone: suppress(tally(done)),
    checkInsCompleted: suppress(tally(checkIns)),
  };
}
