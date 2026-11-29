---
title: "Шестнадцатый кусок моего промпта считался в 4 раза дольше первого"
description: "Я скормил Qwen2.5-0.5B 8192 токена кусками по 512. Последний кусок считался в 4,15 раза дольше первого, а моя прикидка, где внимание обгонит всё остальное, в 2 прогонах ошиблась минимум в 2,6 раза. Потом я положил эти числа рядом с размером кэша и прайсами октября 2024 года."
date: 2024-10-05
lang: ru
translationKey: long-context-cost
tags: ["llm", "performance", "numbers"]
---

Я скормил маленькой модели 8192 токена кусками по 512 и записал время каждого вызова `llama_decode`. На первый кусок ушло 3,80 с, на последний 15,78 с. Размер один и тот же, а времени в 4,15 раза больше.

Дороговизну длинного контекста я всегда объяснял одним словом "квадратично" и ни разу не замерил, с какого места этот квадрат вообще видно. Провайдеры берут за каждый входной токен одну и ту же цену, значит квадрат куда-то девается, а куда, я не знал.

Сама арифметика известна. Carol Chen в 2022 году написала "Transformer Inference Arithmetic", Pope с коллегами в том же году посчитали это для настоящих TPU. Мне хотелось чисел из одного процесса, который можно запустить ещё раз.

## Обстановка

Модель я взял Qwen2.5-0.5B-Instruct, официальный файл gguf `q8_0` от сентября. Запускал через питоновскую обёртку llama.cpp версии 0.3.1, она вышла в прошлое воскресенье. Готовый пакет wheel у меня не загрузился, поэтому llama.cpp я собрал из исходников, которые лежат в том же пакете. Считалось всё в 2 потока на общей виртуальной машине с 4 ядрами, без GPU. Промпт это 8192 случайных номера токенов с фиксированным зерном, потому что время от смысла текста не зависит. Один проход состоит из 16 кусков. Потом 7 из них я повторил вперемешку, начиная с сохранённого кэша.

До запуска я сделал прикидку по `config.json`. Все слои, кроме расчёта оценок внимания, требуют 716 миллионов операций на токен. Внимание добавляет 86 016 операций за каждый токен, который уже лежит в кэше. Поровну выходит при 8320 токенах в кэше, сразу за концом моего прогона. То есть я ждал, что внимание всё время будет стоить меньше остального.

## Чтение промпта

<figure class="fig">
<svg viewBox="0 0 680 302" role="img" aria-label="Секунды на кусок в 512 токенов, 16 кусков до 8192 токенов. Столбцы растут с 3,80 до 15,78 секунды. 7 точек это повторы отдельных кусков. Прикидка по операциям, тонкая линия, кончается около 7,1 секунды.">
  <line x1="50" y1="230.0" x2="665" y2="230.0" class="f-plain"/>
  <text x="42.0" y="234.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0</text>
  <line x1="50" y1="181.0" x2="665" y2="181.0" class="f-plain"/>
  <text x="42.0" y="185.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">4</text>
  <line x1="50" y1="132.0" x2="665" y2="132.0" class="f-plain"/>
  <text x="42.0" y="136.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">8</text>
  <line x1="50" y1="83.0" x2="665" y2="83.0" class="f-plain"/>
  <text x="42.0" y="87.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">12</text>
  <line x1="50" y1="34.0" x2="665" y2="34.0" class="f-plain"/>
  <text x="42.0" y="38.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">16</text>
  <rect x="55.0" y="183.4" width="28.4" height="46.6" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <rect x="93.4" y="176.7" width="28.4" height="53.3" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="107.7" y="246.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1024</text>
  <rect x="131.9" y="168.1" width="28.4" height="61.9" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <rect x="170.3" y="148.7" width="28.4" height="81.3" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="184.5" y="246.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">2048</text>
  <rect x="208.8" y="151.2" width="28.4" height="78.8" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <rect x="247.2" y="145.3" width="28.4" height="84.7" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="261.4" y="246.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">3072</text>
  <rect x="285.6" y="139.3" width="28.4" height="90.7" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <rect x="324.1" y="136.3" width="28.4" height="93.7" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="338.3" y="246.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">4096</text>
  <rect x="362.5" y="128.6" width="28.4" height="101.4" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <rect x="400.9" y="108.6" width="28.4" height="121.4" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="415.2" y="246.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">5120</text>
  <rect x="439.4" y="80.2" width="28.4" height="149.8" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <rect x="477.8" y="60.5" width="28.4" height="169.5" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="492.0" y="246.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">6144</text>
  <rect x="516.3" y="62.2" width="28.4" height="167.8" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <rect x="554.7" y="64.2" width="28.4" height="165.8" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="568.9" y="246.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">7168</text>
  <rect x="593.1" y="53.3" width="28.4" height="176.7" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <rect x="631.6" y="36.7" width="28.4" height="193.3" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="645.8" y="246.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">8192</text>
  <polyline points="69.2,183.4 107.7,180.8 146.1,178.1 184.5,175.4 223.0,172.7 261.4,170.0 299.8,167.3 338.3,164.6 376.7,161.9 415.2,159.2 453.6,156.5 492.0,153.8 530.5,151.1 568.9,148.4 607.3,145.7 645.8,143.0" style="fill:none;stroke:var(--ink);stroke-width:1.5"/>
  <circle cx="645.8" cy="41.9" r="4" style="fill:var(--ink);stroke:none"/>
  <circle cx="69.2" cy="182.2" r="4" style="fill:var(--ink);stroke:none"/>
  <circle cx="453.6" cy="81.0" r="4" style="fill:var(--ink);stroke:none"/>
  <circle cx="223.0" cy="143.8" r="4" style="fill:var(--ink);stroke:none"/>
  <circle cx="530.5" cy="72.7" r="4" style="fill:var(--ink);stroke:none"/>
  <circle cx="338.3" cy="115.5" r="4" style="fill:var(--ink);stroke:none"/>
  <circle cx="415.2" cy="94.2" r="4" style="fill:var(--ink);stroke:none"/>
  <text x="69.2" y="171.4" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">3,80</text>
  <text x="10.0" y="14.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">секунд на 512 токенов</text>
  <text x="665.0" y="266.0" text-anchor="end" class="f-label f-muted" style="font-size:10px">прочитано токенов</text>
  <rect x="50.0" y="278.0" width="12.0" height="12.0" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="68.0" y="288.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">замер</text>
  <circle cx="196" cy="284" r="4" style="fill:var(--ink);stroke:none"/>
  <text x="206.0" y="288.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">повтор</text>
  <line x1="320" y1="284" x2="344" y2="284" style="stroke:var(--ink);stroke-width:1.5"/>
  <text x="352.0" y="288.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">прикидка по операциям</text>
</svg>
<figcaption>Время каждого куска в 512 токенов за один проход. Прикидка начинается с измеренного первого куска и растёт по счёту операций.</figcaption>
</figure>

Прикидка это тонкая линия, столбцы уходят от неё на третьем куске. Если провести прямую через все 16 кусков, внимание сравнивается с остальным на 1538 токенах. Если взять только первые 8, на 3151. Прикидка обещала 8320. Заранее я записал, что расхождение больше чем в 1,5 раза означает плохую прикидку. Она ошиблась минимум в 2,6 раза.

Второй критерий тоже провалился. Для прямой я хотел R² выше 0,98, а получил 0,956. Повтор 7 кусков говорит, что часть этого просто шум. Крайние куски совпали с точностью до 3%. Но кусок, который заканчивается на 4096, в первый раз занял 7,65 с, а в повторе 9,35 с, при этом load average на 4 ядрах держался около 6.

Потом я прогнал всё целиком второй раз на той же машине и по отдельным кускам результаты не совпали. Отдельные куски сдвинулись от минус 27% до плюс 46%, R² упал до 0,86. Пересечение вышло на 3078 токенах по всем кускам и на 2605 по первым 8. Между прогонами я ничего не менял. Скорее всего, дело в соседях: виртуальная машина в этом прогоне теряла от 6 до 15% времени на steal. По двум прогонам пересечение лежит где-то между 1500 и 3200 токенами. Прикидка в 8320 неверна в обоих.

Ошибка, думаю, в том, что я считал все операции одинаково дорогими. По первой подгонке всё, что от глубины не зависит, идёт со скоростью от 105 до 150 миллиардов операций в секунду. Внимание по кэшу в f16 идёт со скоростью от 28 до 40. Туда же попал softmax, его я не считал вовсе.

Чтение всех 8192 токенов в первом прогоне заняло 149,9 с. При переходе от 512 к 1024 время растёт в 2,15 раза, от 4096 к 8192 в 3,11 раза. Чистый квадрат дал бы 4. Так что на этой машине около 1000 токенов рост ещё выглядит почти линейным и подходит к квадрату только к 8000.

Попробовал я и опцию flash attention, которая по идее должна помогать. В этой сборке с ним вышло медленнее, 66,2 с против 48,2 с на первых 4096 токенах. Второй прогон дал 74,0 с против 57,3 с. В исходниках версия для CPU берёт по одной строке запроса и проходит для неё весь кэш. На каждый токен в кэше она делает одно скалярное произведение длины 64 и одну экспоненту. Она даже пропускает замаскированную половину, которую обычный путь считает и выбрасывает. Обычный путь делает ту же работу блочным умножением матриц. Почему построчный цикл тут проигрывает, я не замерял.

## Каждый выходной токен тоже платит

Я ждал, что генерация глубину почти не заметит. Рассчитывал максимум на 20% прироста при 8192, потому что кэш там занимает 100 МБ против 676 МБ весов, это 15%.

| токенов в кэше | мс на выходной токен |
|---|---|
| 512 | 23,4 |
| 1024 | 24,7 |
| 2048 | 29,9 |
| 4096 | 34,4 |
| 8192 | 49,2 |

Вышло в 2,1 раза больше, повтор на 8192 дал 51,6 мс. Во втором прогоне малые глубины шумели, на 512 было 36,2 мс. Там отношение вышло 1,5, всё равно намного выше моих 20%. Моя прикидка, видимо, ошиблась потому, что учла только прочитанные байты и забыла про умножение. Если все лишние 26 мс на 8192 уходят на внимание, это примерно 26 миллиардов операций в секунду. Это чуть меньше, чем получилось на чтении промпта.

<figure class="fig">
<svg viewBox="0 0 680 266" role="img" aria-label="Медианное время одного выходного токена при 512, 1024, 2048, 4096 и 8192 токенах в кэше: 23,4, 24,7, 29,9, 34,4 и 49,2 мс. Пунктир на 28,1 мс показывает прикидку плюс 20 процентов для 8192.">
  <line x1="50" y1="220.0" x2="560" y2="220.0" class="f-plain"/>
  <text x="42.0" y="224.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0</text>
  <line x1="50" y1="158.0" x2="560" y2="158.0" class="f-plain"/>
  <text x="42.0" y="162.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">20</text>
  <line x1="50" y1="96.0" x2="560" y2="96.0" class="f-plain"/>
  <text x="42.0" y="100.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">40</text>
  <line x1="50" y1="34.0" x2="560" y2="34.0" class="f-plain"/>
  <text x="42.0" y="38.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">60</text>
  <rect x="72.0" y="147.4" width="58.0" height="72.6" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="101.0" y="141.4" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">23,4</text>
  <text x="101.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">512</text>
  <rect x="174.0" y="143.4" width="58.0" height="76.6" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="203.0" y="137.4" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">24,7</text>
  <text x="203.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1024</text>
  <rect x="276.0" y="127.3" width="58.0" height="92.7" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="305.0" y="121.3" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">29,9</text>
  <text x="305.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">2048</text>
  <rect x="378.0" y="113.4" width="58.0" height="106.6" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="407.0" y="107.4" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">34,4</text>
  <text x="407.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">4096</text>
  <rect x="480.0" y="67.4" width="58.0" height="152.6" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="509.0" y="61.4" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">49,2</text>
  <text x="509.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">8192</text>
  <line x1="466" y1="132.9" x2="570" y2="132.9" style="stroke:var(--ink);stroke-width:1.5;stroke-dasharray:4 3"/>
  <text x="576.0" y="136.9" text-anchor="start" class="f-label f-ink" style="font-size:10px">моя прикидка</text>
  <text x="10.0" y="14.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">мс на выходной токен</text>
  <text x="560.0" y="256.0" text-anchor="end" class="f-label f-muted" style="font-size:10px">токенов в кэше</text>
</svg>
<figcaption>Выходной токен, медиана из 9. Пунктир это моя прикидка для 8192, сделанная до запуска.</figcaption>
</figure>

## 12 КБ на токен

Токен текста это примерно 4 байта. В этом кэше он занимает 12 288 байт, llama.cpp в логе пишет 96,75 МиБ на 8256 ячеек и формула даёт ровно это. У модели 2 головы ключей и значений вместо 14, то есть в 7 раз меньше. Для Llama 3.1 8B та же формула даёт 131 072 байта на токен, а на 128K токенов это 16 ГиБ.

Хранить кэш дёшево. Состояние на 8192 токенах я записал в файл и загрузил обратно. На чтение и загрузку ушло 0,158 с против 149,9 с чтения промпта, в 949 раз быстрее. Файл я записал только что, так что, скорее всего, он пришёл из страничного кэша. С холодного диска выйдет дольше. Логиты следующего токена после загрузки отличаются от исходных на 0,0, это я проверил на 512 токенах с загрузкой из памяти.

## При чём тут счёт

Чат каждый раз отправляет всю историю. Я взял 16 раундов, в каждом 200 токенов вопроса и 300 ответа, в конце это 8000 токенов текста. В сумме запросы содержат 63 200 входных токенов, из них 60 000 это повторно отправленная история. На 8 раундах выходит 15 600. То есть вдвое больше раундов дают в 4,05 раза больше входа с любой моделью, даже с такой, где внимание ничего не стоит. Эта часть квадрата берётся из повторной отправки истории. За неё провайдеры уже берут деньги за каждый токен.

<figure class="fig">
<svg viewBox="0 0 680 270" role="img" aria-label="Входные токены 16 запросов одного чата. В каждом 200 новых токенов акцентным цветом и история до него, от 0 до 7500 токенов. В сумме 63 200 токенов, из них 60 000 история.">
  <line x1="60" y1="220.0" x2="665" y2="220.0" class="f-plain"/>
  <text x="52.0" y="224.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0</text>
  <line x1="60" y1="173.5" x2="665" y2="173.5" class="f-plain"/>
  <text x="52.0" y="177.5" text-anchor="end" class="f-mono f-muted" style="font-size:11px">2000</text>
  <line x1="60" y1="127.0" x2="665" y2="127.0" class="f-plain"/>
  <text x="52.0" y="131.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">4000</text>
  <line x1="60" y1="80.5" x2="665" y2="80.5" class="f-plain"/>
  <text x="52.0" y="84.5" text-anchor="end" class="f-mono f-muted" style="font-size:11px">6000</text>
  <line x1="60" y1="34.0" x2="665" y2="34.0" class="f-plain"/>
  <text x="52.0" y="38.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">8000</text>
  <rect x="65.0" y="215.3" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="78.9" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1</text>
  <rect x="102.8" y="208.4" width="27.8" height="11.6" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="102.8" y="203.7" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="116.7" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">2</text>
  <rect x="140.6" y="196.8" width="27.8" height="23.3" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="140.6" y="192.1" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="154.5" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">3</text>
  <rect x="178.4" y="185.1" width="27.8" height="34.9" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="178.4" y="180.5" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="192.3" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">4</text>
  <rect x="216.3" y="173.5" width="27.8" height="46.5" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="216.3" y="168.8" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="230.2" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">5</text>
  <rect x="254.1" y="161.9" width="27.8" height="58.1" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="254.1" y="157.2" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="268.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">6</text>
  <rect x="291.9" y="150.3" width="27.8" height="69.8" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="291.9" y="145.6" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="305.8" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">7</text>
  <rect x="329.7" y="138.6" width="27.8" height="81.4" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="329.7" y="134.0" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="343.6" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">8</text>
  <rect x="367.5" y="127.0" width="27.8" height="93.0" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="367.5" y="122.3" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="381.4" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">9</text>
  <rect x="405.3" y="115.4" width="27.8" height="104.6" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="405.3" y="110.7" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="419.2" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">10</text>
  <rect x="443.1" y="103.8" width="27.8" height="116.3" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="443.1" y="99.1" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="457.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">11</text>
  <rect x="480.9" y="92.1" width="27.8" height="127.9" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="480.9" y="87.5" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="494.8" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">12</text>
  <rect x="518.8" y="80.5" width="27.8" height="139.5" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="518.8" y="75.8" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="532.7" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">13</text>
  <rect x="556.6" y="68.9" width="27.8" height="151.1" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="556.6" y="64.2" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="570.5" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">14</text>
  <rect x="594.4" y="57.3" width="27.8" height="162.8" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="594.4" y="52.6" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="608.3" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">15</text>
  <rect x="632.2" y="45.6" width="27.8" height="174.4" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="632.2" y="41.0" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="646.1" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">16</text>
  <text x="10.0" y="14.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">входных токенов в запросе</text>
  <text x="665.0" y="256.0" text-anchor="end" class="f-label f-muted" style="font-size:10px">реплика</text>
  <rect x="60.0" y="246.0" width="12.0" height="12.0" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <text x="78.0" y="256.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">история ещё раз</text>
  <rect x="300.0" y="246.0" width="12.0" height="12.0" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="318.0" y="256.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">новые токены</text>
</svg>
<figcaption>Вход каждого запроса в чате на 16 реплик. Серым повторно отправленная история, акцентная полоска это 200 новых токенов.</figcaption>
</figure>

По ценам этой недели gpt-4o берёт за такой вход 0,158 доллара, а за ответы 0,048. С 1 октября у OpenAI есть автоматическое кэширование, за повторный префикс от 1024 токенов берут половину цены. С ним вход стоит 0,091 доллара. У Claude 3.5 Sonnet с его кэшем вход дешевеет с 19 центов примерно до 5, чтение из кэша стоит 10% цены, запись 125%.

Тот же чат я прогнал через свою подгонку, так что эти числа модельные. Если каждый раз пересчитывать историю, чтение промпта займёт 822 с, если кэш держать, 54 с. Это в 15 раз меньше, а скидки выше дают от 1,7 до 4 раз. При этом провайдеру между моими сообщениями надо где-то держать 12 КБ или 128 КБ на токен. OpenAI обычно чистит кэш после тишины от 5 до 10 минут, DeepSeek держит такой кэш на диске с августа.

Прайсы, которые я читал, до какого-то места плоские. Gemini 1.5 Pro стоит 1,25 доллара за миллион до 128K токенов и 2,50 доллара выше, это единственная ступенька, которую я увидел на 3 страницах.

## Что я не проверял

Я мерил только модель на 0.5B в q8_0 на процессоре. На GPU скорости другие, точка пересечения сдвинется, куда, сказать не могу. Выше 8192 я не ходил. По прикидке у Llama 3.1 8B поровну выходит на 26 624 токенах, после этого прогона я ей не верю. Для чата я предположил, что в кэше лежит весь предыдущий запрос целиком, а что у провайдеров внутри, я знаю только с их страниц. Отдельный кусок между 2 прогонами на общем сервере сдвинулся на 46%, так что 1538 из первого прогона я бы без диапазона рядом не цитировал.
