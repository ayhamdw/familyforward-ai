export type Lang = "en" | "es" | "ar";

export type BlocklistFile = {
  lang: Lang;
  /** Whole words or phrases, matched case-insensitively (Latin: accent-insensitive; Arabic: marks and letter forms normalized). */
  terms: readonly string[];
  /** Short acronyms matched only as UPPERCASE whole tokens, so ordinary words like "add" never match. */
  uppercaseOnly: readonly string[];
  /**
   * Regular expressions for sentences no fixed term covers, such as comparisons with other children.
   * Written against normalized text: lowercase, no accents or apostrophes; Arabic alef, ya and ta
   * marbuta unified.
   */
  patterns?: readonly BlockPattern[];
};

/** `describes` is what the model is told to avoid on a retry. */
export type BlockPattern = { id: string; source: string; describes: string };

export type AllowEntry = { lang: Lang; phrase: string };
