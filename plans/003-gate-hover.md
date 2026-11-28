# 003 — Ограничить :hover устройствами с курсором

- **Status**: TODO
- **Commit**: 3fb6912
- **Severity**: MEDIUM
- **Category**: Accessibility (touch)
- **Estimated scope**: 1 файл, 3 правила CSS (без новых стилей)

## Problem

Три hover-правила не обёрнуты в проверку `(hover:hover) and (pointer:fine)`. На телефоне (основное устройство для этого тренажёра) после тапа hover «залипает»: карточка остаётся с акцентной рамкой, а кнопка `kbd[data-ctl]` остаётся осветлённой на 25%, пока не тапнешь в другое место. В файле нет ни одного `@media (hover…)` (проверено grep). Номера строк даны для 3fb6912, ищи по тексту.

```css
/* src/guide.html:276 */
.troot:hover{border-color:color-mix(in srgb,var(--ink) 35%,var(--line))}.troot.complete{border-color:var(--done)}
/* src/guide.html:294 */
.branch:hover,.branch:focus-visible{border-color:var(--accent)}
/* src/guide.html:422 */
main kbd[data-ctl]:hover{filter:brightness(1.25)}
```

## Target

```css
/* стр. 276: порядок «hover, потом .complete» сохраняется, поэтому .complete по-прежнему выигрывает */
@media (hover:hover) and (pointer:fine){.troot:hover{border-color:color-mix(in srgb,var(--ink) 35%,var(--line))}}.troot.complete{border-color:var(--done)}
/* стр. 294 */
@media (hover:hover) and (pointer:fine){.branch:hover{border-color:var(--accent)}}
.branch:focus-visible{border-color:var(--accent)}
/* стр. 422 */
@media (hover:hover) and (pointer:fine){main kbd[data-ctl]:hover{filter:brightness(1.25)}}
```

Фокус с клавиатуры (`:focus-visible`) остаётся без изменений и работает на любом устройстве.

## Repo conventions to follow

- Правила в файле минифицированы в одну строку; сохраняй такой стиль.
- Не переставляй правила местами: порядок определяет каскад при равной специфичности (`.troot:hover` и `.troot.complete` оба `0,2,0`).

## Steps

1. Строка 276: оберни только `.troot:hover{...}` в `@media (hover:hover) and (pointer:fine){...}`, `.troot.complete{...}` оставь после блока.
2. Строка 294: раздели `.branch:hover,.branch:focus-visible{...}` на два правила, как в Target (hover в media, `:focus-visible` отдельно, выше или ниже в том же месте).
3. Строка 422: оберни `main kbd[data-ctl]:hover{...}` в тот же media-запрос.
4. Пересобери: `python3 -I tools/build_site.py src/guide.html index.html`.

## Boundaries

- Не меняй значения цветов и фильтров, не добавляй новые hover-эффекты.
- Не трогай `:active` и `:focus-visible` других элементов.
- Другие `:hover` в файле (если появятся) вне задачи, сообщи отдельно.

## Verification

- **Mechanical**: сборка без ошибок. `grep -n -E '[^)]\{[^}]*:hover|:hover\{' src/guide.html` показывает, что все `:hover` внутри `@media (hover:hover)`.
- **Feel check**:
  - Десктоп (мышь): наведи на карточку ветки, `.troot` и `kbd[data-ctl]`, эффект как раньше.
  - Эмуляция телефона в DevTools (touch): тапни карточку ветки или `kbd[data-ctl]`. Рамка или осветление **не** остаются после тапа (пока не открылась страница).
  - Клавиатура: Tab на `.branch` подсвечивает рамку акцентом, как раньше.
- **Done when**: на touch-устройстве hover-состояний не остаётся, на десктопе всё работает по-прежнему.
