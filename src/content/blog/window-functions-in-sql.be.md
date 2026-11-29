---
title: "Я павялічыў work_mem і 21 538 нарастальных вынікаў змяніліся"
description: "Нарастальны вынік па 33 286 камітах PostgreSQL на версіі 9.1.3. Рамка акна па змаўчанні дае іншы вынік у 64% радкоў, а са звыклым выпраўленнем праз ROWS мяняюцца 21 538 радкоў, калі падняць work_mem з 1MB да 8MB. Потым буферы і байты супраць падзапыту і цыкла ў праграме."
date: 2012-03-10
lang: be
translationKey: window-functions-in-sql
tags: ["databases", "performance"]
---

13 лютага 2007 года Магнус Хагандэр зрабіў у PostgreSQL 4 каміты. Яны закранулі 1, 1, 2 і 1 файл, а да таго дня ў яго ўжо было 4 файлы. Я папрасіў у базы нарастальны вынік праз `sum(files) over (partition by author order by day)` і ва ўсіх 4 радках атрымаў той самы лік 9. Мне былі патрэбныя 5, 6, 8 і 9.

Звычайна я наогул не лічу нарастальныя вынікі ў SQL. Выбіраю радкі, сартую, заводжу ў праграме зменную і дадаю да яе. Калі ўжо пісаў акно, дык ставіў `order by` і пра рамку не думаў. Параўнаць абодва спосабы на адной табліцы мне ні разу не прыйшло ў галаву. На гэтым тыдні выйшаў SQL Server 2012 з рамкамі ROWS і RANGE. Мне захацелася паглядзець на сапраўднай табліцы, што насамрэч робіць рамка па змаўчанні.

Сама пастка апісаная ў дакументацыі. У навучальным раздзеле кіраўніцтва 9.1 сказана, што пры ORDER BY рамка па змаўчанні даходзіць да бягучага радка і захоплівае наступныя радкі, роўныя яму. Серыі ніжэй таксама не новыя: у кнізе SQL Server MVP Deep Dives 2009 года ёсць цэлы раздзел пра прапускі і астравы. У SQL Server 2012 рамка па змаўчанні такая ж, таму на яе натрапіць больш людзей. Але я ні разу не бачыў, колькі радкоў яна мяняе на сапраўдных даных.

## Табліца

Я ўзяў гісторыю рэпазіторыя самога PostgreSQL, усе каміты галіны master па 9 сакавіка 2012 года. Гэта 33 286 радкоў і 34 каміттары, першы каміт ад 9 ліпеня 1996 года. Для кожнага каміта ёсць каміттар, час, дзень па UTC і колькасць закранутых файлаў. Слупок `n` гэта месца ў гісторыі, у `author` ляжыць каміттар. Сервер PostgreSQL 9.1.3 сабраны з зыходнікаў на віртуальнай машыне, `work_mem` 1MB, `shared_buffers` 32MB, аўтавакуум выключаны, каб нічога не мянялася само па сабе. Табліца займае 434 старонкі.

Потым я палічыў радкі, у якіх рамка па змаўчанні дае не той вынік, што `rows unbounded preceding` з парадкам сярод роўных па `n`.

| order by | розных ключоў | радкоў з іншым вынікам | найбольшая група |
|---|---|---|---|
| секунда | 33 259 | 27 | 4 |
| хвіліна | 32 927 | 359 | 8 |
| гадзіна | 23 876 | 9 409 | 20 |
| дзень | 11 974 | 21 312 | 40 |
| месяц | 1 549 | 31 737 | 217 |

Па днях гэта 64% табліцы. Я чакаў, што выйдзе колькасць радкоў мінус колькасць розных ключоў. Так і ёсць усюды, апроч гадзіны, дзе аднаго радка не хапае. У Тома Лэйна ў 2007 годзе за адну гадзіну ёсць 2 каміты, якія закранулі 0 файлаў, таму абедзве рамкі даюць там аднолькавы вынік.

## Выпраўленне, якое я б выкаціў

Звычайна раяць напісаць ROWS. Я дадаў `rows unbounded preceding` пасля `order by day`, у кожнага радка з'явіўся свой вынік і гэта падобна да адказу. Потым я запусціў той жа запыт на той жа табліцы з `work_mem` 8MB замест 1MB. Вынік змяніўся ў 21 538 радках з 33 286. Гэта больш, чым 21 312 у табліцы вышэй, бо цяпер нават апошнім камітам дня можа аказацца іншы. Даныя не мяняліся, тэкст запыту таксама.

<figure class="fig">
<svg viewBox="0 0 680 216" role="img" aria-label="Нарастальны вынік 4 камітаў аднаго дня ў 4 варыянтах. Каміт 24276, файлаў 1: у парадку гісторыі 5, рамка па змаўчанні 9, ROWS пры work_mem 1MB 8, ROWS пры work_mem 8MB 9. Каміт 24277, файлаў 1: у парадку гісторыі 6, рамка па змаўчанні 9, ROWS пры work_mem 1MB 9, ROWS пры work_mem 8MB 6. Каміт 24278, файлаў 2: у парадку гісторыі 8, рамка па змаўчанні 9, ROWS пры work_mem 1MB 7, ROWS пры work_mem 8MB 8. Каміт 24279, файлаў 1: у парадку гісторыі 9, рамка па змаўчанні 9, ROWS пры work_mem 1MB 5, ROWS пры work_mem 8MB 5.">
  <text x="275.0" y="24.0" text-anchor="middle" class="f-label f-muted">гісторыя</text>
  <text x="495.0" y="24.0" text-anchor="middle" class="f-label f-muted">order by day</text>
  <line x1="337" y1="32" x2="653" y2="32" class="f-plain"/>
  <text x="70.0" y="54.0" text-anchor="middle" class="f-label f-ink">каміт n</text>
  <text x="165.0" y="54.0" text-anchor="middle" class="f-label f-ink">файлаў</text>
  <text x="275.0" y="54.0" text-anchor="middle" class="f-label f-ink">day, n</text>
  <text x="385.0" y="54.0" text-anchor="middle" class="f-label f-ink">па змаўчанні</text>
  <text x="495.0" y="54.0" text-anchor="middle" class="f-label f-ink">ROWS 1MB</text>
  <text x="605.0" y="54.0" text-anchor="middle" class="f-label f-ink">ROWS 8MB</text>
  <text x="70.0" y="92.0" text-anchor="middle" class="f-mono f-muted">24276</text>
  <text x="165.0" y="92.0" text-anchor="middle" class="f-mono f-ink">1</text>
  <rect x="227" y="70" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="275.0" y="91.0" text-anchor="middle" class="f-mono f-ink">5</text>
  <rect x="337" y="70" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="385.0" y="91.0" text-anchor="middle" class="f-mono f-accent">9</text>
  <rect x="447" y="70" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="495.0" y="91.0" text-anchor="middle" class="f-mono f-accent">8</text>
  <rect x="557" y="70" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="605.0" y="91.0" text-anchor="middle" class="f-mono f-accent">9</text>
  <text x="70.0" y="126.0" text-anchor="middle" class="f-mono f-muted">24277</text>
  <text x="165.0" y="126.0" text-anchor="middle" class="f-mono f-ink">1</text>
  <rect x="227" y="104" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="275.0" y="125.0" text-anchor="middle" class="f-mono f-ink">6</text>
  <rect x="337" y="104" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="385.0" y="125.0" text-anchor="middle" class="f-mono f-accent">9</text>
  <rect x="447" y="104" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="495.0" y="125.0" text-anchor="middle" class="f-mono f-accent">9</text>
  <rect x="557" y="104" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="605.0" y="125.0" text-anchor="middle" class="f-mono f-ink">6</text>
  <text x="70.0" y="160.0" text-anchor="middle" class="f-mono f-muted">24278</text>
  <text x="165.0" y="160.0" text-anchor="middle" class="f-mono f-ink">2</text>
  <rect x="227" y="138" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="275.0" y="159.0" text-anchor="middle" class="f-mono f-ink">8</text>
  <rect x="337" y="138" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="385.0" y="159.0" text-anchor="middle" class="f-mono f-accent">9</text>
  <rect x="447" y="138" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="495.0" y="159.0" text-anchor="middle" class="f-mono f-accent">7</text>
  <rect x="557" y="138" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="605.0" y="159.0" text-anchor="middle" class="f-mono f-ink">8</text>
  <text x="70.0" y="194.0" text-anchor="middle" class="f-mono f-muted">24279</text>
  <text x="165.0" y="194.0" text-anchor="middle" class="f-mono f-ink">1</text>
  <rect x="227" y="172" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="275.0" y="193.0" text-anchor="middle" class="f-mono f-ink">9</text>
  <rect x="337" y="172" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="385.0" y="193.0" text-anchor="middle" class="f-mono f-ink">9</text>
  <rect x="447" y="172" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="495.0" y="193.0" text-anchor="middle" class="f-mono f-accent">5</text>
  <rect x="557" y="172" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="605.0" y="193.0" text-anchor="middle" class="f-mono f-accent">5</text>
</svg>
<figcaption>Магнус Хагандэр, 13 лютага 2007 года. Вынікі, якія разыходзяцца з парадкам гісторыі, вылучаныя колерам.</figcaption>
</figure>

Каміты аднаго дня для `order by day` роўныя, база можа паставіць іх у любым парадку і гэты парадак залежыць ад таго, як прайшло сартаванне. Пры 1MB EXPLAIN піша external merge на дыску, пры 8MB і 64MB quicksort у памяці. Ні той, ні другі не захоўвае парадак роўных радкоў. Пакідаюць яны іх у розным парадку. Калі параўноўваць з парадкам гісторыі, пры 1MB памылковыя 15 342 радкі, а пры 8MB і 64MB аднолькава 19 895. Копія табліцы, загружаная ў парадку sha, дае 22 261 пры 1MB.

<figure class="fig">
<svg viewBox="0 0 680 220" role="img" aria-label="Радкі з 33 286, дзе нарастальны вынік па днях разыходзіцца з парадкам гісторыі. рамка па змаўчанні: 21 312; ROWS, сартаванне, 1MB: 15 342; ROWS, сартаванне, 8MB: 19 895; ROWS, копія па sha: 22 261; ROWS, індэкс: 0; ROWS, day і n: 0.">
  <text x="188.0" y="32.0" text-anchor="end" class="f-mono f-ink">рамка па змаўчанні</text>
  <rect x="200" y="16" width="256.1" height="22" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="464.1" y="32.0" text-anchor="start" class="f-mono f-muted">21 312</text>
  <text x="188.0" y="64.0" text-anchor="end" class="f-mono f-ink">ROWS, сартаванне, 1MB</text>
  <rect x="200" y="48" width="184.4" height="22" style="fill:var(--accent);opacity:0.8;stroke:none"/>
  <text x="392.4" y="64.0" text-anchor="start" class="f-mono f-accent">15 342</text>
  <text x="188.0" y="96.0" text-anchor="end" class="f-mono f-ink">ROWS, сартаванне, 8MB</text>
  <rect x="200" y="80" width="239.1" height="22" style="fill:var(--accent);opacity:0.8;stroke:none"/>
  <text x="447.1" y="96.0" text-anchor="start" class="f-mono f-accent">19 895</text>
  <text x="188.0" y="128.0" text-anchor="end" class="f-mono f-ink">ROWS, копія па sha</text>
  <rect x="200" y="112" width="267.5" height="22" style="fill:var(--accent);opacity:0.8;stroke:none"/>
  <text x="475.5" y="128.0" text-anchor="start" class="f-mono f-accent">22 261</text>
  <text x="188.0" y="160.0" text-anchor="end" class="f-mono f-ink">ROWS, індэкс</text>
  <text x="208.0" y="160.0" text-anchor="start" class="f-mono f-muted">0</text>
  <text x="188.0" y="192.0" text-anchor="end" class="f-mono f-ink">ROWS, day і n</text>
  <text x="208.0" y="192.0" text-anchor="start" class="f-mono f-muted">0</text>
  <line x1="200" y1="10" x2="200" y2="208" class="f-line"/>
</svg>
<figcaption>Колькі радкоў з 33 286 маюць вынік па днях, які разыходзіцца з парадкам гісторыі. Сервер і даныя ва ўсіх 6 радках тыя самыя.</figcaption>
</figure>

З індэксам па (author, day) выходзіць 0. Пры пабудове індэкса роўныя ключы сартуюцца па месцы ў табліцы, а загружаў я яе ў парадку гісторыі. Спадзявацца на гэта я не стаў бы. Два запускі з аднолькавымі наладамі таксама не разышліся ні ў адным радку, таму тэст на адной машыне гэта прапусціць.

Якраз на індэксе я і памыліўся. Першая версія скрыпта перадавала psql некалькі ключоў `-c`, а psql 9.1 выконвае толькі апошні. Індэксы не стварыліся і радок "з індэксам" паказаў 15 342, столькі ж, колькі сартаванне без яго. Выглядала так, быццам індэкс ні на што не ўплывае, пакуль я не паглядзеў у суседні слупок таго ж файла. Там стаяў Seq Scan.

Рамка па змаўчанні, на якую я наракаў у пачатку, на абедзвюх копіях табліцы дае аднолькавыя вынікі, разыходжанняў 0. Яна адказвае на іншае пытанне, пра вынік на канец дня, але хаця б аднолькава пры кожным запуску. Дапамагло `order by day, n`. З унікальным ключом абедзве рамкі далі правільныя вынікі, 0 памылак, так што слова ROWS на лікі больш не ўплывае. Часу каміта для гэтага мала. Пры сартаванні па секундах ROWS на копіі і на зыходнай табліцы разыходзіцца ў 35 радках.

## Колькі гэта каштуе

Усе лікі з EXPLAIN (ANALYZE, BUFFERS) на прагрэтым кэшы пры `work_mem` 1MB. Падзапыт гэта стары спосаб лічыць нарастальны вынік: `select sum(files)` па ўсіх ранейшых камітах таго ж каміттара для кожнага радка. Топ-3 гэта 3 найбольшыя каміты кожнага каміттара.

| запыт | буфераў shared | прачытана блокаў temp | час |
|---|---|---|---|
| нарастальны вынік, акно | 440 | 153 | 67 мс |
| нарастальны вынік, падзапыт | 5 782 910 | 0 | 37,3 с |
| топ-3, row_number, індэкс | 11 052 | 0 | 21 мс |
| топ-3, row_number, поўны прагляд | 438 | 137 | 78 мс |
| топ-3, LIMIT 3 на каміттара | 497 | 0 | 1,3 мс |

Падзапыт сумуе 131 314 239 радкоў. З іх 125 394 136 прыпадае на Бруса Момджана і Тома Лэйна: яны зрабілі 67% камітаў і забіраюць 95% працы. Акно чытае табліцу адзін раз. Яго вынікі я зверыў са звычайным цыклам на Python, разыходжанняў няма.

У задачы пра топ-3 я чакаў, што акно прайграе. Так і выйшла. `row_number` праходзіць усе 33 286 радкоў дзеля 99. Падзапыт з LIMIT 3 бярэ з індэкса не больш за 3 радкі на каміттара і спыняецца. Але ён крануў 497 буфераў супраць 438 у поўнага прагляду, так што відаць гэта толькі па часе, 1,3 мс супраць 78. `rank()` замест `row_number` вяртае 118 радкоў, бо па колькасці файлаў ёсць роўныя.

Цяпер пра тое, каб не цягнуць даныя ў праграму. На нарастальным выніку эканоміі няма: psql надрукаваў 1 240 138 байтаў з вынікам і 1 061 511 без яго. Топ-3 займае 2 278 байтаў супраць 695 365 для 3 слупкоў, без якіх яго звонку не палічыць. Для серый, гэта значыць дзён запар хаця б з адным камітам, першая дзясятка гэта 345 байтаў супраць 803 645. Самая доўгая серыя 35 дзён, Том Лэйн з 30 ліпеня па 2 верасня 2004 года. Той жа цыкл на Python знайшоў тыя ж 5 422 серыі і тую ж дзясятку.

## Чаго я не правяраў

Адна табліца, адна версія сервера і ўсё змяшчаецца ў памяць, прынамсі пасля першага чытання. Я не глядзеў, што стане з гэтымі парадкамі пасля UPDATE і VACUUM. Час у табліцы зняты за адзін прагон. Каміттар у git не абавязкова аўтар, а час каміта такі, які паказаў гадзіннік каміттара. Іншых СКБД я таксама не правяраў. Думаю, з роўнымі ключамі там тое самае, але спачатку я палічыў бы.
