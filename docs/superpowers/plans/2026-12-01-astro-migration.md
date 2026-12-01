# Переезд «Тренажёра Roland P-6» на Astro: план реализации

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (выбрано владельцем: исполнение в этой сессии, субагенты только с согласия). Шаги отмечаются `- [ ]`.

**Goal:** перенести курс из одного `src/guide.html` на Astro с отдельными страницами для каждого урока и раздела, без потери текста, функций и пользовательских данных.

**Architecture:** статический сайт Astro (`output: static`, `base: /roland-p6-guide`). Данные курса переходят в чистые ES-модули `src/data/*.js` без изменений текста. Логика старого IIFE становится клиентскими модулями `src/client/*.js` и подключается одним бандлом на всех страницах: он сам находит на странице свои корневые элементы. Статичные экраны становятся Astro-страницами. Урок по-прежнему строится в браузере функцией `lessonHTML`, но на своей странице `/l/<id>/`. Service worker генерирует скрипт после `astro build`.

**Tech Stack:** Astro 7.4.13, Node ≥ 22.23.4 (локально 22.23.5, в CI 24 по умолчанию у `withastro/action@v6`), Vitest 5.1.2, @playwright/test, TypeScript 6.0.3 и @astrojs/check 0.9.12 (только для `astro check`).

**Spec:** решения этапа 2 (`~/.claude/projects/-home-paseo-roland-p6-guide/memory/astro-migration-decisions.md`) и список «что сохранить» из этапа 1. Эталон лежит в `/home/paseo/p6-baseline/` (снят с коммита `d320d0c`).

## Global Constraints

- Исходник переноса: `src/guide.html` на коммите **`2f2a110`** (свежий `main`; было `d320d0c`, см. ledger). Незакоммиченные правки в основной папке `/home/paseo/roland-p6-guide` не трогать. Если их закоммитят в `main` до приёмки, перенести их отдельной задачей по `git diff d320d0c main -- src/guide.html`.
- Тексты уроков и экранов переносятся **байт в байт**: в модулях данных добавляются только строки `import`/`export`. Найденные ошибки текста попадают в список, а не в правку.
- Адреса:
  - `/` — Старт; `/panel/`, `/lessons/` (Путь), `/skills/`, `/tracks/`;
  - `/s/<sectionId>/` для 18 разделов, кроме `base`;
  - `/l/<lessonId>/` для 74 уроков; шаг: `#s<N>` (N с 1), весь урок: `#full`;
  - `/challenges/`, `/cheats/`, `/menus/`, `/about/`, `/videos/`.

  Все адреса с завершающим `/` (`trailingSlash: 'always'`, `build.format: 'directory'`). Перенаправлений со старых `#…` нет.
- localStorage:
  - ключи `p6done p6focus p6last p6full p6chd p6chf p6undo p6grid p6blink p6mig02 p6mig06 p6mig06b` с прежним форматом JSON;
  - код `P6:` в прежнем формате;
  - `p6open` больше не читается и не пишется, но и не удаляется.
- Хранилище и SW: новый SW по тому же адресу `/roland-p6-guide/sw.js`; кэши с другим именем удаляет; localStorage не трогает.
- Без UI-фреймворков (React, Vue и т. п.) и без интеграций Astro, кроме встроенных. Новые зависимости только из списка, который одобрит владелец.
- Шрифты Google подключаются, как раньше, той же ссылкой `css2?family=Unbounded…`.
- Артефакт claude.ai и открытие с диска не поддерживаются.
- Push, PR, merge и деплой только по команде владельца. Тесты в CI не запускаются (отложено).

## Review Focus

1. **Пользователь со старым прогрессом.** Открывает новый сайт: отметки, текущий шаг, «Весь урок» и правки сеток на месте. Тест в задаче 6: `storage-compat.spec`.
2. **Возврат со старым SW в кэше.** Пользователь вернулся с установленной PWA старой версии: новый SW заменяет старый, старый кэш `p6-…` удалён, страницы открываются. Тест в задаче 5: кэш `p6-oldversion` исчезает после активации.
3. **Без сети, урок ещё не открывался.** Страница урока открывается из предзагруженного кэша. Тест в задаче 5.
4. **Неизвестный адрес и неверный шаг.** `/l/zzz/` ведёт на старт, как раньше неизвестный `#…`. У `/l/04/#s99` урок открыт без ошибки консоли. Тесты в задачах 4 и 6.
5. **Ссылки с base-путём.** Любая внутренняя ссылка, `data-open` и `data-scroll` ведут на существующую страницу и элемент под `/roland-p6-guide/`. Тест в задаче 6: `links.spec`.

---

### Task 1: Worktree, каркас Astro, инструменты, фикстуры эталона

**Files:**
- Create:
  - `package.json`, `package-lock.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.js`, `playwright.config.js`;
  - `src/pages/index.astro` (временная заглушка);
  - `public/` (копии `audio/`, `icon-*.png`, `apple-touch-icon.png`, `manifest.webmanifest`);
  - `scripts/capture-baseline.mjs`, `tests/fixtures/baseline.json`;
  - `docs/superpowers/plans/2026-12-01-astro-migration.md` (этот план).
- Modify: `.gitignore` (добавить `node_modules/ dist/ .astro/ test-results/ playwright-report/`).
- Старые `index.html`, `sw.js`, `src/guide.html`, `tools/`, корневые `audio/` и иконки **остаются** до приёмки. В `public/` идут копии; git хранит одинаковые файлы одним объектом.

**Interfaces:**
- Produces:
  - `npm run build` = `astro check && astro build && node scripts/build-sw.mjs`; `build-sw` добавится в задаче 5, до этого `astro check && astro build`;
  - `npm test` = `vitest run`, `npm run e2e` = `playwright test`, `npm run preview`;
  - Playwright `webServer`: `npm run preview` на `http://127.0.0.1:4321`, `baseURL` `http://127.0.0.1:4321/roland-p6-guide/`;
  - браузер: `launchOptions.executablePath = process.env.P6_CHROMIUM || '/ms-playwright/chromium-1255/chrome-linux64/chrome'`;
  - `tests/fixtures/baseline.json`:
    ```
    {
      lessons: {[id]: {label, title, text}},
      pages: {start, panel, challenges, cheats, menus, about, videos},
      search: {cheats: {[q]: rows}, menus: {[q]: count}}
    }
    ```
    `text` — это `textContent` элемента `details[data-n=id]` после открытия `#l-<id>-full`, со сжатыми пробелами.
    В `pages` содержимое экрана без `nav.subnav`. Исключаются узлы, зависящие от `Math.random`: `#diceOut`, `.ear .q`, `[id^=diag_]`. Их состав проверяется отдельно.

- [ ] **Шаг 1.** Через `superpowers:using-git-worktrees` создать worktree `/home/paseo/roland-p6-guide-astro` с веткой `astro-migration` от `d320d0c`. Проверка: `git -C /home/paseo/roland-p6-guide-astro log -1 --format=%h` выводит `d320d0c`.
- [ ] **Шаг 2.** Выгрузить старый сайт для сравнения: `git archive d320d0c | tar -x -C /home/paseo/p6-baseline/old-site`. Поднять `serve.mjs` на 8766 с корнем `old-site`. Проверка: `curl -s 127.0.0.1:8766/index.html | cmp - <(git show d320d0c:index.html)`.
- [ ] **Шаг 3.** Установить одобренные пакеты точных версий (`npm i -D -E …`), написать конфиги и заглушку `index.astro`. Проверка: `npm run build` завершается с кодом 0, а `dist/index.html` существует.
- [ ] **Шаг 4.** Проверить браузер Playwright: тестовый `tests/e2e/smoke.spec.js` открывает `baseURL` и проверяет `status 200`. Проверка: `npm run e2e` проходит.
  - Если `executablePath` с Chromium 1255 не стартует под @playwright/test 1.65.1, перейти на `@playwright/test@1.66.0-alpha-2026-11-18`. Это та версия, с которой поставлен браузер. Сначала спросить владельца.
- [ ] **Шаг 5.** Написать `scripts/capture-baseline.mjs` (импортирует `chromium` из `@playwright/test` и принимает адрес старого сайта аргументом). Перед каждой загрузкой: очистка localStorage и `Math.random` с семенем 12345. Собрать `tests/fixtures/baseline.json` с `http://127.0.0.1:8766`.
  - Проверка: 74 урока и для каждого `text.length > 200`.
  - Поиск даёт: cheats `{свинг:1, shuffle:1, копировать:3, сохран:4, zzzz:0}`, menus `{метроном:2, vOL:2, кассета:7, Scatter:5, zzzz:0}`. Это значения из `old-behave.json`.
- [ ] **Шаг 6.** Закоммитить: `chore: каркас Astro, инструменты тестов, эталон текста`.

Откат: `git -C …-astro reset --hard d320d0c`, либо удалить worktree и ветку (`git worktree remove`, `git branch -D astro-migration`).

---

### Task 2: Данные и чистая логика в модулях, модульные тесты (TDD)

**Files:**
- Create: `src/data/`. Каждый модуль — вырезанный без изменений фрагмент `guide.html@d320d0c`; добавлены только `export` и `import`.
  - `sections.js` (`SECTIONS PREFIX PARTS SES GL`, строки 827–854)
  - `genre.js` (`R RX LF … IN GENRE_LESSONS TW BLIND_EAR JG TP FT EL`, 856–1487)
  - `lessons.js` (`lessons`, 1488–2059, с `lessons.push(...GENRE_LESSONS)`)
  - `panel.js` (`modes zones modeLabel KEYS KX GLOSS`)
  - `grids.js` (`GRIDS`)
  - `track.js` (`TK TKCOPY TKSAVE TRACK`)
  - `diags.js`
  - `ears.js` (`EARS`; присвоение `BLIND_EAR` сохраняет прежний порядок)
  - `links.js` (`LINKS LESSON_LINKS TIPS`)
  - `challenges.js` (`challenges dice CH_GRIDS`)
  - `terms.js`
  - `cheats.js` (`cheats NOSOUND UNDOIT EVERYDAY`)
  - `videos.js` (`Y vidGroups`)
  - `plan.js`
  - `recipes.js` (`A C4 RECIPES`)
  - `menus.js` (`MENUS BAL BALD FX FXKN`)
  - `about.js` (`SUP TROUBLE COMMUNITY`)

  Номера строк даны для `d320d0c`. Границы определяются по комментариям-разделителям `/* ---- … ---- */`.
- Create: `src/lib/` (чистые функции без DOM, их можно импортировать в Node и в Astro)
  - `text.js`: `esc lbl relabel stepKey stepNames fmt plural menuCode chipId`, `MENUCODES` строится из `menus.js`
  - `store.js`: `store`
  - `migrate.js`
  - `progress-code.js`
  - `search.js`
  - `urls.js` (новое)
  - `lessons-meta.js`: `lessonByN secOf act doneCnt isTip sesLabel`
- Test: `tests/unit/{urls,store,migrate,progress-code,search,text}.test.js`

**Interfaces:**
- Produces:
  - `BASE = import.meta.env.BASE_URL` с завершающим `/`.
  - `lessonUrl(id: string, opt?: {step?: number /*0-based*/, full?: boolean}): string`
    - `lessonUrl("04")` → `"/roland-p6-guide/l/04/"`
    - `{step:2}` → `".../l/04/#s3"`
    - `{full:true}` → `".../l/04/#full"`
  - `sectionUrl(id: string): string`: `"base"` → `".../lessons/"`, иначе `".../s/<id>/"`.
  - `parseLessonHash(hash: string): {s: number|null, full: boolean}`
    - `"#s3"` → `{s:2, full:false}`
    - `"#full"` → `{s:null, full:true}`
    - `""`, `"#s0"`, `"#sx"` → `{s:null, full:false}`
    - проверку `s` по числу шагов делает вызывающий код
  - `store.get(k, d)` и `store.set(k, v)`: семантика как в строке 829, включая проверку типа по значению по умолчанию.
  - `migrateDone(done: object, flags: {p6mig02, p6mig06, p6mig06b}): {done, flags}` — логика строк миграций 02 и 06 как чистая функция. Клиент вызывает её один раз и пишет результат в store.
  - `makeCode(doneKeys: string[], chKeys: string[]): string`.
  - `readCode(t: string): {d: string[], c: string[]}` бросает исключение на неверный код; лимиты прежние: 200000 символов, 5000 и 500 записей.
  - `searchCheats(q: string): cheatRow[]` — синонимы `SYN` и обрезка окончаний, как в `renderCheats`.
  - `searchMenus(q: string): {html: string, shown: number}` — `menusHTML`.

- [ ] **Шаг 1. Тесты, фиксирующие поведение старого кода.** Значения берутся запуском старых функций на тех же входах. Минимум:
  - `lbl("01")==="00"`, `lbl("00")==="01"`, `lbl("30")==="ЛФ1"` (проверить по эталону);
  - `relabel("урок 01")` даёт метку 00;
  - `stepNames("нажми шаги 1, 5")` добавляет `(C)` и `(E)`;
  - `store.get` с битым JSON и с неверным типом возвращает значение по умолчанию;
  - `readCode(makeCode(["04-0","04-1"],[]))` даёт `d` `["04-0","04-1"]`;
  - код из эталона `P6:eyJkIjpbIjA0LTAiLCIwNC0xIl0sImMiOltdfQ==` читается;
  - `readCode("мусор")`, `readCode("P6:"+"A".repeat(200001))` и код с 5001 записью бросают исключение;
  - `searchCheats`/`searchMenus` дают числа из `baseline.json`;
  - `migrateDone` на двух примерах для 02 и 06, заранее посчитанных старым кодом.
- [ ] **Шаг 2.** Тесты `urls.test.js` по контракту выше. Запуск `npm test`: тесты падают, потому что модулей нет.
- [ ] **Шаг 3.** Вырезать данные в `src/data/` и функции в `src/lib/`. Проверка неизменности: скрипт склеивает тела модулей без строк `import`/`export`, убирает слово `export ` и сравнивает со строками-источниками `guide.html@d320d0c` (`diff` пуст). Скрипт одноразовый, в репозиторий не коммитится. Сама команда записывается в сообщение коммита.
- [ ] **Шаг 4.** `npm test`: всё проходит.
- [ ] **Шаг 5.** Закоммитить: `refactor: данные и чистая логика курса в модулях с тестами`.

---

### Task 3: Общий макет, стили и статичные экраны

**Files:**
- Create:
  - `src/styles/guide.css`: строки 7–639 `guide.html` и строка `<style>` из `build_site.py`;
  - `src/layouts/Base.astro`;
  - `src/components/Subnav.astro`;
  - `src/pages/{index,panel,challenges,cheats,menus,about,videos}.astro`, `src/pages/404.astro`;
  - `src/client/` (весь браузерный код):
    - `main.js` (вход);
    - `ui.js`: `announce`, `openHelp/closeHelp`, термины, клавиатура Escape, `netNote`, skip-ссылка;
    - `audio.js`, `grid.js`, `track.js`, `tally.js`, `diag.js`, `ear.js`;
    - `panel.js`, `challenges.js`, `cheats.js`, `menus.js`, `about.js`, `videos.js`, `start.js`.
- Test: `tests/e2e/static-pages.spec.js`

**Interfaces:**
- Consumes: всё из задачи 2.
- Produces:
  - `Base.astro`, props `{title: string, lcd: string, tab: 'start'|'lessons'|'panel'|'challenges'|'cheats', subnav?: 'lessons'|'help', sub?: string, page: string}`. Выдаёт:
    - `<head>` с теми же meta, шрифтами, manifest и иконками, что `build_site.py`, но с `BASE`;
    - шапку с `#lcdHero`, вкладки с `aria-current="page"`, `#announce`, `#helpSheet`;
    - `<main id="main" data-page={page}>` и подвал;
    - регистрацию SW только при `location.protocol` http(s).
  - Заголовки страниц как прежние `document.title`: `"<Экран> · Тренажёр Roland P-6"`, у Старта просто `"Тренажёр Roland P-6"`. Надпись `lcd` по старой карте в `route()`.
  - `main.js` читает `document.querySelector('main').dataset.page` и вызывает инициализацию только своих модулей. Глобальные обработчики (термины, Escape, справка по меню, «урок NN»-ссылки) действуют на всех страницах. Обращения к элементам чужих экранов защищены проверкой на существование.
  - `404.astro`: `location.replace(BASE)` и `<a href=BASE>` без скрипта. Это то же поведение, что раньше давал неизвестный `#`.

- [ ] **Шаг 1.** Тест `static-pages.spec.js`: для каждого из 7 экранов текст `main` без `nav.subnav` совпадает с `baseline.pages[x]`. Выполняются те же исключения случайных узлов. Проверяется `document.title` и `#lcdHero`. Запуск после `npm run build`: падает.
- [ ] **Шаг 2.** Перенести разметку экранов `v-start`, `v-panel`, `v-challenges`, `v-cheats`, `v-about`, `v-menus`, `v-videos` (строки 642–798) в страницы без изменений текста. Подменю, которые старый код вставлял скриптом, теперь выводит `Subnav.astro` статично.
- [ ] **Шаг 3.** Перенести логику экранов в `src/client/*`, вызовы `fmt`/`terms`/`useGrid` — без изменений.
- [ ] **Шаг 4.** `npm run build && npm run e2e -- static-pages`: проходит, ошибок консоли нет (тест проверяет `page.on('pageerror')` и `console.error`).
- [ ] **Шаг 5.** Сверка с эталоном: снимки 7 экранов × 1440/390 × light/dark, рядом со снимками `old-*`. Отличия записать в `docs/migration-diff.md`.
- [ ] **Шаг 6.** Закоммитить: `feat: макет Astro и статичные экраны`.

---

### Task 4: Путь, разделы и страницы уроков (TDD для навигации)

**Files:**
- Create:
  - `src/pages/lessons.astro`, `src/pages/skills.astro`, `src/pages/tracks.astro`;
  - `src/pages/s/[id].astro` (`getStaticPaths` из `SECTIONS` без `base`);
  - `src/pages/l/[id].astro` (`getStaticPaths` из `lessons`);
  - `src/client/lesson.js` (код из LESSON RENDER: `stepsHTML lessonHTML lessonHTML0 autoStep stepGrid placeFocus refreshLesson setStep nextHTML doneHTML` + клавиатура режима по шагам + `openDeep`);
  - `src/client/progress.js` (resume, path, skills, tracks, branch tiles, прогресс-бар, код прогресса, сброс/«Вернуть»);
  - `src/client/recipes.js`.
- Test: `tests/e2e/lessons.spec.js`, `tests/unit/urls.test.js` (дополнить)

**Interfaces:**
- Consumes: `lessonUrl`, `sectionUrl`, `parseLessonHash`, `migrateDone`, `store`.
- Produces:
  - Страница урока `/l/<id>/`:
    - сверху ссылка-крошка на раздел в прежнем классе `a.crumb` с текстом-названием раздела;
    - `<div id="lessonHost" data-n="<id>">`;
    - внизу навигация `nav.lessonnav` со ссылками «← <метка> · <название>» и «<метка> · <название> →» по `sec.order`; крайних ссылок нет;
    - заголовок `"<метка> · <название урока> · Тренажёр Roland P-6"`;
    - вкладка «Уроки», `lcd` как у раздела урока по старой карте.

    Клиент рисует `lessonHTML(l, true)` в `#lessonHost` и применяет `parseLessonHash(location.hash)` через прежнюю `openDeep`. Неверный `s` игнорируется без ошибки. `hashchange` повторяет `openDeep`.
  - Списки уроков на `/lessons/` и `/s/<id>/` строятся прежним кодом. Единственное изменение: строка урока выводится как `<a class="lesson lessonlink" href={lessonUrl(id)}>` с прежним содержимым `<summary>` (метка, название, время, отметка «пройдено»), без раскрытия. CSS для `a.lessonlink` повторяет вид закрытого `details.lesson`, стрелка ▾ заменяется на →.
  - `openLesson(n, step)` и все `a[data-open]` ведут на `lessonUrl(n, {step})`. `saveOpen` и `p6open` удалены из кода.
  - Ссылки `#recipes`/`#tracks`/`#branch-*` внутри текста и плиток переписаны через `sectionUrl` и адреса страниц.

- [ ] **Шаг 1.** Модульные тесты для `lessonNav(id): {prev: id|null, next: id|null, section: id}`, добавленной в `src/lib/lessons-meta.js`:
  - `lessonNav("01")` → `{prev:null, next:"00", section:"base"}`;
  - `lessonNav("08").next === null`;
  - `lessonNav("31")` → `{prev:"30", next:"32", section:"g-lofi"}`.

  Падают, затем реализация, затем проходят.
- [ ] **Шаг 2.** Тест `lessons.spec.js`:
  - (а) для всех 74 уроков текст `#lessonHost details` на `/l/<id>/#full` совпадает с `baseline.lessons[id].text`;
  - (б) клавиатура в режиме по шагам на `/l/01/` повторяет эталон: `→` даёт «Шаг 2 из 10», `←` — «Шаг 1 из 10», `Enter` отмечает шаг;
  - (в) флажок на `/l/04/#full` сохраняется в `p6done` `{"04-0":1,"04-1":1}` и виден после перезагрузки;
  - (г) A/B «На слух»: `aria-pressed` и статус «Звучит После»;
  - (д) сетка: «▶ Слушать» → «■ Стоп» → «▶ Слушать», клик по клетке меняет `p6grid`;
  - (е) `/l/04/#s99`: урок открыт, ошибок консоли нет;
  - (ж) `/lessons/`: строка урока «04» — ссылка на `/l/04/`;
  - (з) `/l/31/` содержит ссылки на `/l/30/` и `/l/32/` и крошку на `/s/g-lofi/`;
  - (и) код прогресса и «Сбросить» / «Вернуть» на `/lessons/` повторяют сценарии 05–06 эталона.

  Падает.
- [ ] **Шаг 3.** Реализация. `npm run build && npm test && npm run e2e -- lessons`: проходит.
- [ ] **Шаг 4.** Сверка снимков `/l/04/` (режим по шагам, `#s3`, «Весь урок») с `old-state-stepmode-04-s3-*` и `old-state-wholelesson-04-*`. Снимки `/lessons/`, `/skills/`, `/tracks/`, `/s/*` сравнить с эталоном. Отличия списков записать в `docs/migration-diff.md`.
- [ ] **Шаг 5.** Закоммитить: `feat: страницы уроков и разделов`.

---

### Task 5: Офлайн, service worker (TDD для списка кэша)

**Files:**
- Create:
  - `scripts/build-sw.mjs`: после `astro build` пишет `dist/sw.js`;
  - `src/lib/sw-list.js` (чистая функция).
- Test: `tests/unit/sw-list.test.js`, `tests/e2e/offline.spec.js`
- Modify: `package.json` (скрипт `build` добавляет `node scripts/build-sw.mjs`).

**Interfaces:**
- Produces:
  - `swList(files: string[]): {core: string[], audio: string[]}`
    - вход — относительные пути файлов `dist/`;
    - `core` = все `*.html` как URL папки (`l/04/index.html` → `l/04/`, `index.html` → `./`) + `_astro/*` + иконки + `manifest.webmanifest`;
    - `audio` = `audio/*.mp3`;
    - `404.html`, `sw.js` и карты исходников не входят.
  - `dist/sw.js` — старый `sw.js` с изменениями:
    - `CACHE = "p6-" + sha256(содержимое всех файлов списка)[:12]`;
    - `CORE` и `AUDIO` из `swList`, `FONT_CSS` прежний;
    - навигационный фолбэк без сети: `cache.match(req)`, иначе `cache.match("./")`.

    Активация удаляет все кэши ≠ `CACHE`. `rangeReply`, `serveRange` и `precacheFonts` копируются без изменений.

- [ ] **Шаг 1.** Тест `sw-list.test.js` на списке `["index.html","l/04/index.html","_astro/a.js","audio/x.mp3","404.html","sw.js","icon-192.png","manifest.webmanifest"]`: ожидается `core` `["./","l/04/","_astro/a.js","icon-192.png","manifest.webmanifest"]` (в отсортированном виде), `audio` `["audio/x.mp3"]`. Падает, затем реализация, затем проходит.
- [ ] **Шаг 2.** Тест `offline.spec.js`:
  - до загрузки создать кэш `p6-oldversion`;
  - открыть `/`, дождаться `navigator.serviceWorker.ready` и проверить, что `caches.keys()` — ровно один ключ `p6-…`, а `p6-oldversion` исчез;
  - `setOffline(true)`, открыть `/l/45/`, где пользователь ещё не был: урок отрисован;
  - `/videos/`: `#offNote` виден;
  - `audio` на `/s/g-amb/` загружается: `readyState 4`.
- [ ] **Шаг 3.** Реализация. `npm run build && npm test && npm run e2e -- offline`: проходит.
- [ ] **Шаг 4.** Закоммитить: `feat: офлайн-кэш для многостраничного сайта`.

---

### Task 6: Полная проверка собранного сайта

**Files:**
- Test:
  - `tests/e2e/storage-compat.spec.js`;
  - `tests/e2e/links.spec.js`;
  - `tests/e2e/quality.spec.js` (перенос `a11y.js`: контраст, текст < 12px, цели < 24px, горизонтальная прокрутка; плюс консоль и ответы ≥ 400);
  - `tests/e2e/behaviour.spec.js`: сценарии 01, 02, 07–10, 14, 15, 17 из `behave.js` на новых адресах.

**Interfaces:** ничего нового не создаётся.

- [ ] **Шаг 1.** `storage-compat.spec.js`. До загрузки положить в localStorage состояние «старой версии»: значения `finalStorageKeys` из эталона, включая `p6open` и `p6grid` с правкой `g04_0`. Ожидается:
  - на `/l/04/#full` отмечены шаги 0 и 1;
  - сетка `g04_0` показывает правку;
  - `/lessons/` показывает «2 из 81 шага»;
  - `p6open` не изменился.
- [ ] **Шаг 2.** `links.spec.js`: обойти все страницы и собрать `a[href]` внутри сайта. Каждый адрес отвечает 200, у `#id` на целевой странице есть элемент. Ссылки `a[data-open]` ведут на `/l/<id>/` существующего урока. Плюс `/l/zzz/` попадает на старт.
- [ ] **Шаг 3.** `quality.spec.js` по всем страницам × 1440/390 × light/dark:
  - нарушений контраста 0;
  - прокрутки вбок 0;
  - ошибок консоли и ответов ≥ 400: 0;
  - мелкий текст и мелкие цели — не больше, чем в эталоне (`old-a11y.json`: только схема панели и мини-сетки «Заданий»). Иначе тест падает со списком.
- [ ] **Шаг 4.** `behaviour.spec.js`. Ожидаемые значения взяты из `old-behave.json`:
  - вкладки и «назад» (теперь это переход между страницами);
  - SHIFT и Escape на панели, нижняя панель на 390;
  - фильтры заданий со счётчиками «0 из 29» и т. д.;
  - термин открывается и закрывается Escape;
  - первый Tab попадает на «К содержимому»;
  - при уменьшенном движении `scroll-behavior: auto`.
- [ ] **Шаг 5.** `npm run build && npm test && npm run e2e`: всё проходит. Обновить `docs/migration-diff.md`.
- [ ] **Шаг 6.** Закоммитить: `test: сквозные проверки собранного сайта`.

---

### Task 7: Публикация и документация (без удаления старого)

**Files:**
- Create: `.github/workflows/deploy.yml` по официальному шаблону Astro:
  - триггеры `push` в `main` и `workflow_dispatch`;
  - права `contents: read`, `pages: write`, `id-token: write`;
  - `actions/checkout@v7` → `withastro/action@v6` → job `deploy` с `actions/deploy-pages@v5`.
- Modify:
  - `README.md`: как запустить локально (`npm ci`, `npm run dev`, `npm run build && npm run preview`), тесты, публикация; раздел «Без интернета» без пункта про ZIP;
  - `ai-memory/architecture.md`, `ai-memory/workflow.md`: новая структура;
  - `PRODUCT.md`: только если там упомянут «один HTML-файл».

- [ ] **Шаг 1.** Сверить файл построчно с шаблоном https://docs.astro.build/en/guides/deploy/github/ (YAML-парсер ради одной проверки не ставим), ссылку на шаблон оставить комментарием в файле. Непроверенное: сам запуск workflow — он произойдёт только после merge.
- [ ] **Шаг 2.** Обновить документы. Проверка: каждая команда из README выполнена локально и завершилась с кодом 0.
- [ ] **Шаг 3.** Закоммитить: `docs: публикация через GitHub Actions и новая структура`.

---

### Task 8 (только после приёмки владельцем): удаление старой версии

- [ ] Удалить:
  - `index.html`, `sw.js`, `src/guide.html`, `tools/build_site.py`, `.nojekyll`;
  - корневые `audio/`, `icon-*.png`, `apple-touch-icon.png`, `manifest.webmanifest`.

  `tools/make_icons.py` переносится в `scripts/` или удаляется: решает владелец.
- [ ] `npm run build && npm test && npm run e2e`: проходит.
- [ ] Закоммитить: `chore: удалить одностраничную версию`.
- [ ] Порядок выкладки (выполняет владелец): Settings → Pages → Source: GitHub Actions, затем merge.
  - Откат после выкладки: Source обратно на «Deploy from a branch» `main` `/`. В этом случае нужен revert коммита задачи 8, иначе в корне не будет `index.html`.

---

## Как сравнивать с эталоном

1. **Текст.** `baseline.json` снят со старой версии тем же скриптом.
   - `lessons.spec` (а) сравнивает каждый из 74 уроков;
   - `static-pages.spec` сравнивает 7 экранов;
   - поиск сравнивается по числам.

   Случайные узлы (кубики, вариант «На слух», случай тренажёра) сравниваются по наличию, не по тексту.
2. **Поведение.** Сценарии `behave.js` переписаны в `lessons`-, `behaviour`- и `offline`-спеках с теми же ожидаемыми значениями.
3. **Данные.** `storage-compat.spec`.
4. **Вид.** Снимки новых страниц снимаются в те же 4 конфигурации и кладутся рядом с `old-*` в `/home/paseo/p6-baseline/shots/`. Я сравниваю их глазами, каждое отличие попадает в `docs/migration-diff.md` с причиной. Пиксельное сравнение не используется: шапка и вкладки теперь на каждой странице, списки стали ссылками.
5. **Качество.** `quality.spec` против `old-a11y.json`, Impeccable audit и web-design-guidelines повторно на этапе 5.
