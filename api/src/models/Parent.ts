import { Schema, model, type InferSchemaType } from "mongoose";

const parentSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  createdAt: { type: Date, required: true, default: () => new Date() },
  lastLoginAt: { type: Date },
  // Set only at signup, from a partner code. Used for aggregate counts and nothing else.
  organizationId: { type: Schema.Types.ObjectId, ref: "Organization", index: true },
});

export type ParentDoc = InferSchemaType<typeof parentSchema>;
export const Parent = model("Parent", parentSchema);
