import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { ApiError } from "../lib/apiError";
import { rateLimitedHandler } from "../middleware/rateLimit";
import { Organization } from "../models";
import { hashStatsKey, organizationStats } from "../services/partner.service";

/** Aggregate counts for one organization, chosen by its key. Nothing about any single family leaves here. */
export function partnersRouter(): Router {
  const router = Router();
  router.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: "draft-8", legacyHeaders: false, handler: rateLimitedHandler }));

  router.get("/stats", async (req, res, next) => {
    try {
      const [scheme, key] = (req.headers.authorization ?? "").split(" ");
      // The key is 256 random bits, so looking it up by its hash does not leak it through timing.
      const org = scheme === "Bearer" && key ? await Organization.findOne({ statsKeyHash: hashStatsKey(key) }) : null;
      if (!org) {
        throw new ApiError(401, "unauthorized", "A valid organization key is required.");
      }
      res.set("Cache-Control", "no-store");
      res.json({ organization: org.name, ...(await organizationStats(org._id)) });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
