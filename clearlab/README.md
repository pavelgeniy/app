# Clearlab — Lab Results Explained

Мобильное приложение (iPhone, потом Android): человек фотографирует бланк анализов или загружает PDF,
приложение читает каждый показатель, показывает норму и объясняет простыми словами на выбранном языке.
Графики по прошлым анализам, профили семьи, PDF-сводка для врача. Подписка через Apple / Google (RevenueCat).

Языки интерфейса и объяснений: English, Українська, Русский, Español, Deutsch, Français, Italiano, Polski, Português.
По умолчанию берётся язык телефона, сменить можно в «Настройках». Тексты лежат в `src/lib/i18n/` (один файл на язык).

## Что внутри

| Папка | Что это |
| --- | --- |
| `src/app/` | экраны (Expo Router): знакомство, оплата, вкладки «Анализы», «Динамика», «Настройки», сканирование, ручной ввод, отчёт, показатель |
| `src/lib/` | логика: хранение на телефоне, переводы, отправка бланка на сервер, графики, подписки, PDF |
| `worker/` | сервер на Cloudflare Workers: принимает фото/PDF, спрашивает Claude, возвращает показатели и объяснения; отдаёт страницы /privacy /terms /support |
| `store/` | иконка, скриншоты App Store и скрипты для них |

Все результаты хранятся только на телефоне. На сервер уходят страницы бланка только для чтения (после согласия
пользователя), они не сохраняются.

## Бесплатно и Premium

- Бесплатно: 1 сканирование, ручной ввод, просмотр отчётов.
- Premium (`premium` entitlement в RevenueCat): безлимит сканирований, динамика, профили семьи, PDF для врача.
- Пока ключи RevenueCat не заданы, приложение работает в тестовом режиме и всё открыто.

## Запуск для разработки

```bash
npm install
cp .env.example .env   # заполнить значения
npx expo start
```

## Сервер

```bash
cd worker
npm install
npx wrangler login
npx wrangler secret put ANTHROPIC_API_KEY   # ключ с console.anthropic.com
npx wrangler secret put APP_TOKEN           # любая длинная случайная строка
npx wrangler deploy
```

Адрес сервера и тот же `APP_TOKEN` записать в `.env` приложения (`EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_APP_TOKEN`).
Почта поддержки для страниц — `SUPPORT_EMAIL` в `worker/wrangler.toml`.

## Сборка и публикация (EAS)

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios
```

`bundleIdentifier` в `app.json` сейчас `com.clearlabapp.labs` — должен совпадать с приложением в App Store Connect.

## Проверки

```bash
npm run typecheck
npx eslint src
cd worker && npx tsc --noEmit
```
