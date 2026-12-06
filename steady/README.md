# Steady — GLP-1 Tracker

Мобильное приложение (iPhone, позже Android) для людей на Ozempic, Wegovy, Mounjaro и Zepbound:
дневник доз и мест укола, вес, белок по фото еды (AI), вода, самочувствие, отчёт PDF для врача.
Подписка через Apple / Google (RevenueCat).

## Что внутри

| Папка | Что это |
| --- | --- |
| `src/app/` | экраны (Expo Router): анкета, экран оплаты, вкладки «Сегодня», «Дневник», «Прогресс», «Профиль», окна добавления записей |
| `src/lib/` | логика: хранение данных на телефоне, расчёт плана, напоминания, подписки, отчёт PDF |
| `worker/` | маленький сервер на Cloudflare Workers: принимает фото еды, спрашивает Claude, возвращает белок и калории |

Все данные пользователя хранятся только на телефоне. На сервер уходит лишь фото еды для оценки, и оно не сохраняется.

## Бесплатно и Premium

- Бесплатно: анкета, дневник доз, напоминания, вес.
- Premium (`premium` entitlement в RevenueCat): еда по фото, белок и вода, самочувствие, графики, отчёт PDF.
- Пока ключи RevenueCat не заданы, приложение работает в тестовом режиме и всё открыто.

## Запуск для разработки

```bash
npm install
cp .env.example .env   # заполнить значения
npx expo start
```

Посмотреть на iPhone можно в приложении Expo Go (отсканировать QR-код). Покупки и уведомления
полностью работают только в сборке EAS (development или TestFlight), не в Expo Go.

## Сервер распознавания еды

```bash
cd worker
npm install
npx wrangler login
npx wrangler secret put ANTHROPIC_API_KEY   # ключ с console.anthropic.com
npx wrangler secret put APP_TOKEN           # любая длинная случайная строка
npx wrangler deploy
```

Адрес сервера и тот же `APP_TOKEN` записать в `.env` приложения.

## Сборка и публикация (EAS)

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios
```

Перед первой сборкой проверить `bundleIdentifier` в `app.json` (сейчас `com.steadyapp.glp1`) —
он должен совпадать с приложением в App Store Connect.

## Страницы для App Store

Тот же сервер отдаёт страницы, которые требует Apple:
`<адрес сервера>/privacy`, `/terms`, `/support`. Адрес почты поддержки задаётся в `worker/wrangler.toml` (`SUPPORT_EMAIL`).
Приложение берёт эти ссылки само из `EXPO_PUBLIC_FOOD_API_URL`.

Иконка, скриншоты и скрипты для них лежат в `store/`.

## Проверки

```bash
npm run typecheck
npx eslint src
```
