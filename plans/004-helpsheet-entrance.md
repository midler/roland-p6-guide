# 004 — Плавное появление нижней подсказки (`#helpSheet`)

- **Status**: DONE
- **Commit**: 3fb6912
- **Severity**: LOW (упущенная возможность)
- **Category**: Missed opportunities
- **Estimated scope**: 1 файл, 1 блок CSS (+ `@keyframes`)
- **Зависит от**: 001 (токены `--ease-out`, `--dur-ui`)

## Problem

Нижняя подсказка открывается эпизодически (по тапу на `kbd[data-ctl]`), но появляется мгновенно: `h.hidden=false`. Для пространственно связанного листа это резкий скачок снизу экрана. Номера строк даны для 3fb6912, ищи по тексту.

```css
/* src/guide.html:423 — current (фрагмент) */
.helpsheet{position:fixed;left:50%;transform:translateX(-50%);bottom:16px;width:min(560px,calc(100vw - 16px));...}
```
```js
/* src/guide.html:3257 — менять НЕ нужно */
function openHelp(html){const h=document.getElementById("helpSheet");h.querySelector(".hbody").innerHTML=html;h.hidden=false;...}
```

Важная деталь: лист центрируется через `transform:translateX(-50%)`. Если анимировать только `translateY`, он уедет вбок. Поэтому `translateX(-50%)` обязательно повторяется в обоих кадрах.

## Target

```css
@media (prefers-reduced-motion:no-preference){
  .helpsheet:not([hidden]){animation:sheetin var(--dur-ui) var(--ease-out)}
}
@media (prefers-reduced-motion:reduce){
  .helpsheet:not([hidden]){animation:sheetfade var(--dur-ui) ease}
}
@keyframes sheetin{from{opacity:0;transform:translateX(-50%) translateY(8px)}to{opacity:1;transform:translateX(-50%)}}
@keyframes sheetfade{from{opacity:0}}
```

- Выход остаётся мгновенным: для закрытия по Esc или кнопке это нормально.
- При reduced-motion движение убрано, остаётся лёгкое проявление.
- Повторный вызов `openHelp` при уже открытом листе анимацию не перезапускает: `:not([hidden])` совпадает всё время.

## Repo conventions to follow

- Анимации входа в файле: `@keyframes donein` (стр. 410) с `@media (prefers-reduced-motion:no-preference)` вокруг правила. Следуй этому образцу.
- Токены движения из плана 001.

## Steps

1. Сразу после правила `.helpsheet{...}` (стр. 423) добавь блоки из раздела Target.
2. JS (`openHelp`, `closeHelp`) не меняй.
3. Пересобери: `python3 -I tools/build_site.py src/guide.html index.html`.

## Boundaries

- Не трогай `#detail.sheet` (стр. 483): он меняется при каждом тапе по контролу, ему анимация не нужна.
- Не добавляй анимацию выхода и не меняй атрибут `hidden`.
- Не меняй позиционирование листа.

## Verification

- **Mechanical**: сборка без ошибок, `@keyframes sheetin` и `sheetfade` есть в `src/guide.html`.
- **Feel check**:
  - Тапни `kbd[data-ctl]` в тексте урока: лист поднимается на 8px и проявляется за 200 мс, **остаётся по центру** (если съезжает вбок, потерян `translateX(-50%)`).
  - Быстро открой, закрой и открой снова: без залипаний.
  - Раскрытый лист при смене содержимого (другой `kbd`) не дёргается.
  - В DevTools, панель Animations на 10%, нет мигания слева направо.
  - `prefers-reduced-motion: reduce`: подсказка только проявляется, без сдвига.
- **Done when**: лист появляется плавно, всегда по центру, выход мгновенный.
