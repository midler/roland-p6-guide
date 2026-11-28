# 002 — Добавить тактильный отклик нажатия (scale .97)

- **Status**: TODO
- **Commit**: 3fb6912
- **Severity**: MEDIUM
- **Category**: Physicality & origin
- **Estimated scope**: 1 файл, 2 правила CSS + 1 блок reduced-motion
- **Зависит от**: 001 (токены `--ease-out`, `--dur-press`, `--dur-fast`)

## Problem

Нажатие даёт только затемнение через `filter`, без физического отклика. Для приложения-тренажёра, где основное действие это нажимать пэды, ручки и ячейки, кнопки ощущаются «пустыми». Номера строк даны для 3fb6912, ищи по тексту.

```css
/* src/guide.html:350-351 — current (после плана 001 в строке 350 будет var(--dur-fast) вместо .12s) */
.btn,.modes button,nav.tabs a,.cell,.ctrl,.dev2 .el,.branch{transition:filter .12s ease,background-color .12s ease,border-color .12s ease}
.btn:active,.modes button:active,nav.tabs a:active,.cell:not(:disabled):active,.ctrl:active,.dev2 .el:active,.branch:active{filter:brightness(.88)}
/* src/guide.html:352 */
@media (prefers-reduced-motion:reduce){.btn,.modes button,nav.tabs a,.cell,.ctrl,.dev2 .el,.branch{transition:none}}
```

На этих элементах `transform` в CSS нигде не задан (проверено), конфликта со scale нет.

## Target

```css
.btn,.modes button,nav.tabs a,.cell,.ctrl,.dev2 .el,.branch{transition:transform var(--dur-press) var(--ease-out),filter var(--dur-fast) ease,background-color var(--dur-fast) ease,border-color var(--dur-fast) ease}
.btn:active,.modes button:active,nav.tabs a:active,.cell:not(:disabled):active,.ctrl:active,.dev2 .el:active,.branch:active{filter:brightness(.88)}
@media (prefers-reduced-motion:no-preference){
  .btn:active,.modes button:active,.cell:not(:disabled):active,.ctrl:active,.dev2 .el:active{transform:scale(.97)}
  .branch:active{transform:scale(.98)}
}
```

- Затемнение остаётся (это отклик, он не движение).
- `nav.tabs a` в scale не включаем: ссылки в липкой панели вкладок не должны «пружинить».
- `.branch` это большая карточка, ей хватает `.98`.
- При reduced-motion движения нет, остаётся только `filter`.

## Repo conventions to follow

- Все состояния нажатия собраны двумя соседними правилами (стр. 350-351); новый блок ставь сразу после строки 351.
- Токены `--ease-out`, `--dur-press`, `--dur-fast` появляются в плане 001. Если плана 001 ещё нет, остановись и сообщи.
- Reduced-motion стилизован блоками `@media (prefers-reduced-motion:...)` рядом с основным правилом (стр. 352).

## Steps

1. В правиле transition (стр. 350) добавь **первым** элементом `transform var(--dur-press) var(--ease-out),` и убедись, что остальные три записи используют `var(--dur-fast) ease`.
2. Строку 351 (`filter:brightness(.88)`) не меняй.
3. Сразу после неё добавь блок `@media (prefers-reduced-motion:no-preference){...}` из раздела Target.
4. Строку 352 (reduce, `transition:none`) оставь без изменений: она отключает и transform-переход, а scale в этом режиме не задан.
5. Пересобери: `python3 -I tools/build_site.py src/guide.html index.html`.

## Boundaries

- Не меняй `:hover`, `:focus-visible` и цвета.
- Не добавляй scale на `nav.tabs a`.
- Не трогай JS и разметку.
- Не включай `will-change`.
- Если у какого-то из перечисленных селекторов в файле найдётся собственный `transform` (дрейф после 3fb6912), остановись и сообщи.

## Verification

- **Mechanical**: сборка без ошибок. `grep -n 'scale(.97)' src/guide.html` находит один блок. Playwright-чеклист: нет прокрутки вбок, нет ошибок консоли.
- **Feel check** (телефон 390×844 и десктоп, светлая и тёмная темы):
  - Нажми и удерживай пэд на схеме, ячейку секвенсора, кнопку «Готово»: элемент слегка проседает (.97), на отпускании за ~160 мс возвращается без перелёта.
  - Частые нажатия подряд не дёргаются: transform ретаргетится, а не перезапускается.
  - Сетка ячеек не «ползёт», соседи не двигаются (scale не влияет на layout).
  - Включи `prefers-reduced-motion: reduce` (DevTools, Rendering): ничего не масштабируется, затемнение остаётся.
- **Done when**: все перечисленные элементы дают scale-отклик при `:active`, при reduced-motion движения нет.
