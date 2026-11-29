---
title: "У Java 8 ConcurrentHashMap замыкае адзін кошык, пакуль табліцы не трэба расці"
description: "Памераў ConcurrentHashMap з Java 7u65 супраць перапісанай у Java 8u11. Java 8 хутчэйшая ва ўсіх клетках, ужо на адным патоку. Адзін put, які засеў, трымае 1 паток замест 128, пакуль карце не трэба расці: тады пашырэнне спыняецца на замкнёным кошыку. І computeIfAbsent, які моўчкі згубіў ключ."
date: 2014-08-10
lang: be
translationKey: chm-java8
tags: ["performance", "reliability"]
---

Шмат гадоў я браў `ConcurrentHashMap` як карту, якую бяруць, калі ёсць патокі. Калі канструктар прасіў `concurrencyLevel`, я даваў яму 16 і не ведаў, што гэты лік мяняе. У Java 8 клас перапісалі, сегментаў больш няма. Запіс у заняты кошык замыкае толькі гэты кошык. Javadoc цяпер называе `concurrencyLevel` падказкай для памеру. Я чакаў простага выніку: новая карта хутчэйшая пры канкурэнцыі, а для майго кода больш нічога не мяняецца. Таму я памераў яе супраць Java 7. Першая палова пацвердзілася, а другая не.

## Абстаноўка

OpenJDK 1.7.0_65 з пакета Debian за ліпень 2014 года і Zulu 1.8.0_11, абнаўленне Java 8 ад 15 ліпеня. Абедзве запускаюць адны і тыя ж файлы класаў, скампіляваныя `javac` 8u11 з `-source 1.7 -target 1.7`. Машына віртуальная на 4 ядры, на ёй працуюць і іншыя працэсы.

## Прапускная здольнасць

У карце 100 000 ключоў `Integer` і я ганяў 3 нагрузкі на 1, 2, 4 і 8 патоках. У першай з 8 аперацый 7 гэта `get` і 1 гэта `put`. Другая робіць толькі `put` па існых ключах, трэцяя дадае `size()` на 1 з 1024 аперацый, выбранай выпадкова. Кожны лік гэта медыяна па 5 свежых JVM. Унутры кожнай JVM гэта медыяна 5 раундаў па 1 секундзе пасля 3 раундаў прагрэву.

<figure class="fig">
<svg viewBox="0 0 680 290" role="img" aria-label="Слупкі, мільёны аперацый у секунду, медыяна па 5 JVM, Java 7 супраць Java 8. 7 get : 1 put, патокаў 1: 9,2 і 14,8; 7 get : 1 put, патокаў 2: 15,2 і 38,0; 7 get : 1 put, патокаў 4: 30,7 і 67,0; 7 get : 1 put, патокаў 8: 45,6 і 91,6; толькі put, патокаў 1: 5,9 і 11,1; толькі put, патокаў 2: 12,5 і 15,2; толькі put, патокаў 4: 16,6 і 30,0; толькі put, патокаў 8: 23,2 і 41,5; put, size() 1 з 1024, патокаў 1: 6,2 і 11,3; put, size() 1 з 1024, патокаў 2: 12,0 і 13,2; put, size() 1 з 1024, патокаў 4: 22,8 і 41,4; put, size() 1 з 1024, патокаў 8: 18,7 і 40,8.">
  <text x="10.0" y="14.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">млн аперацый у секунду</text>
  <line x1="34.0" y1="230.0" x2="674.0" y2="230.0" style="stroke:var(--muted);stroke-width:0.3"/>
  <text x="30.0" y="234.0" text-anchor="end" class="f-mono f-muted" style="font-size:9px">0</text>
  <line x1="34.0" y1="182.5" x2="674.0" y2="182.5" style="stroke:var(--muted);stroke-width:0.3"/>
  <text x="30.0" y="186.5" text-anchor="end" class="f-mono f-muted" style="font-size:9px">25</text>
  <line x1="34.0" y1="135.0" x2="674.0" y2="135.0" style="stroke:var(--muted);stroke-width:0.3"/>
  <text x="30.0" y="139.0" text-anchor="end" class="f-mono f-muted" style="font-size:9px">50</text>
  <line x1="34.0" y1="87.5" x2="674.0" y2="87.5" style="stroke:var(--muted);stroke-width:0.3"/>
  <text x="30.0" y="91.5" text-anchor="end" class="f-mono f-muted" style="font-size:9px">75</text>
  <line x1="34.0" y1="40.0" x2="674.0" y2="40.0" style="stroke:var(--muted);stroke-width:0.3"/>
  <text x="30.0" y="44.0" text-anchor="end" class="f-mono f-muted" style="font-size:9px">100</text>
  <text x="147.0" y="32.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">7 get : 1 put</text>
  <rect x="52.0" y="212.4" width="17.0" height="17.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <line x1="60.5" y1="209.7" x2="60.5" y2="218.4" style="stroke:var(--ink);stroke-width:1"/>
  <rect x="71.0" y="202.0" width="17.0" height="28.0" style="fill:var(--accent);opacity:1;stroke:none"/>
  <line x1="79.5" y1="193.3" x2="79.5" y2="213.6" style="stroke:var(--ink);stroke-width:1"/>
  <text x="70.0" y="244.0" text-anchor="middle" class="f-mono f-muted" style="font-size:10px">1</text>
  <rect x="102.0" y="201.1" width="17.0" height="28.9" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <line x1="110.5" y1="178.6" x2="110.5" y2="203.6" style="stroke:var(--ink);stroke-width:1"/>
  <rect x="121.0" y="157.7" width="17.0" height="72.3" style="fill:var(--accent);opacity:1;stroke:none"/>
  <line x1="129.5" y1="154.7" x2="129.5" y2="183.0" style="stroke:var(--ink);stroke-width:1"/>
  <text x="120.0" y="244.0" text-anchor="middle" class="f-mono f-muted" style="font-size:10px">2</text>
  <rect x="152.0" y="171.7" width="17.0" height="58.3" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <line x1="160.5" y1="142.2" x2="160.5" y2="187.5" style="stroke:var(--ink);stroke-width:1"/>
  <rect x="171.0" y="102.7" width="17.0" height="127.3" style="fill:var(--accent);opacity:1;stroke:none"/>
  <line x1="179.5" y1="77.8" x2="179.5" y2="114.8" style="stroke:var(--ink);stroke-width:1"/>
  <text x="170.0" y="244.0" text-anchor="middle" class="f-mono f-muted" style="font-size:10px">4</text>
  <rect x="202.0" y="143.4" width="17.0" height="86.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <line x1="210.5" y1="137.5" x2="210.5" y2="187.2" style="stroke:var(--ink);stroke-width:1"/>
  <rect x="221.0" y="56.0" width="17.0" height="174.0" style="fill:var(--accent);opacity:1;stroke:none"/>
  <line x1="229.5" y1="45.7" x2="229.5" y2="135.7" style="stroke:var(--ink);stroke-width:1"/>
  <text x="220.0" y="244.0" text-anchor="middle" class="f-mono f-muted" style="font-size:10px">8</text>
  <text x="363.0" y="32.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">толькі put</text>
  <rect x="268.0" y="218.7" width="17.0" height="11.3" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <line x1="276.5" y1="215.0" x2="276.5" y2="222.5" style="stroke:var(--ink);stroke-width:1"/>
  <rect x="287.0" y="208.9" width="17.0" height="21.1" style="fill:var(--accent);opacity:1;stroke:none"/>
  <line x1="295.5" y1="202.6" x2="295.5" y2="212.1" style="stroke:var(--ink);stroke-width:1"/>
  <text x="286.0" y="244.0" text-anchor="middle" class="f-mono f-muted" style="font-size:10px">1</text>
  <rect x="318.0" y="206.3" width="17.0" height="23.7" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <line x1="326.5" y1="204.1" x2="326.5" y2="218.8" style="stroke:var(--ink);stroke-width:1"/>
  <rect x="337.0" y="201.1" width="17.0" height="28.9" style="fill:var(--accent);opacity:1;stroke:none"/>
  <line x1="345.5" y1="181.8" x2="345.5" y2="207.3" style="stroke:var(--ink);stroke-width:1"/>
  <text x="336.0" y="244.0" text-anchor="middle" class="f-mono f-muted" style="font-size:10px">2</text>
  <rect x="368.0" y="198.4" width="17.0" height="31.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <line x1="376.5" y1="181.1" x2="376.5" y2="211.4" style="stroke:var(--ink);stroke-width:1"/>
  <rect x="387.0" y="173.1" width="17.0" height="56.9" style="fill:var(--accent);opacity:1;stroke:none"/>
  <line x1="395.5" y1="123.3" x2="395.5" y2="186.7" style="stroke:var(--ink);stroke-width:1"/>
  <text x="386.0" y="244.0" text-anchor="middle" class="f-mono f-muted" style="font-size:10px">4</text>
  <rect x="418.0" y="185.9" width="17.0" height="44.1" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <line x1="426.5" y1="181.5" x2="426.5" y2="195.7" style="stroke:var(--ink);stroke-width:1"/>
  <rect x="437.0" y="151.2" width="17.0" height="78.8" style="fill:var(--accent);opacity:1;stroke:none"/>
  <line x1="445.5" y1="136.0" x2="445.5" y2="190.1" style="stroke:var(--ink);stroke-width:1"/>
  <text x="436.0" y="244.0" text-anchor="middle" class="f-mono f-muted" style="font-size:10px">8</text>
  <text x="579.0" y="32.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">put, size() 1 з 1024</text>
  <rect x="484.0" y="218.2" width="17.0" height="11.8" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <line x1="492.5" y1="216.4" x2="492.5" y2="224.1" style="stroke:var(--ink);stroke-width:1"/>
  <rect x="503.0" y="208.5" width="17.0" height="21.5" style="fill:var(--accent);opacity:1;stroke:none"/>
  <line x1="511.5" y1="206.7" x2="511.5" y2="214.1" style="stroke:var(--ink);stroke-width:1"/>
  <text x="502.0" y="244.0" text-anchor="middle" class="f-mono f-muted" style="font-size:10px">1</text>
  <rect x="534.0" y="207.2" width="17.0" height="22.8" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <line x1="542.5" y1="193.0" x2="542.5" y2="217.1" style="stroke:var(--ink);stroke-width:1"/>
  <rect x="553.0" y="204.8" width="17.0" height="25.2" style="fill:var(--accent);opacity:1;stroke:none"/>
  <line x1="561.5" y1="174.1" x2="561.5" y2="206.7" style="stroke:var(--ink);stroke-width:1"/>
  <text x="552.0" y="244.0" text-anchor="middle" class="f-mono f-muted" style="font-size:10px">2</text>
  <rect x="584.0" y="186.8" width="17.0" height="43.2" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <line x1="592.5" y1="183.0" x2="592.5" y2="207.0" style="stroke:var(--ink);stroke-width:1"/>
  <rect x="603.0" y="151.4" width="17.0" height="78.6" style="fill:var(--accent);opacity:1;stroke:none"/>
  <line x1="611.5" y1="134.2" x2="611.5" y2="176.8" style="stroke:var(--ink);stroke-width:1"/>
  <text x="602.0" y="244.0" text-anchor="middle" class="f-mono f-muted" style="font-size:10px">4</text>
  <rect x="634.0" y="194.5" width="17.0" height="35.5" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <line x1="642.5" y1="189.1" x2="642.5" y2="210.6" style="stroke:var(--ink);stroke-width:1"/>
  <rect x="653.0" y="152.5" width="17.0" height="77.5" style="fill:var(--accent);opacity:1;stroke:none"/>
  <line x1="661.5" y1="129.2" x2="661.5" y2="181.4" style="stroke:var(--ink);stroke-width:1"/>
  <text x="652.0" y="244.0" text-anchor="middle" class="f-mono f-muted" style="font-size:10px">8</text>
  <text x="354.0" y="260.0" text-anchor="middle" class="f-label f-muted" style="font-size:10px">патокі</text>
  <rect x="200.0" y="268.0" width="12.0" height="12.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="218.0" y="278.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">Java 7u65</text>
  <rect x="360.0" y="268.0" width="12.0" height="12.0" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="378.0" y="278.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">Java 8u11</text>
</svg>
<figcaption>Медыяны па 5 новых JVM, тонкія лініі ад самай павольнай JVM да самай хуткай. 4 агульныя ядры, таму 8 патокаў гэта больш, чым ядраў.</figcaption>
</figure>

Медыяна Java 8 аказалася вышэйшай ва ўсіх 12 клетках, ад 1,1 да 2,5 раза. Але і на адным патоку яна ўжо была вышэйшай, ад 1,6 да 1,9 раза, а аднаму патоку чакаць няма каго. Значыць, большая частка выйгрышу не пра тое, што патокі чакаюць адзін аднаго. Пра што яна, адсюль я сказаць не магу. Роскід паміж JVM шырокі. Дыяпазоны 7 і 8 перасякаюцца ў 6 клетках з 12 і пра маштабаванне я б па іх нічога не казаў.

## Колькі блакуе адзін замок

Хуткасць мала кажа пра выпадак, які для мяне важны: адзін запіс павольны. Таму я зрабіў ключ, у якога `equals` ніколі не вяртаецца. Я паклаў яго ў карту, дзе ўжо было 2000 ключоў і адзін з іх роўны яму. Гэты `put` спыняецца ўнутры карты і трымае тое, што карта замыкае. Потым кожны з 1999 астатніх ключоў атрымлівае свой паток з `put`, які перазапісвае яго старое значэнне. Я лічу патокі, якія ў выніку чакаюць.

Java 7 з наладамі па змаўчанні: чакаюць 128 з 1999, гэта адзін сегмент з 16. З `concurrencyLevel` 1 чакаюць усе 1999, з 1024 толькі 3. Java 8: чакае 1 паток, той, чый ключ трапіў у той жа кошык. І так пры кожным з узроўняў 1, 16 і 1024, гэта значыць, мае 16 у Java 8 ні на што бачнае не ўплывалі. `get` не чакаў ні ў адной версіі. Гэта быў чаканы вынік і тут я ледзь не спыніўся.

## Тое ж на карце, якая расце

Потым я паўтарыў гэта на новай карце, дзе ляжыць адзін ключ, той, якому роўны павольны ключ. Пакуль гэты `put` завіс, 3999 патокаў дадаюць новыя ключы і карта мусіць вырасці да 4000. Java 7: чакаюць 240 з 3999 патокаў, зноў адзін сегмент. Астатнія 15 сегментаў вырасцілі свае табліцы да 512 кожны і нічога не заўважылі. Java 8: чакаюць 252, больш, чым у Java 7.

Спачатку я падумаў, што памыліўся ў падліку, таму надрукаваў стэкі патокаў, якія чакалі. 251 з іх чакалі манітора кошыка ў `putVal`, а адзін быў унутры `transfer`, гэта значыць у пашырэнні табліцы. У Java 8 табліца адна на ўсю карту і пашырэнне ідзе кошык за кошыкам. Яно дайшло да замкнёнага кошыка і там спынілася. Табліца па змаўчанні мае 16 кошыкаў і парог 12. 11-ы новы ключ стаў 12-м запісам і запусціў пашырэнне, так што амаль з самага пачатку табліца расці не магла. Замок кошыка пры 16 кошыках пакрывае 1/16 усіх ключоў, такую ж долю, як сегмент.

<figure class="fig">
<svg viewBox="0 0 680 338" role="img" aria-label="Схема карты, пакуль адзін put стаіць. Java 7: 16 сегментаў, у занятага табліца засталася на 2, астатнія 15 выраслі да 512. чакаюць 240 з 3999, сярэдні абыход 1,24. Java 8: адна табліца на 16 кошыкаў, кошык 5 заняты, пашырэнне перанесла кошыкі з 15 па 6 у табліцу на 32 і спынілася на кошыку 5, кошыкі з 0 па 4 засталіся ў старой табліцы. чакаюць 252 з 3999, самы доўгі ланцужок 303, сярэдні абыход 120,21.">
  <text x="20.0" y="18.0" text-anchor="start" class="f-mono f-ink" style="font-size:13px">Java 7</text>
  <text x="90.0" y="18.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">16 сегментаў, у кожнага свая табліца і свой замок</text>
  <rect x="20" y="28" width="36" height="28" class="f-box"/>
  <text x="38.0" y="46.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">512</text>
  <rect x="60" y="28" width="36" height="28" class="f-box"/>
  <text x="78.0" y="46.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">512</text>
  <rect x="100" y="28" width="36" height="28" class="f-box"/>
  <text x="118.0" y="46.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">512</text>
  <rect x="140" y="28" width="36" height="28" class="f-box"/>
  <text x="158.0" y="46.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">512</text>
  <rect x="180" y="28" width="36" height="28" class="f-box"/>
  <text x="198.0" y="46.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">512</text>
  <rect x="220" y="28" width="36" height="28" class="f-box"/>
  <text x="238.0" y="46.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">512</text>
  <rect x="260" y="28" width="36" height="28" class="f-box"/>
  <text x="278.0" y="46.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">512</text>
  <rect x="300" y="28" width="36" height="28" class="f-box"/>
  <text x="318.0" y="46.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">512</text>
  <rect x="340" y="28" width="36" height="28" class="f-box"/>
  <text x="358.0" y="46.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">512</text>
  <rect x="380" y="28" width="36" height="28" class="f-box"/>
  <text x="398.0" y="46.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">512</text>
  <rect x="420" y="28" width="36" height="28" class="f-box" style="stroke:var(--accent)"/>
  <text x="438.0" y="46.0" text-anchor="middle" class="f-mono f-accent" style="font-size:11px">2</text>
  <rect x="460" y="28" width="36" height="28" class="f-box"/>
  <text x="478.0" y="46.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">512</text>
  <rect x="500" y="28" width="36" height="28" class="f-box"/>
  <text x="518.0" y="46.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">512</text>
  <rect x="540" y="28" width="36" height="28" class="f-box"/>
  <text x="558.0" y="46.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">512</text>
  <rect x="580" y="28" width="36" height="28" class="f-box"/>
  <text x="598.0" y="46.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">512</text>
  <rect x="620" y="28" width="36" height="28" class="f-box"/>
  <text x="638.0" y="46.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">512</text>
  <text x="20.0" y="74.0" text-anchor="start" class="f-mono f-muted" style="font-size:11px">чакаюць 240 з 3999, сярэдні абыход 1,24</text>
  <line x1="20.0" y1="90.0" x2="660.0" y2="90.0" style="stroke:var(--muted);stroke-width:0.5"/>
  <text x="20.0" y="112.0" text-anchor="start" class="f-mono f-ink" style="font-size:13px">Java 8</text>
  <text x="90.0" y="112.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">transfer: кошыкі з 15 па 6 перанесены, спыніўся на 5</text>
  <text x="20.0" y="134.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">табліца на 16 кошыкаў</text>
  <rect x="20.0" y="206.1" width="13.0" height="75.9" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <text x="26.5" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">0</text>
  <rect x="35.0" y="207.3" width="13.0" height="74.7" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <text x="41.5" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">1</text>
  <rect x="50.0" y="199.2" width="13.0" height="82.8" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <text x="56.5" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">2</text>
  <rect x="65.0" y="200.3" width="13.0" height="81.7" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <text x="71.5" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">3</text>
  <rect x="80.0" y="185.2" width="13.0" height="96.8" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <text x="86.5" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">4</text>
  <rect x="95.0" y="272.0" width="13.0" height="10.0" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="101.5" y="306.0" text-anchor="middle" class="f-label f-accent" style="font-size:9px">заняты</text>
  <text x="101.5" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">5</text>
  <rect x="110" y="272" width="13" height="10" class="f-box"/>
  <text x="116.5" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">6</text>
  <rect x="125" y="272" width="13" height="10" class="f-box"/>
  <text x="131.5" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">7</text>
  <rect x="140" y="272" width="13" height="10" class="f-box"/>
  <text x="146.5" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">8</text>
  <rect x="155" y="272" width="13" height="10" class="f-box"/>
  <text x="161.5" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">9</text>
  <rect x="170" y="272" width="13" height="10" class="f-box"/>
  <text x="176.5" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">10</text>
  <rect x="185" y="272" width="13" height="10" class="f-box"/>
  <text x="191.5" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">11</text>
  <rect x="200" y="272" width="13" height="10" class="f-box"/>
  <text x="206.5" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">12</text>
  <rect x="215" y="272" width="13" height="10" class="f-box"/>
  <text x="221.5" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">13</text>
  <rect x="230" y="272" width="13" height="10" class="f-box"/>
  <text x="236.5" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">14</text>
  <rect x="245" y="272" width="13" height="10" class="f-box"/>
  <text x="251.5" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">15</text>
  <text x="185.0" y="266.0" text-anchor="middle" class="f-label f-muted" style="font-size:9px">перанесены →</text>
  <text x="290.0" y="134.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">пачатая табліца на 32 кошыкі</text>
  <text x="295.3" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">0</text>
  <text x="343.3" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">4</text>
  <rect x="362.0" y="250.3" width="10.6" height="31.7" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <rect x="374.0" y="255.7" width="10.6" height="26.3" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <text x="391.3" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">8</text>
  <rect x="410.0" y="280.5" width="10.6" height="1.5" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <rect x="422.0" y="281.2" width="10.6" height="0.8" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <rect x="434.0" y="275.4" width="10.6" height="6.6" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <text x="439.3" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">12</text>
  <rect x="446.0" y="275.8" width="10.6" height="6.2" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <rect x="458.0" y="280.8" width="10.6" height="1.2" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <rect x="470.0" y="281.2" width="10.6" height="0.8" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <text x="487.3" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">16</text>
  <text x="535.3" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">20</text>
  <rect x="554.0" y="232.5" width="10.6" height="49.5" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <rect x="566.0" y="227.0" width="10.6" height="55.0" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <rect x="578.0" y="165.5" width="10.6" height="116.5" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <text x="583.3" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">24</text>
  <rect x="590.0" y="164.7" width="10.6" height="117.3" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <text x="595.3" y="160.7" text-anchor="middle" class="f-mono f-accent" style="font-size:10px">303</text>
  <rect x="602.0" y="172.8" width="10.6" height="109.2" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <rect x="614.0" y="171.3" width="10.6" height="110.7" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <rect x="626.0" y="189.9" width="10.6" height="92.1" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <text x="631.3" y="294.0" text-anchor="middle" class="f-mono f-muted" style="font-size:8px">28</text>
  <rect x="638.0" y="189.9" width="10.6" height="92.1" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <rect x="650.0" y="171.7" width="10.6" height="110.3" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <rect x="662.0" y="170.9" width="10.6" height="111.1" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <line x1="20.0" y1="282.0" x2="260.0" y2="282.0" style="stroke:var(--muted);stroke-width:0.6"/>
  <line x1="290.0" y1="282.0" x2="674.0" y2="282.0" style="stroke:var(--muted);stroke-width:0.6"/>
  <text x="20.0" y="326.0" text-anchor="start" class="f-mono f-muted" style="font-size:11px">чакаюць 252 з 3999, самы доўгі ланцужок 303, сярэдні абыход 120,21</text>
</svg>
<figcaption>Новая карта расце да 4000 ключоў, пакуль унутры яе стаіць адзін put. Слупкі паказваюць даўжыню ланцужкоў у гэты момант.</figcaption>
</figure>

Ключам, якія не чакалі, лепш не стала. У гэты момант у карце было 3749 вузлоў, усе ў старой табліцы на 16 кошыкаў і ў пачатай на 32. Самы доўгі ланцужок меў 303 вузлы. Калі лічыць па даўжынях ланцужкоў, пошук праходзіў бы ў сярэднім 120 з іх, супраць 1,24 у Java 7. Java 8 умее ператвараць доўгі кошык у дрэва, але ў табліцы, меншай за 64 кошыкі, замест гэтага спрабуе пашырыць табліцу. А якраз пашырэнне і засела. Калі павольны `put` вярнуўся, карта вырасла да 8192 кошыкаў і ніводны ланцужок не быў даўжэйшы за 4.

З `new ConcurrentHashMap(8000)` той жа тэст дае 1 паток у чаканні і нармальныя ланцужкі, а ў Java 7 такі ж загадзя зададзены памер усё роўна пакідаў 240 патокаў у чаканні.

## computeIfAbsent

`computeIfAbsent` з'явіўся ў Java 8 і выглядае відавочным спосабам напісаць кэш. Javadoc папярэджвае, што пакуль функцыя працуе, іншыя абнаўленні могуць быць заблакаваныя і што функцыя не павінна абнаўляць іншыя запісы карты. Я праверыў, што гэта значыць у 8u11.

Пакуль ішоў павольны `computeIfAbsent` для `"Aa"`, `get("BB")` з іншага патоку вярнуўся адразу. `computeIfAbsent("BB")` чакаў, хоць `"BB"` ужо ляжаў у карце. У гэтых радкоў аднолькавы `hashCode` і агульны кошык. Чытанне з кэша, напісанае як `cache.computeIfAbsent(k, load)`, чакае павольнай загрузкі старонняга ключа, калі абодва трапілі ў адзін кошык.

Потым я наўмысна парушыў другое правіла: функцыя выклікае `computeIfAbsent` для іншага ключа той жа карты. Для другога ключа ў іншым кошыку ўсё працуе. Для ключа ў тым жа кошыку вынікаў 2 і я не чакаў ніводнага з іх. Калі кошык быў пусты, паток не скончыўся. Ён застаўся `RUNNABLE` і выкарыстаў амаль усе 2 секунды працэсарнага часу, без ніякага выключэння. Калі ў кошыку ўжо быў трэці ключ, `"C#"` з тым жа хэшам, выклік вярнуўся, а `"BB"` знік. `get("BB")` вярнуў null, а `size()` сказаў 3 пра карту, дзе было 2 ключы. Javadoc згадвае `IllegalStateException` для рэкурсіўнага абнаўлення, якое можна выявіць, але тут яго не было.

## Дробязі

Пустая карта займае 224 байты ў Java 7 і 64 у Java 8. Я лічыў праз `Instrumentation` толькі аб'екты самой карты, без ключоў і значэнняў, на 64 бітнай JVM са сціснутымі спасылкамі. На 100 000 запісаў розніца знікае, 4 250 112 супраць 4 248 656 байтаў.

1000 ключоў з адным хэшам: `get` выклікае `equals` у сярэднім 500,5 раза ў абедзвюх версіях. Калі ключы `Comparable`, Java 8 хапае 9,3 выкліку `equals` і 8,1 выкліку `compareTo`. Калі ключы не `Comparable`, `get` каштуе столькі ж, колькі раней.

Карта з адным запісам серыялізуецца ў тыя ж 1083 байты ў абедзвюх версіях. Java 8 усё яшчэ піша 16 аб'ектаў `Segment`, якімі не карыстаецца. Адна пастка ёсць у адваротны бок. Вось код, які выклікае `keySet()` у `ConcurrentHashMap`. Яго збіраюць `javac` 8 з `-target 1.7`, але без `-bootclasspath`, які паказвае на `rt.jar` ад Java 7. На Java 7 ён падае з `NoSuchMethodError`. Метад у Java 8 вяртае `KeySetView` і скампіляваны выклік захоўвае гэты тып. `javac` папярэджвае пра адсутны шлях да класаў загрузкі. Папярэджанні ў мяне былі выключаныя.

## Чаго я не правяраў

Я праверыў адно абнаўленне кожнай версіі на адной віртуалцы з 4 ядрамі і без JMH. Таму лікі прапускной здольнасці з чужымі я б не параўноўваў. Машыну з вялікай колькасцю ядраў я не спрабаваў, а там адсутнасць сегментаў можа значыць больш. Пашырэнне, якое засела, я бачыў толькі з выклікам, які ніколі не вяртаецца. Сапраўдны павольны выклік рана ці позна вернецца і я не мераў, колькі пасля гэтага ланцужкі застаюцца доўгімі. І я не ведаю, ці мяняюць пазнейшыя абнаўленні Java 8 паводзіны `computeIfAbsent` для ключоў, якія ўжо ёсць, або для рэкурсіі.
