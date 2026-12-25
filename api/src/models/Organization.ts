import { Schema, model, type InferSchemaType } from "mongoose";

/** A partner organization. It can read aggregate counts only, with its own key. */
const organizationSchema = new Schema({
  name: { type: String, required: true },
  // TODO: placeholder until partner organizations are confirmed.
  contact: { type: String, default: "" },
  /** Given to families to type at signup. Not a secret. */
  partnerCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
  /** SHA-256 of the organization's stats key. The key itself is never stored. */
  statsKeyHash: { type: String, required: true, unique: true },
});

export type OrganizationDoc = InferSchemaType<typeof organizationSchema>;
export const Organization = model("Organization", organizationSchema);
