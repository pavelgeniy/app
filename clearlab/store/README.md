# App Store assets

- `screenshots-6.9/` — 1290×2796 screenshots for App Store Connect (6.9" iPhone). Apple scales them for smaller phones.
- `icon.js` — regenerates the app icon, splash and Android icons into `assets/images/` (`node store/icon.js $PWD/assets/images`).
- `shots.js` + `market.js` — regenerate screenshots: `npx expo export -p web --output-dir /tmp/web`, then
  `node store/shots.js /tmp/web /tmp/raw 3 index,report/r3,trends,marker/ldl%20cholesterol,onboarding` and `node store/market.js /tmp/raw store/screenshots-6.9`.
