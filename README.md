# Apps

Two Expo (React Native) apps live in this repository, each in its own folder:

| Folder | App | What it does |
|---|---|---|
| [`steady/`](steady/) | Steady — GLP-1 Tracker | Injection log, weight, protein from meal photos, progress, PDF report |
| [`clearlab/`](clearlab/) | Clearlab — Lab Results Explained | Photo or PDF of lab results explained in plain language, 9 languages |

Each folder is a complete project with its own `package.json`, `app.json`, `eas.json` and a Cloudflare Worker in `worker/`.
Run every command from inside the app's folder, for example:

```sh
cd steady
npm install
npx expo start
```

Expo account (owner): `pavelbrunkis-team`.
