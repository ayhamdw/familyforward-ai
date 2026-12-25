# Setup guide

## You need

- Node 20 or newer and npm
- A MongoDB database (a free Atlas cluster works). Tests start their own in memory.
- For the app: an Android phone with Expo Go 58 or newer, or an emulator

## 1. Install and check

```
git clone https://github.com/ayhamdw/familyforward-ai.git
cd familyforward-ai
npm install
npm run typecheck -w api && npm run lint -w api && npm test -w api
cd mobile && npx expo start   # once, to generate route types; stop it with Ctrl+C
npm run typecheck && npm run lint && npm test
```

The first API test run downloads a MongoDB binary.

## 2. Run the API

```
cp api/.env.example api/.env
```

Fill in `MONGODB_URI`, `DB_NAME=familyforward_dev`, and two different random secrets of 32 characters or more for `JWT_SECRET` and `CODE_HMAC_SECRET`:

```
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Then, from the repo root:

```
PORT=3001 npm run dev -w api
curl -i http://localhost:3001/health/db      # expect {"db":"up"}
```

Without `RESEND_API_KEY`, the sign-in code prints in the API terminal (development only). Leave `LLM_PROVIDER=mock`.

## 3. Run the app

A phone cannot reach `localhost` and Android blocks plain http, so give the API an https address (a tunnel, or a deployment). Then:

```
cp mobile/.env.example mobile/.env     # set EXPO_PUBLIC_API_URL
cd mobile && npx expo start
```

## 4. Deploy and build

- API on Render: settings and variables are in [api/README.md](../api/README.md#deploy-to-render).
- Android APK: [BUILD.md](BUILD.md). It needs your own Expo account. It was not run for 1.0.0.

## 5. Add a partner organization

```
npm run create-org -w api -- "Organization name"
```

It writes to the database named in `api/.env` and prints the family code and the stats key once.

## Never commit

`api/.env`, `mobile/.env`, keys, keystores. `.gitignore` covers them; check `git status` anyway.
