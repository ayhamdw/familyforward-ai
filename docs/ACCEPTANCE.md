# Acceptance checklist

Version 1.0.1, December 25, 2026.

## Section 14 of the brief: not done

A line-by-line check against Section 14 was requested for 1.0.1. **It was not done, because the brief did not reach the build.** The request said it was attached, but only the request text arrived. No copy was found in this repository, on the build machine, or in the Google Drive, Notion or email searched. Its lines have not been reconstructed or guessed.

**This is therefore not a Section 14 sign-off.** The items below come from the planned deliverables, product description and design constraints in the project README, and from the two close-out requests. Whoever holds the brief should add each Section 14 line here and mark it.

**Done** means built and checked by an automated test or a command run on December 25, 2026. **Partial** means something is missing. **Not done** means it does not exist.

## Deliverables named in the README

| Item | Status | Reason |
|---|---|---|
| Working Android build | **Not done** | No APK was built (`eas build` was excluded). The Android JavaScript bundle exports. |
| Deployed API | **Not done** | No deployment URL is recorded and `mobile/eas.json` has placeholders. The production bundle starts and answers locally. |
| Repository with README, architecture diagram, setup guide | Done | |
| Safety and Quality Evaluation Report | **Partial** | [Safety report](SAFETY_REPORT.md) covers the library and word lists only. No AI model, no quality scoring, no native review. |

## Product

| Item | Status | Reason |
|---|---|---|
| Survey, then a week of activities for ages 2 to 5 | Done | Ready-made and mock plans. The README also says "2 to 12"; only 2 to 5 is built. |
| AI-written plans (Claude API) | **Partial** | Client, validator and filter are written and tested with a mock. Never run against Claude: there is no key. |
| Card for every written note (EN, ES, AR) | Done | Server, offline plan and demo. It does not mean the note was understood. |
| No 4-5 activities for ages 2-3 | Done | 4-5 year olds can still get 2-3 activities. |
| Plans without AI not marked as AI; real activity lengths | Done | Plans stored by 1.0.0 keep their old mark. |
| Comparison patterns in the word filter | **Partial** | Blocks the wordings from the first test; 1 of 9 new sentences. |
| English, Spanish and Arabic | **Partial** | All text exists in three languages. No native review. |
| Right-to-left Arabic | **Partial** | Built and unit tested; not checked on a device. |
| "Worth noticing" notes with affordable strategies | **Partial** | Fixed cards from simple rules. The word check matches 5 of 10 concerning test notes; every note gets the card. |
| Directory of free local resources | **Partial** | 30 entries. None checked by a person; 6 could not be loaded. |
| Offline reading of plans | **Partial** | Tested in code; not checked on a device. |

## Design constraints

| Item | Status | Reason |
|---|---|---|
| No medical, diagnostic or screening output | **Partial** | No listed term in 90 plans. The filter does not catch paraphrases, which matters once AI is on. |
| No child-facing accounts or screens | Done | |
| No advertising, no selling of data | Done | No ad or analytics library in the app. |
| Collect only what is needed | Done | Email, nickname, age band, home languages, survey choices, plan feedback, optional partner link. |

## Close-out request

| Item | Status | Reason |
|---|---|---|
| Optional partner code at signup | Done | New accounts only. |
| Totals endpoint per organization with its own key, counts under 5 hidden | Done | Tested. No real organization has used it. |
| 30 synthetic profiles, 90 plans, blocklist audit | Done | Fallback and mock generators only. |
| Rubric scoring | **Not done** | Needs people to score. |
| Native Spanish and Arabic review | **Not done** | Needs native readers. |
| Accessibility pass | **Partial** | Code review, fixes and tests. No TalkBack or large-font check on a phone. |
| Privacy page in EN, ES, AR | **Partial** | In the app. No native or legal review, no contact address, no public web copy. |
| Delete my data verified with tests | Done | Server, app logic and screen. Not checked in a real Atlas database. |
| Cost and pricing document | **Partial** | [Estimates](COSTS.md) only. No price for organizations has been set. |
| README, diagram, setup, handoff | Done | |
| Pilot materials in three languages | Done | Draft, not used. |
| Pilot | **Not done** | No families were involved. |
| Human review of content | **Not done** | |
| Versions 1.0.0 and 1.0.1, changelog, tags | Done | |
| Safety evaluation re-run after the fixes | Done | Same profiles, so no longer an independent test. |
| Acceptance rewritten against Section 14 | **Not done** | Brief not received. |
