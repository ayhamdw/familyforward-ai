# Architecture

```mermaid
flowchart LR
  Parent(["Parent or caregiver"]) --> UI
  Partner(["Partner organization"]) -->|"own key, counts only"| Stats

  subgraph Phone["Android app (Expo)"]
    UI["Screens in EN / ES / AR"] --> Store["Plans, children, drafts cached on the phone"]
    Store --> Queue["Offline write queue"]
    UI --> Res["Bundled resources and activity library"]
    Token["Sign-in token in the secure store"]
  end

  Queue -->|"https + token"| API
  UI -->|"https + token"| API

  subgraph Server["API (Express)"]
    API["Routes: auth, children, plans, me"] --> Gen["Plan service"]
    Stats["/partners/stats: totals, under 5 hidden"]
    Gen --> Prompt["Prompt builder (note in memory only)"]
    Prompt --> LLM{"LLM_PROVIDER"}
    LLM -->|"mock (default)"| Mock["Mock generator (library)"]
    LLM -->|"claude (never run)"| Claude["Claude API"]
    Mock --> Val["Validator: strict schema"]
    Claude --> Val
    Val --> Filter["Word filter EN / ES / AR"]
    Filter -->|passes| Out["Plan"]
    Filter -->|"fails twice, error or timeout"| FB["Ready-made plan"]
    FB --> Out
  end

  API --> DB[("MongoDB Atlas")]
  Stats --> DB
  API --> Mail["Resend: sign-in code email"]
  Shared["packages/shared: schemas, activities, resources, word lists, fallback plan"] -.-> Phone
  Shared -.-> Server
```

If the server cannot be reached, the phone builds the same ready-made plan itself.

## Parts

| Folder | What it holds |
|---|---|
| `mobile/` | Expo app: `app/` routes, `src/features/` screens, `src/services/` API and sync, `src/storage/` stores, `src/i18n/` strings |
| `api/` | Express API: `routes/`, `generation/` (prompt, client, validator, filter), `models/`, `services/`, `evaluation/`, `scripts/` |
| `packages/shared/` | Zod schemas, the 30 activities, resources, safety word lists and the fallback plan, used by both |

## Data

| Collection | Holds | Removed |
|---|---|---|
| `parents` | email, sign-in dates, partner organization if a code was used | Delete my data |
| `children` | nickname, age band, home languages | Delete my data, or remove the child |
| `surveys` | survey choices (no free text) | with the child or parent |
| `plans` | the plan, done marks, reactions, check-in answers | with the child or parent |
| `authcodes` | hashes of email and code | after 10 minutes, or Delete my data |
| `organizations` | name, family code, hash of the stats key | by hand |
