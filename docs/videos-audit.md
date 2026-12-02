# Сверка видео: субтитры, наличие в обучалке и привязка к урокам

Проверено по файлам проекта:
- список видео на странице `/videos/` и блок «Источники» внутри уроков — [`src/data/videos.js`](../src/data/videos.js) (33 отдельных YouTube-ролика + 1 плейлист + 1 ссылка на руководство);
- блок «Смотри в роликах» (`tc`) и поле `src` в уроках — [`src/data/lessons.js`](../src/data/lessons.js) (27 уникальных YouTube ID; в [`src/data/genre-lessons.js`](../src/data/genre-lessons.js) ссылок на видео нет);
- как устроен вывод в интерфейсе — [`src/client/guide.js`](../src/client/guide.js) (`l.src`, `l.tc` и `allVids.filter(v => v[3].includes(l.n))`);
- папка субтитров — [`docs/p6-subs/`](./p6-subs/) (32 видео, 70 файлов `.vtt`/`.description`) и конспект [`docs/p6-notes.md`](./p6-notes.md) (32 видео);
- внешняя подборка ссылок — [`docs/resources.md`](./resources.md).

---

## 1. Видео без субтитров (в `docs/p6-subs/` и `docs/p6-notes.md`)

### Уже используются в обучалке
| ID | Название | Где в обучалке |
|---|---|---|
| [`xmMerCybP4Q`](https://www.youtube.com/watch?v=xmMerCybP4Q) | Introducing Roland AIRA Compact P-6 Creative Sampler | `src/data/videos.js` (привязан к урокам `01`, `14`) |
| [`bqO9pEgdo_c`](https://www.youtube.com/watch?v=bqO9pEgdo_c) | Tactics for Chopping Samples on the Roland P-6 (Jay Maculate) | `src/data/lessons.js` (`tc` в уроке `11`, `02:03`) |

> Плейлист [`PLl2wltiAbqRhG1NeTzy36jnIUgvXyRjHo`](https://www.youtube.com/playlist?list=PLl2wltiAbqRhG1NeTzy36jnIUgvXyRjHo) (*Roland P-6 Beatmaking & Tutorials*) из `src/data/videos.js` — это подборка, её отдельные видео в `docs/p6-subs/` не выгружались.

### Новые видео из `docs/resources.md` (пока без субтитров)
- `NnQRZFjLRlo` — Loopop: *Roland Compact P-6 Review // Sampling, Granular and Beatmaking Tutorial* (EN)
- `IlHjFusibU8` — XNB: *The ROLAND P-6 deep dive guide tutorial* (EN)
- `omIjEu1Re9s` — decomposer: *Roland P-6: Novice Tutorial* (EN)
- `aQu4Lod0gZY` — Sunwarper: *My Favorite Roland P-6 Cheat Codes for Better Beatmaking* (EN)
- `vhoYzGVloOY` — AudioPilz: *Bad Gear - P-6* (EN)
- `WbtGNhFf7Kw` — Human Wave: *Roland P-6 granular sampler editor* (EN)
- `ShHKlmU6z8o` — Dabi The Prophet: *Roland P-6 Granular Configuration (Free MIDI Layout)* (EN)
- `7JtA7utQNNo` — Becky Santos: *Cómo SAMPLEAR con el P-6 de Roland* (ES)
- `sbs-pTLz3g4` — Becky Santos: *Tutorial sobre Granular en el P-6 de Roland* (ES)
- `27Dtg1dnom4` — Becky Santos: *Presentación del Sampler P-6 de Roland* (ES)

---

## 2. Каких видео нет в обучалке

### Есть в уроке (`tc`), но отсутствует в `src/data/videos.js`
| ID | Название | Где в уроках | Что сделать |
|---|---|---|---|
| [`bqO9pEgdo_c`](https://www.youtube.com/watch?v=bqO9pEgdo_c) | Tactics for Chopping Samples on the Roland P-6 (Jay Maculate) | Урок `11` (`02:03`) | Добавить в `src/data/videos.js` с привязкой к `["11"]` |

### Найдены в `docs/resources.md`, но нет ни в `src/data/videos.js`, ни в уроках
- **Обзоры и гайды (EN):** [`NnQRZFjLRlo`](https://www.youtube.com/watch?v=NnQRZFjLRlo) (Loopop), [`IlHjFusibU8`](https://www.youtube.com/watch?v=IlHjFusibU8) (XNB Deep Dive), [`omIjEu1Re9s`](https://www.youtube.com/watch?v=omIjEu1Re9s) (decomposer, для новичков), [`aQu4Lod0gZY`](https://www.youtube.com/watch?v=aQu4Lod0gZY) (Sunwarper, шорткаты), [`vhoYzGVloOY`](https://www.youtube.com/watch?v=vhoYzGVloOY) (AudioPilz).
- **Гранулярные MIDI-редакторы (EN):** [`WbtGNhFf7Kw`](https://www.youtube.com/watch?v=WbtGNhFf7Kw) (TouchOSC), [`ShHKlmU6z8o`](https://www.youtube.com/watch?v=ShHKlmU6z8o) (MIDI Designer).
- **Пошаговые уроки на испанском (ES):** [`7JtA7utQNNo`](https://www.youtube.com/watch?v=7JtA7utQNNo) (сэмплинг), [`sbs-pTLz3g4`](https://www.youtube.com/watch?v=sbs-pTLz3g4) (гранулярный движок), [`27Dtg1dnom4`](https://www.youtube.com/watch?v=27Dtg1dnom4) (обзор).

---

## 3. Проверка правила: в уроке есть и ссылка на видео, и момент из видео

В интерфейсе урока ссылка на видео в блоке «Источники» берётся из `src/data/videos.js` (массив уроков у видео), а момент с таймкодом в блоке «Смотри в роликах» — из поля `tc` в `src/data/lessons.js`. Ниже — все расхождения, где есть только одно из двух.

### А. Есть обучение из видео (`src` или момент в `tc`), но не хватает второй части

1. **Урок `19` («Драм-кит на одном пэде»):** в `src` указан ролик *«Using the Sample Tool»* (`B2d_TBAO58E`), он есть в `videos.js` (`["14", "19"]`), **но в `tc` урока `19` (и `14`) нет момента с таймкодом из `B2d_TBAO58E`**.
2. **Урок `11` («Нарезка: step sampling и Chop»):** в `tc` стоит момент `bqO9pEgdo_c` (`02:03`), **но самого видео нет в `videos.js`** (не попадает в «Источники» и на `/videos/`).
3. **Урок `12` («Гранулярный пэд»):** в тексте шага сказано *«В одном из роликов сказано наоборот, верно так, как в руководстве»* — не уточнено, какой именно ролик и на какой минуте.

### Б. В уроке стоит момент в `tc`, но это видео не привязано к уроку в `src/data/videos.js`

Из-за этого в уроке есть таймкод в «Смотри в роликах», но видео **отсутствует в блоке «Источники» этого урока** (и на `/videos/` у ролика нет ссылки на урок):

| Урок | Видео ID в `tc` (с таймкодами) | Что сейчас в `videos.js` |
|---|---|---|
| `01` | `MF4EohXfTEo` (`06:35`) | `["02","04","11"]` (нет `01`) |
| `02` | `TTpTh6zf2N8` (`05:18`) | `[]` |
| `04` | `d3uRNdytUa0` (`06:40`, `29:46` — приёмы в `fixes` «не из руководства»), `D9hKUrkjH0U` (`06:53`) | `[]` и `["17"]` |
| `05` | `hRx6BIV11Sk` (`01:47`), `d3uRNdytUa0` (`04:39`) | `["06","07"]` и `[]` |
| `06` | `OgHoQyyOL1o` (`17:30`), `D9hKUrkjH0U` (`08:15`, `09:46`), `5xllueR9U6M` (`13:50`) | нет `06` ни у одного |
| `07` | `OgHoQyyOL1o` (`20:00`), `d3uRNdytUa0` (`10:04`) | нет `07` ни у одного |
| `08` | `D9hKUrkjH0U` (`05:31`), `d3uRNdytUa0` (`07:00`) | нет `08` ни у одного |
| `09` | `OgHoQyyOL1o` (`00:55` — в шаге ссылка на ролик Roland про автоотключение микрофона) | `["01","02","04","10","11","13"]` (нет `09`) |
| `10` | `ykDvjIwl2ps` (`08:05`, `12:14`), `D9hKUrkjH0U` (`12:04`) | `["09"]` и `["17"]` |
| `12` | `veNheHzqi8Y` (`30:38`), `OgHoQyyOL1o` (`21:01`) | нет `12` ни у одного |
| `13` | `d3uRNdytUa0` (`39:23`) | `[]` |
| `14` | `OgHoQyyOL1o` (`04:00`), `MMQ5cRmt7Ds` (`23:06`), `kQOFFqQojwg` (`08:11`), `pLBiwzziB0I` (`09:52`), `NFZsxg4q75Y` (`06:41`, `11:54`) | нет `14` ни у одного |
| `15` | `veNheHzqi8Y` (`45:28`) | `["03","16"]` |
| `19` | `NFZsxg4q75Y` (`01:14`), `pLBiwzziB0I` (`17:54`) | `["11"]` и `[]` |
| `20` | `pLBiwzziB0I` (`30:37`) | `[]` |
| `21` | `sLkPtMzkTUY` (`11:00`), `pLBiwzziB0I` (`18:35`) | `[]` и `[]` |

### В. Видео привязано к уроку в `src/data/videos.js`, но нет момента `tc` в самом уроке

Здесь в уроке есть ссылка в «Источниках», но нет ни одного таймкода в «Смотри в роликах» (`tc`):

- `01`: `SqH9BcxpVhk`, `OgHoQyyOL1o`, `xmMerCybP4Q`
- `02`: `MF4EohXfTEo`
- `03`: `veNheHzqi8Y`
- `04`: `MF4EohXfTEo`, `sCoDX0v7mAM`, `875wlkQtxmw`
- `06`: `hRx6BIV11Sk`, `TFllWe3VmXA`
- `07`: `hRx6BIV11Sk`
- `09`: `sCoDX0v7mAM`
- `12`: `iUbUjdlCD3U`
- `14`: `xmMerCybP4Q`, `B2d_TBAO58E`
- `15`: `-EeP9wjumUs`, `TFllWe3VmXA`
- `19`: `B2d_TBAO58E` (при этом указан в `src` урока)
