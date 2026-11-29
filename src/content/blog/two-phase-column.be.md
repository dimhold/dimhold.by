---
title: "ALTER TABLE на 1 мс спыніў маю табліцу на 4,5 секунды"
description: "Я памераў двухфазную міграцыю калонкі на PostgreSQL 9.4.4 пад нагрузкай 100 запытаў у секунду. Адзін радок ADD COLUMN з прадвызначаным значэннем перапісаў 1 000 000 радкоў за 2,9 с. ADD COLUMN на 1 мс за транзакцыяй, якая прастойвала, спыніў табліцу на 4,5 с. Порцыі па id патроілі першасны ключ нават з VACUUM, а lock_timeout меншы за deadlock_timeout не даў спыніць аўтавакуум 167 спроб запар."
date: 2015-10-04
lang: be
translationKey: two-phase-column
tags: ["databases", "reliability", "performance"]
---

Гэтую міграцыю я бачу першай амаль у кожным рэўю новай калонкі:

```sql
ALTER TABLE orders ADD COLUMN status text NOT NULL DEFAULT 'new';
```

На маёй тэставай табліцы ў 1 000 000 радкоў яна ішла 2,9 секунды і ўвесь гэты час ніхто не мог прачытаць ніводнага заказу. Вядомы адказ: рабіць у 2 фазы. Дадаць калонку пустой, запоўніць порцыямі, абмежаванне паставіць у канцы. Адзін з яго крокаў на 1 мс потым спыніў маю табліцу даўжэй, чым той адзін радок. Я даю гэтую параду на рэўю і сам ёй кіруюся, але ніводнага разу не мераў, які крок што эканоміць і што будзе, калі танны крок сустрэне штосьці яшчэ, што трымае табліцу.

## На чым мераў

PostgreSQL 9.4.4, сабраны з зыходнікаў, `shared_buffers` 128 МБ, `deadlock_timeout` прадвызначаны, 1 с. У табліцы `orders` 1 000 000 радкоў, яна займае 117,0 МБ, у яе першасны ключ і індэкс па `customer_id`, па 22,5 МБ кожны. МБ тут гэта 10^6 байтаў. Скрыпт на Python шле 100 запытаў у секунду праз 10 злучэнняў. Палова гэта выбаркі па id, палова гэта абнаўленні `amount` па id. Затрымка лічыцца ад моманту, калі запыт мусіў пайсці, таму чаканне за блакаваннем уваходзіць у яе цалкам. На спакойнай табліцы медыяна каля 1 мс.

Секунды тут з маёй машыны і на іншым жалезе будуць іншымі, але перазапіс табліцы і колькасць спроб узяць блакаванне павінны паўтарыцца.

## Адна каманда супраць 3

Адзін радок перапісаў табліцу. Файл пад ёй змяніўся, у WAL пайшло 195 МБ. `AccessExclusiveLock` ён трымаў ад 2,85 да 3,03 с у 3 прагонах. У кожным прагоне ад 181 да 198 запытаў чакалі больш за секунду.

`ADD COLUMN status text` без прадвызначанага значэння заняў 1 мс ва ўсіх 3 прагонах. `SET DEFAULT 'new'` пасля яго заняў 1 ці 2 мс. Стары мільён радкоў па-ранейшаму з NULL і яго трэба запоўніць.

Відавочнае запаўненне гэта адзін `UPDATE`. Ён бярэ толькі блакаванні радкоў, таму я чакаў, што чытанні пройдуць. Ён ішоў 7,9 с і запісаў у WAL 500 МБ. Самы доўгі запыт чакаў 7,0 с. Вялікі `UPDATE` блакуе радкі па ходзе, таму ўсё больш маіх выпадковых абнаўленняў трапляла на заблакаваны радок і чакала яго коміту. За час ад 1 да 3 с усе 10 злучэнняў затрымаліся. Выбаркі чакалі не на серверы, а ў маім скрыпце, за абнаўленнем, што затрымалася на іх злучэнні. Пул злучэнняў у праграме, мусіць, скончыў бы тым самым, але я гэтага не правяраў.

Тое самае запаўненне порцыямі па 5000 радкоў, кожная порцыя ў сваёй транзакцыі, заняло 7,5 с і ніводны запыт не чакаў даўжэй за 24 мс. WAL амаль той самы, 499 МБ.

## Што пакідаюць порцыі

У гэтым прагоне аўтавакуум быў выключаны. Пасля порцый табліца важыла 242,7 МБ, удвая больш, бо ў кожнага радка цяпер ёсць мёртвая версія. Першасны ключ вырас з 22,5 да 67,2 МБ. Вольнага месца на старонках не было, таму 99,7% новых версій леглі на іншыя старонкі і атрымалі запісы ў абодвух індэксах.

Звычайны сродак гэта `VACUUM` паміж порцыямі, я запускаў яго пасля кожных 10. У выніку табліца заняла 131,9 МБ і індэкс па кліенце застаўся на 22,5 МБ, а першасны ключ зноў 67,2. `pgstatindex` паказвае, што яго лісты выраслі з 2733 старонак пры шчыльнасці 90% да 8162 старонак пры 30%. Порцыі ідуць па парадку id. Новыя запісы порцыі трапляюць у тыя самыя некалькі лістоў, дзе ляжаць старыя і гэтыя лісты дзеляцца. `VACUUM` у 9.4 вяртае толькі пустыя старонкі. Тут на кожнай старонцы застаецца трэць запісаў. Нумары кліентаў раскіданыя, кожнаму лісту дастаецца крыху і 10% вольнага месца, пакінутага пры пабудове індэкса, хапае. Я не чакаў, што порцыі ўдараць менавіта па тым індэксе, па якім яны ўпарадкаваныя.

<figure class="fig">
<svg viewBox="0 0 680 234" role="img" aria-label="Памер табліцы і двух яе індэксаў у мегабайтах. да міграцыі: табліца 117,0, першасны ключ 22,5, індэкс па customer_id 22,5; add column default: табліца 126,1, першасны ключ 22,5, індэкс па customer_id 22,5; адзін update: табліца 243,1, першасны ключ 67,5, індэкс па customer_id 44,9; порцыі па 5000: табліца 242,7, першасны ключ 67,2, індэкс па customer_id 44,9; порцыі + vacuum: табліца 131,9, першасны ключ 67,2, індэкс па customer_id 22,5.">
  <text x="180.0" y="30.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">да міграцыі</text>
  <rect x="190.0" y="14" width="136.0" height="22" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="326.0" y="14" width="26.1" height="22" style="fill:var(--accent);stroke:none"/>
  <rect x="352.1" y="14" width="26.1" height="22" style="fill:var(--ink);opacity:0.8;stroke:none"/>
  <text x="386.3" y="30.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">162</text>
  <text x="180.0" y="68.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">add column default</text>
  <rect x="190.0" y="52" width="146.6" height="22" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="336.6" y="52" width="26.1" height="22" style="fill:var(--accent);stroke:none"/>
  <rect x="362.7" y="52" width="26.1" height="22" style="fill:var(--ink);opacity:0.8;stroke:none"/>
  <text x="396.8" y="68.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">171</text>
  <text x="180.0" y="106.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">адзін update</text>
  <rect x="190.0" y="90" width="282.5" height="22" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="472.5" y="90" width="78.4" height="22" style="fill:var(--accent);stroke:none"/>
  <rect x="551.0" y="90" width="52.2" height="22" style="fill:var(--ink);opacity:0.8;stroke:none"/>
  <text x="611.2" y="106.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">356</text>
  <text x="180.0" y="144.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">порцыі па 5000</text>
  <rect x="190.0" y="128" width="282.0" height="22" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="472.0" y="128" width="78.1" height="22" style="fill:var(--accent);stroke:none"/>
  <rect x="550.2" y="128" width="52.2" height="22" style="fill:var(--ink);opacity:0.8;stroke:none"/>
  <text x="610.4" y="144.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">355</text>
  <text x="180.0" y="182.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">порцыі + vacuum</text>
  <rect x="190.0" y="166" width="153.3" height="22" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="343.3" y="166" width="78.1" height="22" style="fill:var(--accent);stroke:none"/>
  <rect x="421.4" y="166" width="26.1" height="22" style="fill:var(--ink);opacity:0.8;stroke:none"/>
  <text x="455.5" y="182.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">222</text>
  <rect x="60" y="210" width="12" height="12" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="78.0" y="220.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">табліца</text>
  <rect x="250" y="210" width="12" height="12" style="fill:var(--accent);stroke:none"/>
  <text x="268.0" y="220.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">першасны ключ</text>
  <rect x="440" y="210" width="12" height="12" style="fill:var(--ink);opacity:0.8;stroke:none"/>
  <text x="458.0" y="220.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">індэкс па customer_id</text>
</svg>
<figcaption>Табліца і індэксы пасля кожнага спосабу атрымаць тую самую калонку, 1 000 000 радкоў. Лік справа гэта сума ў мегабайтах па 10^6 байтаў.</figcaption>
</figure>

## Абмежаванне ў канцы

У 9.4 `SET NOT NULL` гэта поўны праход пад `AccessExclusiveLock`, таму ён расце разам з табліцай. На маім мільёне радкоў ён заняў 0,336 с першы раз пасля запаўнення і 0,089 с потым. Танейшы шлях гэта `CHECK (status IS NOT NULL)` з `NOT VALID`, ён займае 1 мс. Потым `VALIDATE CONSTRAINT` праходзіць па табліцы, трымаючы толькі `ShareUpdateExclusiveLock`, а яно не замінае ні чытанню, ні запісу. Гэтае блакаванне для праверкі з'явілася ў 9.4. Праверка заняла 0,12 с і ніводны запыт не чакаў даўжэй за 3 мс. Цана ў тым, што ў каталогу калонка па-ранейшаму дапускае NULL і пазнейшы `SET NOT NULL` зноў пройдзе па табліцы, не зважаючы на праверку.

## Танны крок і чарга

Крокам на 1 мс усё адно патрэбна `AccessExclusiveLock`. Яму даводзіцца чакаць усіх, хто ўжо трымае табліцу. Тут у табліцы было 100 000 радкоў. Я адкрыў транзакцыю, якая прачытала некалькі заказаў і потым 5 с прастойвала, як справаздача, якую нехта забыўся закрыць. Праз паўсекунды прыйшоў `ADD COLUMN`. Ён чакаў 4,5 с і кожная новая выбарка і кожнае абнаўленне станавіліся ў чаргу за ім. У кожным з 3 прагонаў каля 440 запытаў з 535 чакалі даўжэй за 100 мс, самы доўгі 4,5 с.

`lock_timeout` ёсць з 9.3. З `SET lock_timeout = '100ms'` і паўзай у паўсекунды паміж спробамі `ALTER` 8 разоў здаўся і прайшоў з 9-й. Самы доўгі запыт чакаў ад 102 да 141 мс у 3 прагонах. З 2 с затор быў каля 2 с.

<figure class="fig">
<svg viewBox="0 0 680 492" role="img" aria-label="Тры графікі самага доўгага запыту ў кожныя 0,1 секунды пры 100 запытах у секунду. Зверху ADD COLUMN, які перапісвае табліцу: чаканне скача да 2,9 секунды і спадае па прамой. Пасярэдзіне ADD COLUMN, які займае 1 мс, але чакае адкрытую транзакцыю: чаканне скача да 4,5 секунды і спадае гэтак жа. Знізу тое самае з lock_timeout 100 мс: 9 спроб, дробныя зубцы прыкладна па 0,1 секунды.">
  <text x="60.0" y="36.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">add column not null default, 3,0 с перазапісу</text>
  <line x1="60" y1="154.0" x2="664" y2="154.0" class="f-plain"/>
  <text x="52.0" y="158.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0</text>
  <line x1="60" y1="110.0" x2="664" y2="110.0" class="f-plain"/>
  <text x="52.0" y="114.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">2</text>
  <line x1="60" y1="66.0" x2="664" y2="66.0" class="f-plain"/>
  <text x="52.0" y="70.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">4</text>
  <rect x="61.0" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="71.1" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="81.1" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="91.2" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="101.3" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="111.3" y="89.4" width="8.1" height="64.6" style="fill:var(--accent);stroke:none"/>
  <rect x="121.4" y="91.5" width="8.1" height="62.5" style="fill:var(--accent);stroke:none"/>
  <rect x="131.5" y="93.6" width="8.1" height="60.4" style="fill:var(--accent);stroke:none"/>
  <rect x="141.5" y="95.8" width="8.1" height="58.2" style="fill:var(--accent);stroke:none"/>
  <rect x="151.6" y="97.9" width="8.1" height="56.1" style="fill:var(--accent);stroke:none"/>
  <rect x="161.7" y="99.9" width="8.1" height="54.1" style="fill:var(--accent);stroke:none"/>
  <rect x="171.7" y="102.1" width="8.1" height="51.9" style="fill:var(--accent);stroke:none"/>
  <rect x="181.8" y="104.2" width="8.1" height="49.8" style="fill:var(--accent);stroke:none"/>
  <rect x="191.9" y="106.4" width="8.1" height="47.6" style="fill:var(--accent);stroke:none"/>
  <rect x="201.9" y="108.6" width="8.1" height="45.4" style="fill:var(--accent);stroke:none"/>
  <rect x="212.0" y="110.8" width="8.1" height="43.2" style="fill:var(--accent);stroke:none"/>
  <rect x="222.1" y="112.9" width="8.1" height="41.1" style="fill:var(--accent);stroke:none"/>
  <rect x="232.1" y="115.0" width="8.1" height="39.0" style="fill:var(--accent);stroke:none"/>
  <rect x="242.2" y="117.2" width="8.1" height="36.8" style="fill:var(--accent);stroke:none"/>
  <rect x="252.3" y="119.4" width="8.1" height="34.6" style="fill:var(--accent);stroke:none"/>
  <rect x="262.3" y="121.5" width="8.1" height="32.5" style="fill:var(--accent);stroke:none"/>
  <rect x="272.4" y="123.7" width="8.1" height="30.3" style="fill:var(--accent);stroke:none"/>
  <rect x="282.5" y="125.9" width="8.1" height="28.1" style="fill:var(--accent);stroke:none"/>
  <rect x="292.5" y="128.1" width="8.1" height="25.9" style="fill:var(--accent);stroke:none"/>
  <rect x="302.6" y="130.3" width="8.1" height="23.7" style="fill:var(--accent);stroke:none"/>
  <rect x="312.7" y="132.5" width="8.1" height="21.5" style="fill:var(--accent);stroke:none"/>
  <rect x="322.7" y="134.6" width="8.1" height="19.4" style="fill:var(--accent);stroke:none"/>
  <rect x="332.8" y="136.8" width="8.1" height="17.2" style="fill:var(--accent);stroke:none"/>
  <rect x="342.9" y="138.9" width="8.1" height="15.1" style="fill:var(--accent);stroke:none"/>
  <rect x="352.9" y="141.1" width="8.1" height="12.9" style="fill:var(--accent);stroke:none"/>
  <rect x="363.0" y="143.2" width="8.1" height="10.8" style="fill:var(--accent);stroke:none"/>
  <rect x="373.1" y="145.4" width="8.1" height="8.6" style="fill:var(--accent);stroke:none"/>
  <rect x="383.1" y="147.6" width="8.1" height="6.4" style="fill:var(--accent);stroke:none"/>
  <rect x="393.2" y="149.8" width="8.1" height="4.2" style="fill:var(--accent);stroke:none"/>
  <rect x="403.3" y="151.9" width="8.1" height="2.1" style="fill:var(--accent);stroke:none"/>
  <rect x="413.3" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="423.4" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="433.5" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="443.5" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="453.6" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="463.7" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="473.7" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="483.8" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="493.9" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="503.9" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="514.0" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="524.1" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <text x="60.0" y="184.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">add column на 1 мс за адкрытай транзакцыяй</text>
  <line x1="60" y1="302.0" x2="664" y2="302.0" class="f-plain"/>
  <text x="52.0" y="306.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0</text>
  <line x1="60" y1="258.0" x2="664" y2="258.0" class="f-plain"/>
  <text x="52.0" y="262.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">2</text>
  <line x1="60" y1="214.0" x2="664" y2="214.0" class="f-plain"/>
  <text x="52.0" y="218.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">4</text>
  <rect x="61.0" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="71.1" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="81.1" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="91.2" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="101.3" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="111.3" y="203.2" width="8.1" height="98.8" style="fill:var(--accent);stroke:none"/>
  <rect x="121.4" y="205.2" width="8.1" height="96.8" style="fill:var(--accent);stroke:none"/>
  <rect x="131.5" y="207.3" width="8.1" height="94.7" style="fill:var(--accent);stroke:none"/>
  <rect x="141.5" y="209.5" width="8.1" height="92.5" style="fill:var(--accent);stroke:none"/>
  <rect x="151.6" y="211.7" width="8.1" height="90.3" style="fill:var(--accent);stroke:none"/>
  <rect x="161.7" y="213.9" width="8.1" height="88.1" style="fill:var(--accent);stroke:none"/>
  <rect x="171.7" y="216.1" width="8.1" height="85.9" style="fill:var(--accent);stroke:none"/>
  <rect x="181.8" y="218.3" width="8.1" height="83.7" style="fill:var(--accent);stroke:none"/>
  <rect x="191.9" y="220.5" width="8.1" height="81.5" style="fill:var(--accent);stroke:none"/>
  <rect x="201.9" y="222.7" width="8.1" height="79.3" style="fill:var(--accent);stroke:none"/>
  <rect x="212.0" y="224.9" width="8.1" height="77.1" style="fill:var(--accent);stroke:none"/>
  <rect x="222.1" y="227.1" width="8.1" height="74.9" style="fill:var(--accent);stroke:none"/>
  <rect x="232.1" y="229.3" width="8.1" height="72.7" style="fill:var(--accent);stroke:none"/>
  <rect x="242.2" y="231.4" width="8.1" height="70.6" style="fill:var(--accent);stroke:none"/>
  <rect x="252.3" y="233.6" width="8.1" height="68.4" style="fill:var(--accent);stroke:none"/>
  <rect x="262.3" y="235.8" width="8.1" height="66.2" style="fill:var(--accent);stroke:none"/>
  <rect x="272.4" y="238.0" width="8.1" height="64.0" style="fill:var(--accent);stroke:none"/>
  <rect x="282.5" y="240.2" width="8.1" height="61.8" style="fill:var(--accent);stroke:none"/>
  <rect x="292.5" y="242.4" width="8.1" height="59.6" style="fill:var(--accent);stroke:none"/>
  <rect x="302.6" y="244.6" width="8.1" height="57.4" style="fill:var(--accent);stroke:none"/>
  <rect x="312.7" y="246.7" width="8.1" height="55.3" style="fill:var(--accent);stroke:none"/>
  <rect x="322.7" y="248.9" width="8.1" height="53.1" style="fill:var(--accent);stroke:none"/>
  <rect x="332.8" y="251.1" width="8.1" height="50.9" style="fill:var(--accent);stroke:none"/>
  <rect x="342.9" y="253.3" width="8.1" height="48.7" style="fill:var(--accent);stroke:none"/>
  <rect x="352.9" y="255.5" width="8.1" height="46.5" style="fill:var(--accent);stroke:none"/>
  <rect x="363.0" y="257.6" width="8.1" height="44.4" style="fill:var(--accent);stroke:none"/>
  <rect x="373.1" y="259.8" width="8.1" height="42.2" style="fill:var(--accent);stroke:none"/>
  <rect x="383.1" y="262.0" width="8.1" height="40.0" style="fill:var(--accent);stroke:none"/>
  <rect x="393.2" y="264.2" width="8.1" height="37.8" style="fill:var(--accent);stroke:none"/>
  <rect x="403.3" y="266.4" width="8.1" height="35.6" style="fill:var(--accent);stroke:none"/>
  <rect x="413.3" y="268.6" width="8.1" height="33.4" style="fill:var(--accent);stroke:none"/>
  <rect x="423.4" y="270.8" width="8.1" height="31.2" style="fill:var(--accent);stroke:none"/>
  <rect x="433.5" y="272.9" width="8.1" height="29.1" style="fill:var(--accent);stroke:none"/>
  <rect x="443.5" y="275.1" width="8.1" height="26.9" style="fill:var(--accent);stroke:none"/>
  <rect x="453.6" y="277.3" width="8.1" height="24.7" style="fill:var(--accent);stroke:none"/>
  <rect x="463.7" y="279.5" width="8.1" height="22.5" style="fill:var(--accent);stroke:none"/>
  <rect x="473.7" y="281.6" width="8.1" height="20.4" style="fill:var(--accent);stroke:none"/>
  <rect x="483.8" y="283.8" width="8.1" height="18.2" style="fill:var(--accent);stroke:none"/>
  <rect x="493.9" y="286.0" width="8.1" height="16.0" style="fill:var(--accent);stroke:none"/>
  <rect x="503.9" y="288.2" width="8.1" height="13.8" style="fill:var(--accent);stroke:none"/>
  <rect x="514.0" y="290.4" width="8.1" height="11.6" style="fill:var(--accent);stroke:none"/>
  <rect x="524.1" y="292.6" width="8.1" height="9.4" style="fill:var(--accent);stroke:none"/>
  <rect x="534.1" y="294.8" width="8.1" height="7.2" style="fill:var(--accent);stroke:none"/>
  <rect x="544.2" y="297.0" width="8.1" height="5.0" style="fill:var(--accent);stroke:none"/>
  <rect x="554.3" y="299.2" width="8.1" height="2.8" style="fill:var(--accent);stroke:none"/>
  <rect x="564.3" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="574.4" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="584.5" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="594.5" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="604.6" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="614.7" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="624.7" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="634.8" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="644.9" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="654.9" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <text x="60.0" y="332.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">тое самае, lock_timeout 100 мс, 9 спроб</text>
  <line x1="60" y1="450.0" x2="664" y2="450.0" class="f-plain"/>
  <text x="52.0" y="454.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0</text>
  <line x1="60" y1="406.0" x2="664" y2="406.0" class="f-plain"/>
  <text x="52.0" y="410.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">2</text>
  <line x1="60" y1="362.0" x2="664" y2="362.0" class="f-plain"/>
  <text x="52.0" y="366.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">4</text>
  <rect x="61.0" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="71.1" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="81.1" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="91.2" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="101.3" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="111.3" y="447.8" width="8.1" height="2.2" style="fill:var(--accent);stroke:none"/>
  <rect x="121.4" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="131.5" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="141.5" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="151.6" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="161.7" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="171.7" y="447.8" width="8.1" height="2.2" style="fill:var(--accent);stroke:none"/>
  <rect x="181.8" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="191.9" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="201.9" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="212.0" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="222.1" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="232.1" y="447.9" width="8.1" height="2.1" style="fill:var(--accent);stroke:none"/>
  <rect x="242.2" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="252.3" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="262.3" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="272.4" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="282.5" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="292.5" y="446.9" width="8.1" height="3.1" style="fill:var(--accent);stroke:none"/>
  <rect x="302.6" y="449.1" width="8.1" height="0.9" style="fill:var(--accent);stroke:none"/>
  <rect x="312.7" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="322.7" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="332.8" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="342.9" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="352.9" y="447.9" width="8.1" height="2.1" style="fill:var(--accent);stroke:none"/>
  <rect x="363.0" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="373.1" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="383.1" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="393.2" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="403.3" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="413.3" y="447.9" width="8.1" height="2.1" style="fill:var(--accent);stroke:none"/>
  <rect x="423.4" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="433.5" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="443.5" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="453.6" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="463.7" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="473.7" y="447.8" width="8.1" height="2.2" style="fill:var(--accent);stroke:none"/>
  <rect x="483.8" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="493.9" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="503.9" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="514.0" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="524.1" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="534.1" y="447.8" width="8.1" height="2.2" style="fill:var(--accent);stroke:none"/>
  <rect x="544.2" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="554.3" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="564.3" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="574.4" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="584.5" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="594.5" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="604.6" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="614.7" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="624.7" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="634.8" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="644.9" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="654.9" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <text x="110.3" y="466.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">0</text>
  <text x="211.0" y="466.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1</text>
  <text x="311.7" y="466.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">2</text>
  <text x="412.3" y="466.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">3</text>
  <text x="513.0" y="466.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">4</text>
  <text x="613.7" y="466.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">5</text>
  <text x="664.0" y="484.0" text-anchor="end" class="f-label f-muted" style="font-size:10px">секунды ад першага ALTER TABLE</text>
  <text x="8.0" y="14.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">чаканне, с</text>
</svg>
<figcaption>Самы доўгі запыт у кожныя 0,1 с, па часе, калі запыт мусіў пайсці. 100 запытаў у секунду, 10 злучэнняў. На кожным графіку другі прагон з 3, 2 ніжнія зняты на табліцы ў 100 000 радкоў.</figcaption>
</figure>

## Дзе lock_timeout зрабіў горш

Тут я вырашыў, што рэцэпт поўны. Потым запусціў `CHECK ... NOT VALID` адразу пасля запаўнення з уключаным аўтавакуумам. Мільён мёртвых радкоў гэта якраз тое, дзеля чаго аўтавакуум прачынаецца. Ён трымае `ShareUpdateExclusiveLock`, а яно канфліктуе з `ALTER TABLE`.

PostgreSQL спыняе аўтавакуум дзеля `ALTER`, але не адразу. Працэс, які чакае, правярае ўзаемаблакаванні праз `deadlock_timeout`. Менавіта гэтая праверка і шле адмену. У логу сервера стаіць "sending cancel to blocking autovacuum". З уключаным `log_lock_waits` там жа ёсць "acquired AccessExclusiveLock ... after 1000.219 ms". З `lock_timeout` у 2 с `ALTER` прайшоў з першай спробы за 1,0 с, запыты чакалі да 998 мс.

Са 100 мс `ALTER` кожны раз здаваўся раней, чым прыходзіла праверка, таму спыніцца аўтавакуум ніхто не прасіў. Ён дапрацаваў да канца, паводле яго ж логу 145,9 с вакууму і потым 24,2 с аналізу. Мая першая спроба была прыкладна праз 3 с пасля старту аўтавакууму. Паўтараючы прыкладна раз у секунду, `ALTER` прайшоў з 167-й спробы праз 166,8 с. Кожная спроба давала маленькі затор, 106 запытаў з 16 712 чакалі даўжэй за 100 мс. Я даволі доўга глядзеў на свой цыкл паўтораў, перш чым адкрыў лог сервера. З `deadlock_timeout` у 50 мс у сесіі міграцыі, меншым за `lock_timeout`, першая ж спроба прайшла за 0,05 с. Паставіць яго можа толькі суперкарыстальнік, сам у сесіі ці на ролю міграцыі праз `ALTER ROLE`.

<figure class="fig">
<svg viewBox="0 0 680 226" role="img" aria-label="Вось часу ад 0 да 1,1 секунды для ALTER TABLE, які чакае працэс аўтавакууму. З lock_timeout 100 мс ALTER здаецца праз 0,1 с, працэс ніхто не просіць спыніцца, усяго 167 спроб і 166,8 секунды. З lock_timeout 2 с праверка на ўзаемную блакіроўку праз 1,0 с спыняе аўтавакуум, 1 спроба. З deadlock_timeout 50 мс аўтавакуум спынены праз 0,05 с, 1 спроба.">
  <text x="30.0" y="20.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">lock_timeout 100 мс</text>
  <rect x="30" y="28" width="41.8" height="18" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <text x="81.8" y="41.0" text-anchor="start" class="f-mono f-muted" style="font-size:11px">ALTER здаўся</text>
  <text x="664.0" y="41.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">167 спроб, 166,8 с</text>
  <text x="30.0" y="82.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">lock_timeout 2 с</text>
  <rect x="30" y="90" width="418.2" height="18" style="fill:var(--accent);stroke:none"/>
  <text x="448.2" y="122.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">аўтавакуум спынены</text>
  <text x="664.0" y="103.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">1 спроба, 1,0 с</text>
  <text x="30.0" y="144.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">lock_timeout 100 мс, deadlock_timeout 50 мс</text>
  <rect x="30" y="152" width="20.9" height="18" style="fill:var(--accent);stroke:none"/>
  <text x="60.9" y="165.0" text-anchor="start" class="f-mono f-muted" style="font-size:11px">аўтавакуум спынены</text>
  <text x="664.0" y="165.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">1 спроба, 0,05 с</text>
  <line x1="30" y1="200" x2="490" y2="200" class="f-plain"/>
  <line x1="30.0" y1="200" x2="30.0" y2="205" class="f-plain"/>
  <text x="30.0" y="218.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">0 с</text>
  <line x1="239.1" y1="200" x2="239.1" y2="205" class="f-plain"/>
  <text x="239.1" y="218.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">0,5 с</text>
  <line x1="448.2" y1="200" x2="448.2" y2="205" class="f-plain"/>
  <text x="448.2" y="218.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1 с</text>
</svg>
<figcaption>Хто здаецца першым. Аўтавакуум спыняе толькі праверка, якая запускаецца праз deadlock_timeout, прадвызначана 1 с. Справа час да паспяховага ALTER.</figcaption>
</figure>

## Чаго я не правяраў

Радкі кароткія, табліца змяшчаецца ў памяці, на вялікай табліцы кожны праход і запаўненне ішлі б даўжэй. Аўтавакуум супраць перапаўнення лічыльніка транзакцый аўтаматычна не спыняецца, так напісана ў нататках да 8.3.2. Я яго не выклікаў. Яшчэ я не мераў, што 500 МБ WAL робяць з рэплікай. У другім прагоне запаўнення з уключаным аўтавакуумам `SET NOT NULL` і нават `VALIDATE` займалі ад 1,1 да 1,3 с, абодва чакалі аўтавакууму на працягу `deadlock_timeout`.

У наступнай міграцыі я пакіну тыя самыя фазы, але `lock_timeout` і `deadlock_timeout` пойдуць у сесію разам. А перад крокам з абмежаваннем я пагляджу ў `pg_stat_activity`, ці няма аўтавакууму на табліцы.
