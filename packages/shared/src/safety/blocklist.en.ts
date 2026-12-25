import type { BlocklistFile } from "./types";

// English starter list (Appendix C) plus the contract's own bans: norms, milestones, "at risk".
export const blocklistEn: BlocklistFile = {
  lang: "en",
  terms: [
    "ADHD", "attention deficit", "autism", "autistic", "spectrum", "dyslexia", "dyslexic", "dyscalculia",
    "dysgraphia", "learning disability", "learning disorder", "developmental delay", "speech delay",
    "language delay", "language disorder", "apraxia", "sensory processing", "oppositional", "anxiety disorder",
    "depression", "depressed", "intellectual disability", "cognitive impairment", "gifted", "diagnosis",
    "diagnose", "diagnosed", "disorder", "syndrome", "deficit", "delayed", "behind for his age",
    "behind for her age", "behind other children", "at risk for", "symptom", "symptoms", "condition",
    "screening", "screen for", "assessment", "evaluation for", "red flag", "warning sign", "abnormal",
    "not normal",
    // Contract rule 2: no norms, milestones or labels like "at risk".
    "milestone", "milestones", "at risk", "grade level", "on track", "off track", "late talker",
    "slow learner", "below average", "above average",
  ],
  uppercaseOnly: ["ADD", "ODD", "OCD"],
  patterns: [
    {
      id: "behind_others",
      source: "behind (?:the )?(?:other|most) (?:kids|children)|behind (?:his|her|their) (?:peers|classmates|age)",
      describes: "saying a child is behind others",
    },
    {
      id: "children_this_age",
      source: "(?:kids|children|toddlers|preschoolers) (?:(?:of|at) )?(?:this|that|his|her|their|your childs|the same) age",
      describes: "what children of this age do",
    },
    {
      id: "compared_with_others",
      source: "(?:compared (?:to|with)|than|unlike) (?:the )?(?:other|most) (?:kids|children)",
      describes: "comparisons with other children",
    },
    {
      id: "should_by_now",
      source: "should [^.!?]{0,60}?(?:by now|by (?:this|that) age|by age \\d+)|by (?:now|this age|that age)[^.!?]{0,40}? should",
      describes: "what a child should be doing by now",
    },
  ],
};
