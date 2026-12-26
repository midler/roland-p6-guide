import { LANG } from "../lib/lang.js";
/* ---------------- VIDEOS ---------------- */
export const Y="https://www.youtube.com/watch?v=";
const groups=[
 {name:"На русском · канал Vladislav CREW",lang:"ru",items:[
  ["Распаковка и первые впечатления об Roland P6",Y+"-gMw6gDpS9I","Что в коробке и первое знакомство.",["00"]],
  ["Почему Roland P-6 — лучший выбор для новичка",Y+"d3uRNdytUa0","Сильные стороны прибора для начинающих.",["04","05","07","08","13"]],
  ["Обзор на Roland P6 / Tutorial",Y+"SqH9BcxpVhk","Обзор с объяснением работы. Хорошее начало перед уроками 00–04.",["00","02"]],
  ["Как нарезать сэмпл (Chopping)",Y+"NFZsxg4q75Y","Нарезка сэмпла на P-6.",["11","14","19"]],
  ["Как сделать синт на Roland P6",Y+"veNheHzqi8Y","Как превратить сэмпл в синтезаторный звук.",["03","15","16"]],
  ["Sidechain on Roland P6",Y+"D9hKUrkjH0U","Эффект «качающего» сайдчейна на P-6.",["04","06","08","10","17"]],
  ["Arturia MiniLab 3 и Roland P6",Y+"0b3ZzmtAfKQ","P-6 с внешней MIDI-клавиатурой.",["20"]],
  ["Сделал хит на Roland P6 (Progressive House)",Y+"2JoKCge7QW8","Трек от начала до конца: пример для итогового сета.",["15"]],
  ["ЗОЖ — Roland P6",Y+"-EeP9wjumUs","Трек, сделанный на P-6.",["15"]],
  ["Мои Роланды / My projects on Roland",Y+"sLkPtMzkTUY","Подборка треков автора на приборах Roland.",["21"]],
  ["Roland P6 vs T.E. OP-Z",Y+"TTpTh6zf2N8","Сравнение с OP-Z.",["02"]],
  ["Roland P6 vs Circuit Rhythm",Y+"MMQ5cRmt7Ds","Сравнение с Novation Circuit Rhythm, часть 1.",["14"]],
  ["Roland P6 vs Circuit Rhythm, часть 2",Y+"5xllueR9U6M","Продолжение сравнения.",["06"]]]},
 {name:"На русском · другие авторы",lang:"ru",items:[
  ["ROLAND P-6 / Распаковка / Первые впечатления / Демо (PNV)",Y+"tKkJvIwi23M","Распаковка и демо звучания.",["00"]],
  ["Жёстко про Roland P-6 и S-1 (и немного про J-6) (BND)",Y+"pLBiwzziB0I","Мнение о P-6 рядом с другими приборами AIRA Compact.",["14","19","20","21"]]]},
 {name:"На английском",items:[
  ["Roland AIRA Compact P-6 Creative Sampler",Y+"OgHoQyyOL1o","Официальный 24-минутный разбор от Roland (ведущий Dustin Good): входы, редактирование, эффекты, нарезка, секвенсор, гранулы, ресемплинг. Лучший первый ролик.",["00","02","04","06","07","10","11","13","14"]],
  ["Introducing Roland AIRA Compact P-6 Creative Sampler",Y+"xmMerCybP4Q","Официальная 10-минутная презентация: запись через входы и микрофон, Chop и step sampling, гранулы, секвенсор с эффектами и ресемплингом, связка с T-8, J-6, E-4 и S-1. Обзорный, без пошаговых нажатий — хорош до урока 00 и перед уроком 14.",["00","14"]],
  ["The Roland P-6 Sampling — Guide tutorial (XNB)",Y+"ykDvjIwl2ps","Разбор сэмплирования.",["09","10"]],
  ["Tactics for Chopping Samples on the Roland P-6 (Jay Maculate)",Y+"bqO9pEgdo_c","Нарезка сэмплов: проверка на двух срезах.",["11"]],
  ["Master the Roland P-6 with these MUST KNOW tips! (SPVIDZ)",Y+"MF4EohXfTEo","Подборка обязательных приёмов.",["00","02","04","11"]],
  ["4 Roland P-6 limitations you should know BEFORE buying (SPVIDZ)",Y+"hrOeBB2MfDA","Ограничения прибора: полезно знать, чтобы не биться о них.",["09"]],
  ["I've been sleeping on this P6 FX Technique (SPVIDZ)",Y+"x8jNZUJDjTg","Приём с эффектами.",["13"]],
  ["This P6 feature could change my WHOLE WORKFLOW! (SPVIDZ)",Y+"FKXzYbeyAwI","Одна функция, меняющая подход к работе.",["11","19"]],
  ["How to organise the Roland P6 LIKE A PRO! (SPVIDZ)",Y+"O9y94OX6pmM","Как раскладывать сэмплы и паттерны по банкам.",["21"]],
  ["Is the Roland AIRA P6 Worth it in 2026? (ONE37Works)",Y+"kQOFFqQojwg","Стоит ли P-6 своих денег сегодня.",["14"]],
  ["Roland P-6 Beatmaking: Try THIS Workflow to Skip Menu Diving",Y+"sCoDX0v7mAM","Быстрый путь от сэмплирования до бита и нарезки.",["04","09"]],
  ["Sequencer Tips for the Roland P-6",Y+"hRx6BIV11Sk","Приёмы секвенсора.",["05","06","07"]],
  ["Roland P-6 Granular Engine Explained! Every Setting & How to Make a Beat",Y+"Z-i_7HeJrfw","Все параметры гранулярного движка по шагам.",["12"]],
  ["The Roland P6 Granular Engine is INSANE… Here's how to use it",Y+"iUbUjdlCD3U","Ещё один разбор гранул на практике.",["12"]],
  ["Looper Workflow on the Roland P-6",Y+"yW00zmRJ3Xs","P-6 как лупер с хитростью через дилей.",["18"]],
  ["ROLAND AIRA P-6 USING THE SAMPLE TOOL",Y+"B2d_TBAO58E","Загрузка сэмплов с компьютера через P-6 Sample Tool.",["14","19"]],
  ["Roland AIRA Compact P-6 review + Tips & Tricks (BoBeats)",Y+"TFllWe3VmXA","Обзор с советами по работе.",["06","15"]],
  ["How I Like to Use the Roland P-6 (Full Workflow) (Jay Maculate)",Y+"V4JWVPrgjMg","Полный рабочий процесс одного автора от начала до конца.",["15","16"]],
  ["Roland P-6 Beatmaking & Tutorials (плейлист)","https://www.youtube.com/playlist?list=PLl2wltiAbqRhG1NeTzy36jnIUgvXyRjHo","Подборка роликов с битмейкингом на P-6.",[]]]},
 {name:"Документация",items:[
  ["Официальное руководство Roland P-6 (онлайн)","https://static.roland.com/manuals/p-6/en-US/index.html","Первоисточник всех нажатий в этом гайде. Версия 1.02.",[]]]}
];
// The English site shows English videos first and marks the Russian ones wherever a lesson links to them.
export const vidGroups=LANG==="en"?[...groups.filter(g=>!g.lang),...groups.filter(g=>g.lang)]:groups;
const RU_URLS=groups.filter(g=>g.lang==="ru").flatMap(g=>g.items.map(v=>v[1]));
export function inRussian(url){return LANG==="en"&&RU_URLS.includes(url)}
export const allVids=vidGroups.flatMap(g=>g.items);
