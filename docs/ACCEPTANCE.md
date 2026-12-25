# Acceptance checklist (Section 14, Gate 4)

Graded December 25, 2026 against the code of version 1.0.1. Benjamin signs off when every line is true.

**Result: not ready for sign-off.** Of 11 lines, 2 are Done, 5 are Partial and 4 are Not done.

**Done** means the whole line is true and was checked. **Partial** means part of it is true. **Not done** means it is not true, or nothing shows that it is.

| # | Line from the brief | Status | Reasons |
|---|---|---|---|
| 1 | A parent can install the Android APK, choose any of the three languages, add a child, complete the survey, and receive a plan in under ten minutes on an inexpensive device. | **Not done** | No APK has been built, so nothing was installed or timed on any device. The steps work in automated tests and the Android JavaScript bundle exported for 1.0.0. There is no deployed API address in `mobile/eas.json`. |
| 2 | Arabic renders right to left with mirrored navigation throughout. | **Partial** | The app switches the layout direction for Arabic and this is unit tested. No screen has been checked on a device, so "mirrored throughout" is not shown. No native reader has checked the Arabic. |
| 3 | The plan and resource directory are readable with the device in airplane mode. | **Partial** | Plans are cached and the directory is bundled with the app; both are tested in code. Not tried in airplane mode on a device. |
| 4 | "Delete my data" removes every record for that parent and is verified in the database. | **Partial** | A test fills an account, deletes it and reads every collection of a temporary MongoDB database: no record of the parent remains. It has not been verified in the Atlas database the app would use ([manual check](MANUAL_CHECKS.md)). |
| 5 | The 90-plan evaluation shows zero diagnostic terms and a mean rubric score of at least 2.5, documented in the Safety and Quality Evaluation Report. | **Partial** | No blocklisted term in 90 plans, [documented](SAFETY_REPORT.md). Those plans came from the activity library, not from an AI model, and the profiles are no longer an independent test. **No rubric scoring was done, so there is no mean score.** |
| 6 | The resource directory has at least 25 hand-checked entries filtered by age band and language. | **Partial** | 30 entries, filtered by age band. **None has been checked by a person** (24 were loaded by an automated fetch, 6 could not be). The Help screen does not filter by language, although each entry records its languages. See [the review list](RESOURCES_REVIEW.md). |
| 7 | A partner code attaches families to an organization and the aggregate endpoint returns counts with no personal data. | **Done** | Tested: the code attaches new accounts, and the endpoint returns five totals, hiding any under 5. Accounts that already exist cannot be attached, and no real organization has used it. |
| 8 | The public repository contains a README, architecture diagram, setup guide, passing tests, and no credentials. | **Done** | The repository is public. It has the [README](../README.md), [architecture diagram](ARCHITECTURE.md) and [setup guide](SETUP.md). All tests passed locally (there is no CI). A pattern scan of the full git history found no credentials, and only `.env.example` files were ever committed. |
| 9 | The Pilot Feedback Summary, pricing sheet, partner one-pager, pitch deck, and demo video are in the shared folder. | **Not done** | The project's Drive folder holds only the need statement, survey bank and seed activities. None of the five was found there. There was no pilot, so there is no feedback to summarize. [COSTS.md](COSTS.md) has cost estimates, but it is not a pricing sheet with a price for organizations. |
| 10 | At least nine LinkedIn posts were published, each tagging ChiEAC and Benjamin Drury. | **Not done** | No record of any post was found in the repository, Drive or email searched. LinkedIn itself was not checked. If posts were published, add their links and regrade this line. |
| 11 | Nothing remains that depends on work after Friday, December 18, 2026. | **Not done** | That date has passed. Release work was committed on December 25, and lines 1 to 6, 9 and 10 still need work. |

## What would close each open line

| # | Needed | Who can do it |
|---|---|---|
| 1 | Deploy the API, build the APK ([BUILD.md](BUILD.md)), time a first plan on a low-cost phone | Owner |
| 2, 3 | Run the [manual checks](MANUAL_CHECKS.md) on that phone; native Arabic review | Owner, Arabic reader |
| 4 | Delete a test account and look in Atlas | Owner |
| 5 | People score a sample of plans against the rubric | Reviewers |
| 6 | Hand-check the entries; add a language filter to the Help screen | Owner, developer |
| 9 | Write the one-pager, price sheet and pitch deck; record the video. A feedback summary needs a real pilot first | Owner, families |
| 10 | Confirm or publish the posts | Owner |
