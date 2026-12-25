# Handoff, version 1.0.1

December 25, 2026. For whoever takes over FamilyForward AI.

## Where things stand

The code for the app and the API is complete for a first version and passes its automated checks. **It is not ready for families.** No AI model has been run, no parent has used it, no one has reviewed the Spanish, the Arabic or the activities, no Android build has been made and no deployed API is recorded in this repository.

| Works, and checked by tests or a local run | Not done or not verified |
|---|---|
| Sign-in by emailed code, children, survey, plans, check-in, offline use | Real email delivery through Resend |
| Ready-made and mock plans in EN, ES, AR | Any plan written by a real AI model |
| Word filter and strict plan schema | Protection against paraphrased comparisons or advice |
| Delete my data (API, app logic and screen) | Checking the deletion in a real Atlas database |
| Partner code and totals endpoint | Any real partner organization |
| API production bundle starts and answers; Android JavaScript bundle exports | An APK on a phone, right-to-left layout, TalkBack |

## Do these first, in order

1. **Safety.** Work through [SAFETY_REPORT.md](SAFETY_REPORT.md) section 5. The word filter misses most reworded comparisons, and 5 of 10 concerning test notes would still be sent to an AI model.
2. **Native review** of Spanish and Arabic: app strings, activities, plan sentences, word lists, privacy page, pilot materials.
3. **Professional review** of the 30 activities, their age bands and safety lines.
4. **Resources.** None of the 30 entries has been checked by a person; 6 could not even be loaded. See [RESOURCES_REVIEW.md](RESOURCES_REVIEW.md).
5. **Deploy** the API, put its https address in `mobile/eas.json`, build the APK ([BUILD.md](BUILD.md)) and go through [MANUAL_CHECKS.md](MANUAL_CHECKS.md).
6. **Privacy and legal.** Have someone qualified read the privacy page, decide on a contact address, publish a public web copy, and agree terms with any partner. No legal review has been done.

## Known problems

| Problem | Effect |
|---|---|
| Ages 4-5 often get 2-3 activities | 65 of 312 activities in the evaluation |
| Ready-made plans often differ from the chosen focus or length | 63 and 158 of 312 activities in the evaluation |
| Every written note gets the teacher or pediatrician card | Parents may learn to ignore it |
| Mock generator ignores "loved" and "didn't work" | The next week does not adapt until a plan falls back or AI is on |
| Free Render sleeps and takes about a minute to wake; the app waits 30 seconds | First parent after a quiet spell gets the plan built on the phone |
| Server may take up to 40 seconds (two 20-second tries); the app waits 30 | Parent sees a phone-built plan while the server saves another |
| The code does not set model thinking; answers are capped at 4,000 tokens | Higher cost and cut-off answers possible. See [COSTS.md](COSTS.md) |
| Stats keys cannot be rotated or revoked except by editing the database | |
| `expo-doctor` reports 10 packages behind on patch versions (December 25, 2026) | Run `npx expo install --fix` and retest before building |
| Old and replaced plans are never purged | Storage grows |

## Accounts and secrets to hand over

No secrets are in the repository. The next owner needs their own, or a private transfer, of: the GitHub repository, MongoDB Atlas, Resend (and a verified sender domain), Render, Expo, and, only if AI is turned on, an Anthropic account with a spending limit.

## Costs

About $7 a month for a small pilot's hosting, plus AI cost if turned on. All estimates: [COSTS.md](COSTS.md).

## More

[ARCHITECTURE.md](ARCHITECTURE.md) · [SETUP.md](SETUP.md) · [DECISIONS.md](DECISIONS.md) · [ACCEPTANCE.md](ACCEPTANCE.md) · [pilot materials](pilot/README.md)
