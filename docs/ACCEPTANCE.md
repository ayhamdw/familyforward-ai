# Acceptance checklist

Version 1.0.0, December 25, 2026.

## Section 14 of the brief was not available

The close-out asked for the brief's Section 14 checklist. **The brief is not in this repository, on the build machine, or in the Google Drive, Notion or email searched**, so its checklist could not be read. It has not been reconstructed or guessed.

**This is therefore not a Section 14 sign-off.** The items below come from two sources that were available: the planned deliverables, product description and design constraints in the project README, and the v1.0 close-out request. Whoever holds the brief should add each Section 14 item here and mark it.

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
| English, Spanish and Arabic | **Partial** | All text exists in three languages. No native review. |
| Right-to-left Arabic | **Partial** | Built and unit tested; not checked on a device. |
| "Worth noticing" notes with affordable strategies | **Partial** | Fixed cards from simple rules. The health-note check missed 5 of 10 test notes. |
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
| Version 1.0.0, changelog, tag | Done | |
