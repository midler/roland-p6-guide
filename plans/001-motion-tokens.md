# 001 — Ввести токены движения и перевести на них существующие кривые

- **Status**: TODO
- **Commit**: 3fb6912
- **Severity**: MEDIUM
- **Category**: Cohesion & tokens
- **Estimated scope**: 1 файл (`src/guide.html`), ~8 правок CSS

## Problem

В проекте нет токенов движения. Кривые и длительности набраны руками и почти совпадают друг с другом. Номера строк даны для коммита 3fb6912, ищи по тексту.

```css
/* src/guide.html:118 */
.bar i{display:block;height:100%;background:var(--done);width:0;transition:width .3s}
/* src/guide.html:350 */
.btn,.modes button,nav.tabs a,.cell,.ctrl,.dev2 .el,.branch{transition:filter .12s ease,background-color .12s ease,border-color .12s ease}
/* src/guide.html:409-410 */
@media (prefers-reduced-motion:no-preference){.donecard{animation:donein .32s cubic-bezier(.2,.8,.2,1)}}
@keyframes donein{from{opacity:0;transform:translateY(6px)}}
/* src/guide.html:454 (в конце длинного правила) */
...transform:translateY(-70%) rotate(45deg);transition:transform .15s ease}
/* src/guide.html:103 (в конце правила .ctrl) */
...min-width:44px;text-align:center;transition:opacity .15s,background .15s}
```

Правило `.ctrl` на строке 103 мёртвое: строка 350 имеет ту же специфичность, идёт позже и целиком перекрывает свойство `transition`.

## Target

Токены в `:root`, и все существующие переходы ссылаются на них:

```css
--ease-out:cubic-bezier(0.23, 1, 0.32, 1); --ease-in-out:cubic-bezier(0.77, 0, 0.175, 1);
--dur-fast:120ms; --dur-press:160ms; --dur-ui:200ms;
```

Итоговые значения:

| Правило | Было | Станет |
| --- | --- | --- |
| `.bar i` | `transition:width .3s` | `transition:width 300ms var(--ease-out)` |
| кнопки (стр. 350) | `.12s ease` ×3 | `var(--dur-fast) ease` ×3, кривая `ease` остаётся (hover и цвет) |
| `.donecard` | `.32s cubic-bezier(.2,.8,.2,1)` | `var(--dur-ui) var(--ease-out)` |
| шеврон `.lesson>summary::after` | `.15s ease` | `var(--dur-ui) var(--ease-in-out)` (перемещение на экране) |
| `.ctrl` (стр. 103) | `;transition:opacity .15s,background .15s` | удалить, это мёртвый код |

## Repo conventions to follow

- Токены живут в блоке `:root{ ... }` в начале `<style>` (стр. 8-20), цвета там уже заданы через `--имя:значение;`.
- Добавь токены **одной новой строкой** сразу после строки с `--key-bg:...` внутри `:root`, чтобы сдвинуть нумерацию строк на минимум.
- Токены движения не зависят от темы, в тёмные блоки (`prefers-color-scheme: dark`, `[data-theme="dark"]`) их не копируй.

## Steps

1. В `:root` добавь строку с токенами из раздела Target.
2. Замени `transition:width .3s` в `.bar i` на `transition:width 300ms var(--ease-out)`.
3. В строке `.btn,.modes button,nav.tabs a,.cell,.ctrl,.dev2 .el,.branch{transition:...}` замени каждое `.12s` на `var(--dur-fast)`. Слово `ease` оставь.
4. Замени `animation:donein .32s cubic-bezier(.2,.8,.2,1)` на `animation:donein var(--dur-ui) var(--ease-out)`.
5. В `.lesson>summary::after` замени `transition:transform .15s ease` на `transition:transform var(--dur-ui) var(--ease-in-out)`.
6. В правиле `.ctrl{...}` удали хвост `;transition:opacity .15s,background .15s`.
7. Пересобери: `python3 -I tools/build_site.py src/guide.html index.html`.

## Boundaries

- Меняй только значения `transition` и `animation` и добавь одну строку токенов. Остальные стили не трогай.
- Не меняй `@keyframes donein` и разметку.
- Правила `prefers-reduced-motion` (стр. 352, 373, 409, 461) не трогай. Они в плане, который не входит в эту партию.
- Если найденный код не совпадает с выдержками (дрейф), остановись и сообщи, не импровизируй.
- Править `index.html` и `sw.js` вручную нельзя, только через сборку.

## Verification

- **Mechanical**: после сборки `grep -c 'cubic-bezier(.2,.8,.2,1)' src/guide.html` даёт `0`. `grep -n -E 'transition:[^;}]*\.[0-9]+s' src/guide.html` не находит ни `.12s`, ни `.15s` в этих правилах. Сборка завершается без ошибок. Опционально: Playwright-чеклист из `ai-memory/workflow.md` (пункты «ошибки консоли» и «reduced motion»).
- **Feel check**: открой `python3 -m http.server 8765` и проверь:
  - прогресс-бар урока заполняется плавно и быстро стартует (ease-out);
  - карточка «Урок пройден» выезжает на 6px и проявляется за 200 мс;
  - шеврон урока поворачивается заметно плавнее, без рывка в начале;
  - в DevTools, панель Animations на 10%, нет рывка на старте карточки.
- **Done when**: значений `.12s`, `.15s`, `.32s` и ручной кривой `cubic-bezier(.2,.8,.2,1)` в движении не осталось, а визуально поведение прежнее или чуть бодрее на старте.
