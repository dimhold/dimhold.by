---
title: "Шаснаццаты кавалак майго промпта лічыўся ў 4 разы даўжэй за першы"
description: "Я скарміў Qwen2.5-0.5B 8192 токены кавалкамі па 512. Апошні кавалак лічыўся ў 4,15 раза даўжэй за першы, а мая прыкідка, дзе ўвага абгоніць усё астатняе, у 2 прагонах памылілася мінімум у 2,6 раза. Потым я паклаў гэтыя лікі побач з памерам кэша і цэнамі кастрычніка 2024 года."
date: 2024-10-05
lang: be
translationKey: long-context-cost
tags: ["llm", "performance", "numbers"]
---

Я скарміў маленькай мадэлі 8192 токены кавалкамі па 512 і запісаў час кожнага выкліку `llama_decode`. Першы кавалак заняў 3,80 с, апошні 15,78 с. Памер той самы, а часу ў 4,15 раза больш.

Чаму доўгі кантэкст дарагі, я заўсёды тлумачыў адным словам "квадратычна" і ніколі не вымяраў, з якога месца гэты квадрат увогуле відаць. Правайдары бяруць за кожны ўваходны токен адну і тую самую цану, значыць квадрат кудысьці падзяваецца, а куды, я не ведаў.

Сама арыфметыка вядомая. Carol Chen у 2022 годзе напісала "Transformer Inference Arithmetic", Pope з калегамі ў той самы год палічылі гэта для сапраўдных TPU. Мне хацелася лікаў з аднаго працэсу, які можна запусціць яшчэ раз.

## Умовы

Мадэль Qwen2.5-0.5B-Instruct, афіцыйны вераснёўскі файл gguf `q8_0`. Запускаў праз пітонаўскую абгортку llama.cpp версіі 0.3.1, яна выйшла ў мінулую нядзелю. Гатовы пакет wheel у мяне не загрузіўся, таму llama.cpp я сабраў з зыходнікаў, што ляжаць у тым самым пакеце. Лічылася ўсё ў 2 патоках на агульнай віртуальнай машыне з 4 ядрамі, без GPU. Промпт гэта 8192 выпадковыя нумары токенаў з фіксаваным зернем, бо ад сэнсу тэксту час не залежыць. Адзін праход складаецца з 16 кавалкаў. Потым 7 з іх я паўтарыў у перамяшаным парадку, пачынаючы з захаванага кэша.

Да запуску я зрабіў прыкідку па `config.json`. Усё, акрамя падліку ацэнак увагі, патрабуе 716 мільёнаў аперацый на токен. Увага дадае 86 016 аперацый за кожны токен, які ўжо ляжыць у кэшы. Пароўну выходзіць пры 8320 токенах у кэшы, адразу за канцом майго прагону. Значыць, я чакаў, што ўвага ўвесь час будзе адставаць ад астатняга.

## Чытанне промпта

<figure class="fig">
<svg viewBox="0 0 680 302" role="img" aria-label="Секунды на кавалак у 512 токенаў, 16 кавалкаў да 8192 токенаў. Слупкі растуць з 3,80 да 15,78 секунды. 7 кропак гэта паўторы асобных кавалкаў. Прыкідка па аперацыях, тонкая лінія, канчаецца каля 7,1 секунды.">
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
  <text x="10.0" y="14.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">секунд на 512 токенаў</text>
  <text x="665.0" y="266.0" text-anchor="end" class="f-label f-muted" style="font-size:10px">прачытана токенаў</text>
  <rect x="50.0" y="278.0" width="12.0" height="12.0" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="68.0" y="288.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">замер</text>
  <circle cx="196" cy="284" r="4" style="fill:var(--ink);stroke:none"/>
  <text x="206.0" y="288.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">паўтор</text>
  <line x1="320" y1="284" x2="344" y2="284" style="stroke:var(--ink);stroke-width:1.5"/>
  <text x="352.0" y="288.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">прыкідка па аперацыях</text>
</svg>
<figcaption>Час кожнага кавалка ў 512 токенаў за адзін праход. Прыкідка пачынаецца з вымеранага першага кавалка і расце па колькасці аперацый.</figcaption>
</figure>

Прыкідка гэта тонкая лінія, слупкі адыходзяць ад яе на трэцім кавалку. Калі правесці прамую праз усе 16 кавалкаў, увага зраўноўваецца з астатнім на 1538 токенах. Калі ўзяць толькі першыя 8, на 3151. Прыкідка абяцала 8320. Загадзя я запісаў, што разыходжанне больш чым у 1,5 раза значыць дрэнную прыкідку. Яна памылілася мінімум у 2,6 раза.

Другі крытэрый таксама не спраўдзіўся. Для прамой я хацеў R² вышэй за 0,98, а атрымаў 0,956. Паўтор 7 кавалкаў кажа, што частка гэтага проста шум. Крайнія кавалкі супалі ў межах 3%. Але кавалак, які заканчваецца на 4096, у першым праходзе заняў 7,65 с, а ў паўторы 9,35 с, пры гэтым load average на 4 ядрах трымаўся каля 6.

Потым я прагнаў усё цалкам другі раз на той самай машыне і вынікі па кавалках не сышліся. Асобныя кавалкі зрушыліся ад мінус 27% да плюс 46%, R² упаў да 0,86. Перасячэнне выйшла на 3078 токенах па ўсіх кавалках і на 2605 па першых 8. Паміж прагонамі я нічога не мяняў. Хутчэй за ўсё, справа ў суседзях: віртуальная машына ў гэтым прагоне губляла ад 6 да 15% часу на steal. Па двух прагонах перасячэнне ляжыць недзе паміж 1500 і 3200 токенамі. Прыкідка ў 8320 няправільная ў абодвух.

Памылка, думаю, у тым, што я лічыў усе аперацыі аднолькава дарагімі. Паводле першай падгонкі ўсё, што ад глыбіні не залежыць, ідзе з хуткасцю ад 105 да 150 мільярдаў аперацый у секунду. Увага па кэшы ў f16 ідзе з хуткасцю ад 28 да 40. Туды ж трапіў softmax, яго я не лічыў зусім.

Усе 8192 токены ў першым прагоне чыталіся 149,9 с. Пры пераходзе ад 512 да 1024 час расце ў 2,15 раза, ад 4096 да 8192 у 3,11 раза. Чысты квадрат даў бы 4. Так што на гэтай машыне каля 1000 токенаў рост яшчэ выглядае амаль лінейным і падыходзіць да квадрата толькі пад 8000.

Паспрабаваў я і flash attention, які нібыта павінен дапамагчы. У гэтай зборцы з ім выйшла павольней, 66,2 с супраць 48,2 с на першых 4096 токенах. Другі прагон даў 74,0 с супраць 57,3 с. У зыходніках версія для CPU бярэ па адным радку запыту і праходзіць для яго ўвесь кэш. На кожны токен у кэшы яна робіць адзін скалярны здабытак 64 лікаў і адну экспаненту. Яна нават прапускае замаскаваную палову, якую звычайны шлях лічыць і выкідвае. Звычайны шлях робіць тую самую працу множаннем матрыц блокамі. Чаму радковы цыкл тут прайграе, я не вымяраў.

## Кожны выхадны токен таксама плаціць

Я чакаў, што генерацыя глыбіню амаль не заўважыць. Разлічваў максімум на 20% больш пры 8192, бо кэш там займае 100 МБ супраць 676 МБ вагаў, гэта 15%.

| токенаў у кэшы | мс на выхадны токен |
|---|---|
| 512 | 23,4 |
| 1024 | 24,7 |
| 2048 | 29,9 |
| 4096 | 34,4 |
| 8192 | 49,2 |

Выйшла ў 2,1 раза больш, паўтор на 8192 даў 51,6 мс. У другім прагоне малыя глыбіні шумелі, на 512 было 36,2 мс. Там рост быў у 1,5 раза, усё роўна значна вышэй за мае 20%. Мая прыкідка, відаць, памылілася таму, што ўлічыла толькі прачытаныя байты і забыла пра множанне. Калі ўсе лішнія 26 мс на 8192 ідуць на ўвагу, гэта прыкладна 26 мільярдаў аперацый у секунду. Гэта крыху менш, чым атрымалася пры чытанні промпта.

<figure class="fig">
<svg viewBox="0 0 680 266" role="img" aria-label="Медыянны час аднаго выхаднога токена пры 512, 1024, 2048, 4096 і 8192 токенах у кэшы: 23,4, 24,7, 29,9, 34,4 і 49,2 мс. Пункцір на 28,1 мс паказвае прыкідку плюс 20 працэнтаў для 8192.">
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
  <text x="576.0" y="136.9" text-anchor="start" class="f-label f-ink" style="font-size:10px">мая прыкідка</text>
  <text x="10.0" y="14.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">мс на выхадны токен</text>
  <text x="560.0" y="256.0" text-anchor="end" class="f-label f-muted" style="font-size:10px">токенаў у кэшы</text>
</svg>
<figcaption>Выхадны токен, медыяна з 9. Пункцір гэта мая прыкідка для 8192, зробленая да запуску.</figcaption>
</figure>

## 12 КБ на токен

Токен тэксту гэта прыкладна 4 байты. У гэтым кэшы ён займае 12 288 байтаў, llama.cpp у логу піша 96,75 МіБ на 8256 ячэек і формула дае роўна столькі ж. У мадэлі 2 галавы ключоў і значэнняў замест 14, гэта ў 7 разоў менш. Для Llama 3.1 8B тая самая формула дае 131 072 байты на токен, а на 128K токенаў гэта 16 ГіБ.

Захоўваць кэш танна. Стан на 8192 токенах я запісаў у файл і загрузіў назад. Чытанне і загрузка занялі 0,158 с супраць 149,9 с чытання промпта, у 949 разоў хутчэй. Файл я толькі што запісаў, таму, хутчэй за ўсё, ён прыйшоў са старонкавага кэша. З халоднага дыска выйдзе даўжэй. Логіты наступнага токена пасля загрузкі адрозніваюцца ад зыходных на 0,0, гэта я праверыў на 512 токенах з загрузкай з памяці.

## Пры чым тут рахунак

Чат кожны раз адпраўляе ўсю гісторыю. Я ўзяў 16 абменаў, у кожным 200 токенаў пытання і 300 адказу, у канцы гэта 8000 токенаў тэксту. Запыты разам адправілі 63 200 уваходных токенаў, з іх 60 000 гэта паўторна адпраўленая гісторыя. На 8 абменах выходзіць 15 600. Значыць, удвая больш абменаў даюць у 4,05 раза больш уваходу з любой мадэллю, нават з такой, дзе ўвага нічога не каштуе. Гэтая частка квадрата бярэцца з паўторнай адпраўкі гісторыі. За яе правайдары ўжо бяруць плату за кожны токен.

<figure class="fig">
<svg viewBox="0 0 680 270" role="img" aria-label="Уваходныя токены 16 запытаў аднаго чата. У кожным 200 новых токенаў акцэнтным колерам і гісторыя да яго, ад 0 да 7500 токенаў. Разам 63 200 токенаў, з іх 60 000 гісторыя.">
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
  <text x="10.0" y="14.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">уваходных токенаў у запыце</text>
  <text x="665.0" y="256.0" text-anchor="end" class="f-label f-muted" style="font-size:10px">рэпліка</text>
  <rect x="60.0" y="246.0" width="12.0" height="12.0" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <text x="78.0" y="256.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">гісторыя яшчэ раз</text>
  <rect x="300.0" y="246.0" width="12.0" height="12.0" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="318.0" y="256.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">новыя токены</text>
</svg>
<figcaption>Уваход кожнага запыту ў чаце на 16 рэплік. Шэрым паўторна адпраўленая гісторыя, акцэнтная палоска гэта 200 новых токенаў.</figcaption>
</figure>

Па цэнах гэтага тыдня gpt-4o бярэ за такі ўваход 0,158 долара, а за адказы 0,048. З 1 кастрычніка ў OpenAI ёсць аўтаматычнае кэшаванне, за паўторны прэфікс ад 1024 токенаў бяруць палову цаны. З ім уваход каштуе 0,091. У Claude 3.5 Sonnet з яго кэшаваннем уваход таннее з 19 цэнтаў прыкладна да 5, чытанне з кэша каштуе 10% цаны, запіс 125%.

Той самы чат я прагнаў праз сваю падгонку, так што гэтыя лікі разліковыя, а не вымераныя. Калі кожны раз пералічваць гісторыю, чытанне промпта зойме 822 с, калі кэш трымаць, 54 с. Гэта ў 15 разоў менш, а зніжкі вышэй даюць ад 1,7 да 4 разоў. Пры гэтым правайдару паміж маімі паведамленнямі трэба недзе трымаць 12 КБ або 128 КБ на токен. OpenAI звычайна чысціць кэш пасля цішыні ад 5 да 10 хвілін, DeepSeek трымае такі кэш на дыску са жніўня.

Цэны, якія я праглядаў, да пэўнай мяжы аднолькавыя. Gemini 1.5 Pro каштуе 1,25 долара за мільён да 128K токенаў і 2,50 вышэй, гэта адзіная прыступка, якую я ўбачыў на 3 старонках.

## Чаго я не правяраў

Я вымяраў толькі мадэль на 0.5B у q8_0 на працэсары. На GPU хуткасці іншыя, пункт перасячэння зрушыцца, куды, сказаць не магу. Вышэй за 8192 я не хадзіў. Паводле той самай прыкідкі для Llama 3.1 8B пароўну выходзіць на 26 624 токенах, пасля гэтага прагону я ёй не веру. Для чата я дапусціў, што ў кэшы ляжыць увесь папярэдні запыт, а што ў правайдараў унутры, я ведаю толькі з іх старонак. Асобны кавалак паміж 2 прагонамі на агульным серверы зрушыўся на 46%, так што 1538 з першага прагону я б без дыяпазону побач не цытаваў.
