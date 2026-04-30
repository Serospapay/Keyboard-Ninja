# Keyboard Ninja

## 1. Опис проєкту

Keyboard Ninja — це веб-тренажер швидкого друку. Користувач набирає текст (цитати англійською або українською), бачить у реальному часі WPM і точність, може тренуватися без обмежень або змагатися з ботом, який «біжить» з обраною швидкістю. Якщо встигнув набрати текст раніше — перемога, якщо бот перший — поразка.

Усе зведено в один інтерфейс: вибір режиму, таймер, довжина тексту, стригий режим (без Backspace), тема, звук, історія результатів. Окремий бекенд не потрібен — Next.js дає і сторінки, і API для текстів та збереження результатів.

---

## 2. Стек технологій

- **Next.js 15 (App Router)** — один репозиторій для фронту й API, зручна маршрутизація та збірка. API routes викликаються з того ж домену, без CORS.
- **React 19** — поточна версія з очікуваною довгою підтримкою та хорошою сумісністю з бібліотеками.
- **TypeScript** — типізація стану й API зменшує помилки і спрощує рефакторинг, особливо в store з багатьма полями.
- **Zustand** — один глобальний store замість купи контекстів; мало коду, зручні селектори. Через **persist** налаштування (мова, тема, гучність тощо) переживають перезавантаження сторінки.
- **Tailwind CSS** — верстка без окремих CSS-файлів, тема через змінні, швидкі зміни без пошуку по класах.
- **Framer Motion** — анімації каретки, модалок і перемикачів; **layout** дозволяє каретці плавно переміщатися за позицією без ручного позиціонування.
- **Lucide React** — легкі іконки для хедера (мова, тема, звук, історія), щоб не перевантажувати інтерфейс текстом.

---

## 3. Архітектура

Клієнт — це одна головна сторінка (React), яка тянет текст з **GET `/api/text`** і віддає результати в **POST `/api/results`**. Серверна частина — лише ці два route та файл `db.json`; читаємо/пишемо через `fs/promises`, щоб не блокувати поток.

Усе «живе» в одному Zustand-сторі: текст, введення, таймер, WPM, точність, режим (practice/race), стан гонки, налаштування. Компоненти підписані на окремі поля через селектори (`useTypingStore(s => s.wpm)`), тож ре-рендеряться лише коли змінюється те, що їм потрібно. Окремих моделей і контролерів немає — логіка в actions стора та в хуках (useGhostEngine, useTypingSound), UI лише відображає стан і викликає actions.

Налаштування зберігаються в браузері (Zustand persist у localStorage), результати тестів — на сервері в `db.json` через API. Так не потрібна база даних, а користувач не втрачає вибір мови чи теми.

---

## 4. Структура проєкту

```
keybord/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── results/route.ts    # GET/POST результатів (db.json)
│   │   │   └── text/route.ts       # GET текст за lang + length, кеш цитат
│   │   ├── fonts/                  # Локальні шрифти (Geist)
│   │   ├── globals.css             # CSS-змінні теми, Tailwind
│   │   ├── layout.tsx              # Корінь, шрифти, ThemeSync
│   │   └── page.tsx                # Головна: header, pills, Stats/RaceTrack, TypingArea, Keyboard
│   ├── components/
│   │   ├── common/
│   │   │   └── ThemeSync.tsx       # Синхрон theme з document.documentElement (light/dark)
│   │   ├── keyboard/
│   │   │   └── VirtualKeyboard.tsx # Віртуальна клавіатура, heatmap, підсвітка наступної клавіші
│   │   ├── race/
│   │   │   └── RaceTrack.tsx       # Дві доріжки: бот і користувач (режим Race)
│   │   └── stats/
│   │       ├── ResultsHistory.tsx  # Бічна панель історії (GET /api/results)
│   │       ├── SimpleLineChart.tsx # Міні-графік WPM по часу
│   │       └── StatsDashboard.tsx  # WPM, точність, помилки + графік
│   ├── hooks/
│   │   ├── useGhostEngine.ts       # requestAnimationFrame-логіка «примари» в Race
│   │   └── useTypingSound.ts       # Web Audio API, клік по натисканню, гучність
│   ├── lib/
│   │   ├── db.ts                   # Асинхронна робота з db.json (getResults, addResult)
│   │   ├── keyboardLayout.ts       # Розкладки EN/UK (KeyConfig[][])
│   │   ├── textService.ts          # fetchText(lang, length) -> /api/text
│   │   ├── translations.ts         # EN/UK рядки інтерфейсу
│   │   └── utils.ts                # cn() (clsx + tailwind-merge)
│   └── store/
│       └── useTypingStore.ts       # Zustand store + persist
├── docs/
│   └── ARCHITECTURE.md             # Цей документ
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## 5. Хронологія розробки

### Етап 1: Ініціалізація та базова верстка

Стартували з Next.js і App Router, підключили Tailwind і шрифти. Головна сторінка одразу зібрана з тих блоків, які будуть потрібні: логотип і перемикач Practice/Race зверху, під ними — блок статистики (або гоночна траса в режимі Race), по центру область для тексту, внизу віртуальна клавіатура. Стан для режиму вже планувався глобальний — тому логічно було далі ввести один store.

**Код:**

```tsx
// src/app/page.tsx (фрагмент)
<main className="h-screen w-full bg-background text-foreground flex flex-col overflow-hidden">
  <div className="relative z-10 flex flex-col h-full max-w-6xl mx-auto w-full p-6 gap-4">
    <header className="flex items-center justify-between py-3 shrink-0">
      <h1 className="text-2xl font-black tracking-tighter uppercase">
        {t.title} <span className="text-primary">{t.subtitle}</span>
      </h1>
      <div className="flex bg-secondary/30 rounded-lg p-1 gap-0.5" role="tablist">
        <button onClick={() => setMode('practice')} ...>{t.practice}</button>
        <button onClick={() => setMode('race')} ...>{t.race}</button>
      </div>
    </header>
    <div className="flex-1 flex flex-col justify-center gap-8 min-h-0">
      <div className="shrink-0">{mode === 'race' ? <RaceTrack /> : <StatsDashboard />}</div>
      <div className="flex-1 flex items-center justify-center min-h-0"><TypingArea /></div>
      <div className="shrink-0 pb-4"><VirtualKeyboard /></div>
    </div>
  </div>
</main>
```

Важливо тут — розклад по висоті. Контейнер це flex-col, а у середнього блоку стоїть `min-h-0`: без нього flex-діти можуть роздуватися і з’являється скрол. Так header і клавіатура залишаються фіксованими, а typing area займає те, що залишилось. Режим зроблений табами (`role="tablist"`) заради доступності. Текст інтерфейсу береться з `TRANSLATIONS[language]` — з самого початку закладено дві мови.

---

### Етап 2: Глобальний стейт та логіка набору

Додали Zustand і винесли туди текст, введення користувача, час старту, WPM, точність, помилки. Центр ваги — одна функція `setUserInput`: при кожній зміні рядка вводу ми порівнюємо його з оригіналом посимвольно, рахуємо помилки й accuracy, по часу від старту (мінус пауза) — WPM за класичною формулою «символи / 5 / хвилини». Кожні 5 символів або в кінці тесту додаємо точку в масив history — з нього потім будується міні-графік і heatmap по клавішах. Таймер стартує при першому натисканні.

**Код:**

```ts
// src/store/useTypingStore.ts (фрагмент setUserInput)
const errors = input.split('').reduce((acc, char, i) => (char !== text[i] ? acc + 1 : acc), 0);
const accuracy = input.length > 0 ? Math.max(0, ((input.length - errors) / input.length) * 100) : 100;
const timeElapsed = (now - newStartTime - totalPausedMs) / 1000 / 60;
const wpm = timeElapsed > 0 ? Math.round((input.length / 5) / timeElapsed) : 0;
const newIsFinished = input.length === text.length;
// ...
if (input.length % 5 === 0 || newIsFinished) {
  newHistory = [...history, { name: Math.round(timeElapsed * 60).toString(), value: wpm }];
}
set({ userInput: input, startTime: newStartTime, errors, accuracy, wpm, isFinished: newIsFinished, history: newHistory, ... });
```

Час наростає лише коли користувач реально друкує: з екрану віднімаємо `totalPausedMs`, тому пауза не крутить WPM. Точки в history з кроком по 5 символів дають достатньо даних для графіка, але не перевантажують стейт. Помилки й accuracy — просте порівняння з оригіналом; WPM — універсальна формула «5 символів = одне слово».

---

### Етап 3: Джерело текстів та API

Текст вирішили брати з сервера: клієнт викликає `fetchText(lang, length)`, store підставляє це в запит на наш же **GET `/api/text`**. Для англійської підтягуємо цитати з зовнішнього API, для української — з локального масиву. На API зробили in-memory кеш на хвилину, щоб не бити зовнішній сервіс при кожному «новий текст». Довжину обмежуємо за кількістю символів (short/medium/long), але обрізаємо по останньому пробілу — щоб не обрізати слово на пів.

**Код:**

```ts
// src/lib/textService.ts
export const fetchText = async (language: Language, length: TextLength = 'medium'): Promise<string> => {
  const base = typeof window !== 'undefined' ? '' : process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const response = await fetch(`${base}/api/text?lang=${language}&length=${length}`);
  if (!response.ok) throw new Error('Failed to fetch text');
  const { text } = await response.json();
  return text;
};
```

```ts
// src/app/api/text/route.ts (фрагмент)
const LENGTH_LIMITS: Record<string, number> = { short: 80, medium: 220, long: 500 };
function trimToLength(s: string, maxChars: number): string {
  if (s.length <= maxChars) return s;
  const trimmed = s.slice(0, maxChars);
  const lastSpace = trimmed.lastIndexOf(' ');
  return lastSpace > maxChars * 0.6 ? trimmed.slice(0, lastSpace + 1) : trimmed;
}
// для en: getCachedOrFetch(cacheKey) або fetch(QUOTABLE_API_URL), потім trimToLength(text, maxChars)
```

На клієнті `base` порожній — використовується відносний URL, тож той самий хост. Якщо колись потрібно буде викликати fetch з сервера (SSR), достатньо задати `NEXT_PUBLIC_APP_URL`. Вся робота з Quotable і кешем залишається в route — клієнт просто отримує готовий текст. У `trimToLength` шукаємо останній пробіл у обрізаному рядку; якщо він не в кінці (наприклад, занадто далеко) — повертаємо обріз без гарантії цілого слова, інакше обрізаємо по пробілу.

---

### Етап 4: Режим Race та «примара»

У режимі гонки з’явилися дві смуги прогресу: користувач і бот. Бот рухається з фіксованою швидкістю (ghostWpm, у WPM; переводимо в символи за хвилину як WPM×5). Хук useGhostEngine у стані race/racing запускає цикл через requestAnimationFrame: кожен кадр бере поточний startTime з store, рахує, скільки «символів» бот уже мав би набрати за цей час, переводить це в відсотки від довжини тексту і оновлює ghostProgress. Якщо прогрес досяг 100 — ставимо поразку. Перемога ж визначається в setUserInput: коли користувач дописав до кінця текст у режимі race.

**Код:**

```ts
// src/hooks/useGhostEngine.ts (фрагмент)
const updateGhost = () => {
  const startTime = useTypingStore.getState().startTime;
  if (!startTime || textLength === 0) { rafIdRef.current = requestAnimationFrame(updateGhost); return; }
  const now = Date.now();
  const elapsedMinutes = (now - startTime) / 1000 / 60;
  const expectedChars = ghostWpm * 5 * elapsedMinutes;
  const progress = Math.min(100, (expectedChars / textLength) * 100);
  useTypingStore.getState().setGhostProgress(progress);
  if (progress >= 100) useTypingStore.getState().setGameState('lost');
  else rafIdRef.current = requestAnimationFrame(updateGhost);
};
rafIdRef.current = requestAnimationFrame(updateGhost);
```

У колбеку RAF ми навмисно читаємо store через getState(), а не через хук: якщо підписати хук на startTime або text, ефект перезапускався б занадто часто і можна було б отримати кілька паралельних циклів. Так ми лише реагуємо на зміну mode, gameState, ghostWpm і textLength. Прогрес бота — чиста математика від часу; ніякої «штучної інтелекції», просто лінійний рух.

---

### Етап 5: Персистенція результатів та налаштувань

Результати тесту (WPM і accuracy) після фінішу відправляємо на **POST `/api/results`**; історія підвантажується в бічній панелі через GET. На сервері результати пишемо в `db.json` через асинхронний fs (getResults, addResult, ensureDb при першому зверненні). Окрему БД не піднімали — для диплому й невеликої кількості користувачів файлу достатньо.

Налаштування (мова, тема, гучність, strict, тривалість, довжина тексту) зберігаємо в браузері. Zustand persist дозволяє вибрати, що саме писати в localStorage: через partialize в persist потрапляють лише ці поля. Текст, введення, історія поточного тесту тощо не зберігаємо — вони тимчасові, і не треба засмічувати localStorage.

**Код:**

```ts
// src/store/useTypingStore.ts
export const useTypingStore = create<TypingState>()(
  persist(
    (set, get) => ({ /* state + actions */ }),
    {
      name: STORAGE_KEY,
      partialize: (s) => ({
        language: s.language,
        soundEnabled: s.soundEnabled,
        soundVolume: s.soundVolume,
        strictMode: s.strictMode,
        testDurationSec: s.testDurationSec,
        textLength: s.textLength,
        theme: s.theme,
      }),
    }
  )
);
```

```ts
// src/lib/db.ts (фрагмент)
export async function addResult(result: Omit<Result, 'id' | 'date'>): Promise<Result> {
  await ensureDb();
  const data = await fs.readFile(DB_PATH, 'utf-8');
  const db = JSON.parse(data) as DB;
  const newResult: Result = { id: Math.random().toString(36).substring(2, 11), date: new Date().toISOString(), ...result };
  db.results = db.results ?? [];
  db.results.push(newResult);
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
  return newResult;
}
```

partialize — це саме фільтр «що з store відправити в localStorage». У db.ts використовуємо тільки fs/promises, щоб не блокувати події; ensureDb перевіряє наявність файлу і створює порожній масив results, якщо його ще немає.

---

### Етап 6: UI/UX та ергономіка

Фінальний крок — привести інтерфейс до читабельного і спокійного вигляду. Зліва в header логотип з градієнтом, справа — тільки іконки: мова, тема, звук, історія. Налаштування винесені в pills (сегментовані кнопки) — режим, час (15 с, 30 с, 1 хв, 2 хв, без ліміту), довжина тексту. Так одразу видно варіанти і не треба лазити в select. Блок статистики зробили напівпрозорим (glass-ефект), WPM виділили кольором і легким свіченням. Зона друку — великий шрифт і своя каретка: вертикальна смуга через Framer Motion з анімацією мерехтіння і layout, щоб вона сама переміщалася за поточним символом без ручного left/top. Додали глобальні шорткати: Ctrl+Enter — новий текст, Escape — повернути фокус у поле вводу. Тему (світла/темна) зі store синхронізує ThemeSync на document, щоб Tailwind dark: коректно спрацьовував.

**Код:**

```tsx
// src/components/typing-test/TypingArea.tsx — каретка
function Caret() {
  return (
    <motion.span
      layout
      className="inline-block w-[2px] h-8 md:h-9 bg-primary align-middle -mb-1 mx-0.5"
      animate={{ opacity: [1, 0] }}
      transition={{ repeat: Infinity, duration: 1 }}
      aria-hidden
    />
  );
}
// У рендері каретка вставляється перед поточним символом (index === userInput.length)
```

```tsx
// src/app/page.tsx — глобальні шорткати
useEffect(() => {
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') (document.querySelector('[aria-label="Typing input"]') as HTMLInputElement)?.focus();
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); fetchNewText(); }
  };
  window.addEventListener('keydown', onKeyDown);
  return () => window.removeEventListener('keydown', onKeyDown);
}, [fetchNewText]);
```

У Framer Motion layout означає: при зміні позиції елемента в потоці (наприклад, каретка перескакує на наступну літеру) позиція анімується, а не стрибає. Мерехтіння — просто opacity 1→0 по циклу. Слухач клавіатури висить на window, тож шорткати працюють навіть коли фокус не в полі вводу; Escape повертає фокус у поле по aria-label, щоб не залежати від класу чи id.

---

## 6. Додаткові елементи та рішення

Нижче — окремі модулі й прийоми з тим самим форматом: опис, фрагмент коду, пояснення.

---

### 6.1. Віртуальна клавіатура: підсвітка та heatmap

**Опис:** Клавіатура відображає поточну розкладку (EN/UK) зі store, підсвічує наступну потрібну клавішу і показує «теплову карту» помилок по клавішах. При натисканні фізичної клавіші відповідна кнопка на екрані на мить піджимається (scale + колір). Стан натиснутих клавіш ведемо локально через keydown/keyup на window, щоб ловити всі натискання незалежно від фокусу.

**Код:**

```tsx
// src/components/keyboard/VirtualKeyboard.tsx (фрагменти)
const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());
const nextChar = text[userInput.length];
const layout = KEYBOARD_LAYOUTS[language] || KEYBOARD_LAYOUTS.en;

useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.repeat) return;
    setActiveKeys((prev) => new Set(prev).add(e.code));
  };
  const handleKeyUp = (e: KeyboardEvent) => {
    setActiveKeys((prev) => { const next = new Set(prev); next.delete(e.code); return next; });
  };
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  return () => { window.removeEventListener('keydown', handleKeyDown); window.removeEventListener('keyup', handleKeyUp); };
}, []);

const getKeyColor = (keyChar: string) => {
  const stats = keyStats?.[keyChar.toLowerCase()];
  if (stats?.total > 0) {
    const errorRate = stats.errors / stats.total;
    const intensity = Math.min(1, errorRate * 5);
    if (intensity > 0) return `rgba(239, 68, 68, ${intensity * 0.5})`;
  }
  return null;
};
// У рендері: isNext = keyConfig.key.toLowerCase() === nextChar?.toLowerCase(); heatmapColor = getKeyColor(keyConfig.key)
```

**Пояснення:** Використовуємо `e.code` (наприклад KeyA), щоб збігатися з полем `code` у KeyConfig — тоді розкладка UK з іншими символами на тих самих фізичних клавішах коректно підсвічується. Heatmap — це keyStats з store: для кожної літери зберігаємо total і errors; інтенсивність червоного обмежена множником 5 (при 20% помилок вже повна яскравість), щоб не перевантажувати візуально. `e.repeat` відкидаємо, щоб при утриманні клавіші не накопичувати дублікати в Set.

---

### 6.2. Стригий режим, таймер і пауза (TypingArea)

**Опис:** У стригому режимі Backspace заблокований (preventDefault у onKeyDown), а в handleChange відкидаємо зміни, якщо новий рядок коротший за попередній — так користувач не може виправляти помилки, метрики відображають «чисту» швидкість. Якщо обрано обмеження часу (15/30/60/120 с), в TypingArea крутиться setInterval (200 ms): порівнюємо elapsed (now − startTime − totalPausedMs) з testDurationSec; при досягненні ліміту фіксуємо фінальні WPM/accuracy, викликаємо saveResult для practice і встановлюємо isFinished. Пауза: togglePause зберігає pausedAt; при відновленні додаємо (Date.now() − pausedAt) до totalPausedMs, щоб цей час не входив у розрахунок WPM.

**Код:**

```tsx
// src/components/typing-test/TypingArea.tsx
const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (strictMode && e.code === 'Backspace') e.preventDefault();
};

const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  if (isPaused) return;
  const newValue = e.target.value;
  if (strictMode && newValue.length < userInput.length) return;
  if (newValue.length > userInput.length) playSound();
  setUserInput(newValue);
};

// Таймер за часом (скорочено)
useEffect(() => {
  if (!testDurationSec || !startTime || isFinished || isPaused) return;
  const id = setInterval(() => {
    const elapsed = Date.now() - startTime - totalPausedMs;
    if (elapsed >= testDurationSec * 1000) {
      const state = useTypingStore.getState();
      // ... обчислення wpm, accuracy, errors; saveResult; setState({ isFinished: true, ... })
    }
  }, 200);
  return () => clearInterval(id);
}, [testDurationSec, startTime, isFinished, isPaused, totalPausedMs]);
```

```ts
// src/store/useTypingStore.ts — togglePause
togglePause: () => {
  const { isPaused, pausedAt, startTime } = get();
  if (!startTime) return;
  if (isPaused && pausedAt != null) {
    const added = Date.now() - pausedAt;
    set({ isPaused: false, pausedAt: null, totalPausedMs: get().totalPausedMs + added });
  } else {
    set({ isPaused: true, pausedAt: Date.now() });
  }
},
```

**Пояснення:** Строгий режим перевіряється і на keyDown (Backspace), і в change: paste або автозаміна могли б зменшити довжину — тому додатково блокуємо зменшення в handleChange. Інтервал 200 ms — компроміс між точністю фінішу й навантаженням; фінальний WPM рахуємо по фактичному elapsed з урахуванням паузи. Пауза не скидає startTime — лише накопичує «виключений» час у totalPausedMs, тому в setUserInput і в useGhostEngine формула (now − startTime − totalPausedMs) залишається єдиною.

---

### 6.3. Синхронізація теми (ThemeSync)

**Опис:** Тема зберігається в store (persist) і має відображатися на всьому документі: Tailwind dark: залежить від класу на html. ThemeSync підписаний на theme і в useEffect виставляє document.documentElement.classList (light або dark). Компонент нічого не рендерить (return null) — він лише побічний ефект.

**Код:**

```tsx
// src/components/common/ThemeSync.tsx
export function ThemeSync() {
  const theme = useTypingStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
  }, [theme]);

  return null;
}
```

**Пояснення:** Рендер null — типовий патерн для «синхронізаторів» з DOM або зовнішніми сервісами. Класи саме на documentElement, щоб tailwind.config (darkMode: 'class') коректно застосовував dark: варіанти по всьому дереву. ThemeSync підключений у layout.tsx, тож працює на всіх сторінках.

---

### 6.4. Звук натискань (useTypingSound)

**Опис:** При кожному введеному символі (коли збільшується довжина вводу) можна відтворити короткий клік. Реалізація через Web Audio API: один AudioContext на життя хука, при playSound створюємо осцилятор + фільтр + gain. Звук — короткий «thock» (частота падає з 150 до 40 Hz за 0.1 с) плюс легкий високочастотний клік; гучність береться з аргументу volume (0–100), нормалізованого в ref, щоб не перезапускати useCallback при кожній зміні слайдера.

**Код:**

```ts
// src/hooks/useTypingSound.ts (фрагмент)
const playSound = useCallback(() => {
  if (!enabled || !audioContextRef.current) return;
  const ctx = audioContextRef.current;
  if (ctx.state === 'suspended') ctx.resume();

  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(150, t);
  osc.frequency.exponentialRampToValueAtTime(40, t + 0.1);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(800, t);
  filter.frequency.exponentialRampToValueAtTime(100, t + 0.1);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.3 * vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.01 * vol, t + 0.1);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.1);
  // + другий осцилятор для кліку (sine, 2000→1000 Hz, 0.02 s)
}, [enabled]);
```

**Пояснення:** AudioContext у багатьох браузерах стартує в стані suspended до першої взаємодії користувача — тому при playSound перевіряємо state і викликаємо resume(). Гучність зберігаємо в ref (volumeRef.current = volume / 100), а playSound залежить лише від enabled — так при русі слайдера не створюються нові колбеки, а поточний звук уже використовує актуальний volumeRef.current. Осцилятори створюються на кожен клік і одразу відключаються після stop — це прийнятно для рідких натискань; при дуже швидкому наборі можна було б пулити вузли, але для тренажера поточного рівня достатньо.

---

### 6.5. Гоночна траса (RaceTrack)

**Опис:** У режимі Race показуємо дві горизонтальні смуги: бот (ghostProgress) і користувач (userProgress = userInput.length / text.length). Обидві — відсотки; бот оновлюється з useGhostEngine, користувач — з setUserInput. Прогрес-бари і аватарки (кола з першою літерою «Б»/«Т») позиціонуються через left: `${progress}%`. Для бота використовуємо tween з linear, щоб рух був рівномірним; для користувача — spring, щоб був легкий «відгук» при наборі.

**Код:**

```tsx
// src/components/race/RaceTrack.tsx (фрагмент)
const userProgress = text.length > 0 ? Math.min(100, (userInput.length / text.length) * 100) : 0;

{/* Бот */}
<motion.div
  className="absolute ... bg-destructive/50 rounded-full"
  style={{ width: `${ghostProgress}%` }}
  animate={{ width: `${ghostProgress}%` }}
  transition={{ type: "tween", ease: "linear", duration: 0.1 }}
/>
<motion.div
  style={{ left: `${ghostProgress}%` }}
  animate={{ left: `${ghostProgress}%` }}
  transition={{ type: "tween", ease: "linear", duration: 0.1 }}
>
  {t.bot[0]}
</motion.div>

{/* Користувач */}
<motion.div
  style={{ width: `${userProgress}%` }}
  animate={{ width: `${userProgress}%` }}
  transition={{ type: "spring", stiffness: 100, damping: 20 }}
/>
<motion.div
  style={{ left: `${userProgress}%` }}
  animate={{ left: `${userProgress}%` }}
  transition={{ type: "spring", stiffness: 100, damping: 20 }}
>
  {t.you[0]}
</motion.div>
```

**Пояснення:** userProgress обчислюється в компоненті з text і userInput — без додаткового поля в store. Бот має плавний лінійний рух (0.1 s на кадр), щоб не стрибав при частому оновленні RAF. Spring для користувача робить прогрес-бар трохи «живим» і краще відповідає дискретним оновленням при наборі. Мітка «Бот»/«Ти» винесена вліво (-ml-8), щоб не перекривати смугу.

---

### 6.6. Статистика та міні-графік (StatsDashboard, SimpleLineChart)

**Опис:** У режимі Practice зверху показується блок з WPM, accuracy і кількістю помилок плюс невеликий лінійний графік «WPM по часу». Дані для графіка — масив history з store (точки кожні 5 символів). SimpleLineChart приймає data: { name, value }[], будує SVG path по точках, масштабує по осі Y (max * 1.2, щоб верх не впритул), малює сітку і точки; появу лінії та точок анімуємо через Framer Motion (pathLength, opacity, scale).

**Код:**

```tsx
// src/components/stats/StatsDashboard.tsx (фрагмент)
<div className="... flex items-center gap-6 ...">
  <div><span className="...">{t.wpm}</span><span className="text-4xl ... text-amber-400">{wpm}</span></div>
  <div className="h-12 w-px bg-white/10 ..." />
  <div><span>{t.accuracy}</span><span>{Math.round(accuracy)}%</span></div>
  <div className="h-12 w-px ..." />
  <div><span>{t.errors}</span><span>{errors}</span></div>
  <div className="w-40 h-12 opacity-60">
    <SimpleLineChart data={history} color="hsl(var(--primary))" height={48} />
  </div>
</div>
```

```tsx
// src/components/stats/SimpleLineChart.tsx (логіка path)
const maxY = (maxVal === 0 ? 100 : maxVal) * 1.2;
const getX = (index, total) => (total <= 1 ? 500 : (index / (total - 1)) * (1000 - padding * 2) + padding);
const getY = (value, max) => height - (value / max) * (height - padding * 2) - padding;
const points = data.map((d, i) => `${getX(i, data.length)},${getY(d.value, maxY)}`).join(' ');
// <motion.path d={`M ${points}`} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} ... />
```

**Пояснення:** WPM підсвічуємо amber і легким textShadow — це головна метрика. Графік обмежений висотою 48px і width 10rem, щоб не займати багато місця; viewBox 1000×height дає фіксовану сітку координат, preserveAspectRatio="none" тягне SVG на контейнер. pathLength анімація від 0 до 1 створює ефект «малювання» лінії при появі даних; maxY з коефіцієнтом 1.2 уникає ділення на нуль і дає відступ зверху.

---

### 6.7. Історія результатів та API (ResultsHistory, GET/POST)

**Опис:** Бічна панель «Історія» відкривається по кліку на іконку; при open робимо GET /api/results, показуємо останні 20 записів у зворотному порядку (нові зверху). Дати форматуємо через toLocaleDateString з locale uk-UA або en-US залежно від мови. POST результатів викликається з store (saveResult) після фінішу тесту; на API перевіряємо тип і діапазон (wpm 0–300, accuracy 0–100), потім дописуємо в db.json через addResult.

**Код:**

```tsx
// src/components/stats/ResultsHistory.tsx
useEffect(() => {
  if (!open) return;
  setLoading(true);
  fetch('/api/results')
    .then((r) => r.json())
    .then((data) => setResults(Array.isArray(data) ? data.slice(-20).reverse() : []))
    .finally(() => setLoading(false));
}, [open]);

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString(language === 'uk' ? 'uk-UA' : 'en-US', {
    day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
  });
};
```

```ts
// src/app/api/results/route.ts
function isValidNumber(v: unknown): v is number {
  return typeof v === 'number' && !Number.isNaN(v) && Number.isFinite(v);
}
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const { wpm, accuracy } = body ?? {};
  if (!isValidNumber(wpm) || !isValidNumber(accuracy)) return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
  if (wpm < 0 || wpm > 300 || accuracy < 0 || accuracy > 100) return NextResponse.json({ error: 'Value out of range' }, { status: 400 });
  const newResult = await addResult({ wpm, accuracy });
  return NextResponse.json(newResult);
}
```

**Пояснення:** Запит на GET робимо тільки при open, щоб не тягнути результати при кожному рендері. slice(-20).reverse() — останні 20 і нові зверху без зміни формату відповіді API. Валідація на POST захищає від некоректних або шкідливих даних; діапазон 0–300 WPM залишає запас для екстремальних значень. Тип-гард isValidNumber зручний для JSON body, де числа можуть прийти як рядки.

---

### 6.8. Розкладки клавіатури (keyboardLayout)

**Опис:** І EN, і UK розкладки описані як масив рядків KeyConfig[][]; кожна клавіша має key (символ для відображення), code (KeyboardEvent.code для зіставлення) і опційно width у одиницях «клавіш» (наприклад Space = 6.25, Enter = 2.25). У VirtualKeyboard ширина кнопки рахується як keySize * (keyConfig.width ?? 1), щоб спеціальні клавіші виглядали пропорційно. Мова з store визначає, яку розкладку показувати; code однаковий для обох мов на однакових фізичних клавішах.

**Код:**

```ts
// src/lib/keyboardLayout.ts
export interface KeyConfig {
  key: string;
  width?: number;
  code: string;
}

export type Language = 'en' | 'uk';

export const KEYBOARD_LAYOUTS: Record<Language, KeyConfig[][]> = {
  en: [
    [ { key: '`', code: 'Backquote' }, { key: '1', code: 'Digit1' }, ... ],
    [ { key: 'Tab', width: 1.5, code: 'Tab' }, { key: 'q', code: 'KeyQ' }, ... ],
    // ...
    [ { key: ' ', width: 6.25, code: 'Space' }, ... ],
  ],
  uk: [ /* українські символи на тих самих code */ ],
};
```

```tsx
// VirtualKeyboard — ширина кнопки
const keySize = 2.75;
const keyWidth = keyConfig.width ? `${keyConfig.width * keySize}rem` : `${keySize}rem`;
```

**Пояснення:** code відповідає стандарту KeyboardEvent.code (KeyQ, Space, Backspace тощо), тому keydown з фізичної клавіатури однозначно зіставляється з кнопкою на екрані незалежно від мови. Розкладка UK змінює лише key (відображає «й» замість «q» на KeyQ), що корисно для візуальної підказки при наборі українського тексту. width у одиницях дозволяє змінювати глобальний keySize одним числом і пропорційно масштабувати всі клавіші.

---

### 6.9. Heatmap по клавішах (keyStats у store)

**Опис:** Щоб віртуальна клавіатура могла підсвічувати «проблемні» клавіші червоним, у setUserInput при кожній зміні вводу оновлюємо keyStats: для останнього очікуваного символу (text[lastIndex]) збільшуємо total, а якщо користувач набрав інший символ — також errors. Зберігаємо лише літери та цифри (регулярка), щоб не засмічувати статистику пробілами та пунктуацією. VirtualKeyboard читає keyStats і по errorRate визначає колір кнопки.

**Код:**

```ts
// src/store/useTypingStore.ts — у setUserInput
const newKeyStats = { ...keyStats };
if (input.length > 0) {
  const lastIndex = input.length - 1;
  const expectedChar = text[lastIndex]?.toLowerCase();
  const typedChar = input[lastIndex]?.toLowerCase();
  if (expectedChar && /[a-zа-я0-9]/i.test(expectedChar)) {
    if (!newKeyStats[expectedChar]) newKeyStats[expectedChar] = { total: 0, errors: 0 };
    newKeyStats[expectedChar].total += 1;
    if (expectedChar !== typedChar) newKeyStats[expectedChar].errors += 1;
  }
}
// у set() додаємо keyStats: newKeyStats
```

**Пояснення:** Оновлюємо тільки символ, який щойно був «ціллю» (expectedChar) — так ми рахуємо помилки саме по тих клавішах, які треба було натиснути. Фільтр [a-zа-я0-9] залишає в статистиці лише ті клавіші, які є на віртуальній розкладці і мають сенс для тренування. keyStats не персиститься — це тимчасові дані поточного тесту; при fetchNewText або startTest store скидає текст і введення, а keyStats можна або скинути окремо, або накопичувати (у поточній реалізації setText не скидає keyStats — при бажанні можна додати скидання в setText або fetchNewText).
