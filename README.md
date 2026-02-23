# Keyboard Ninja

Тренувальний застосунок для швидкого друку: практика, гонка з ботом, статистика та історія результатів.

## Стек

- **Next.js 15** (App Router)
- **React 19**
- **TypeScript**
- **Zustand** (стан + persist у localStorage)
- **Tailwind CSS**
- **Framer Motion**
- **Lucide React**

## Можливості

- **Practice** — тренування без обмеження часу; результати зберігаються.
- **Race** — гонка з ботом (швидкість 40 / 80 / 120 WPM); перемога при фініші раніше бота.
- **Дві мови** — англійська (цитати з API) та українська (локальні тексти).
- **Віртуальна клавіатура** — підсвітка поточної клавіші та heatmap помилок.
- **Strict mode** — без Backspace, помилки не виправляти.
- **Обмеження часу** — 30 с, 1 хв, 2 хв або без обмеження.
- **Довжина тексту** — короткий, середній, довгий.
- **Пауза** — зупинка таймера під час тесту.
- **Звук** — клік по натисканню; вкл/викл та гучність (слайдер).
- **Тема** — світла / темна; збереження в localStorage.
- **Історія** — останні результати з GET/POST `/api/results`.
- **Гарячі клавіші** — `Ctrl+Enter` перезапуск, `Escape` фокус у поле вводу.

## Запуск

```bash
npm install
npm run dev
```

Відкрити [http://localhost:3000](http://localhost:3000).

## Скрипти

| Команда       | Опис              |
|---------------|-------------------|
| `npm run dev` | Режим розробки    |
| `npm run build` | Збірка продакшену |
| `npm run start` | Запуск після збірки |
| `npm run lint` | Перевірка ESLint  |

## API

- **GET `/api/text?lang=en|uk&length=short|medium|long`** — текст для друку (англійські цитати кешуються).
- **GET `/api/results`** — список збережених результатів.
- **POST `/api/results`** — збереження результату (body: `{ wpm: number, accuracy: number }`).

Результати зберігаються у файлі `db.json` (Node.js, async fs).

## Структура проєкту

```
src/
  app/              # Сторінки та API routes
  components/       # UI: TypingArea, VirtualKeyboard, StatsDashboard, RaceTrack, тощо
  hooks/            # useGhostEngine, useTypingSound
  lib/              # textService, db, translations, keyboardLayout, utils
  store/            # useTypingStore (Zustand)
```

## Ліцензія

Приватний проєкт.
