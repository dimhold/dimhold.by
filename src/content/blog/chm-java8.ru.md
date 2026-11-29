---
title: "В Java 8 ConcurrentHashMap блокирует одну корзину, пока таблице не нужно расти"
description: "Замерил ConcurrentHashMap из Java 7u65 против переписанной в Java 8u11. Java 8 быстрее во всех клетках, уже на одном потоке. Один застрявший put держит 1 поток вместо 128, пока карте не надо расти: тогда расширение встаёт на запертой корзине. И computeIfAbsent, который молча потерял ключ."
date: 2014-08-10
lang: ru
translationKey: chm-java8
tags: ["performance", "reliability"]
---

Много лет `ConcurrentHashMap` был для меня картой, которую берёшь, когда есть потоки. Когда конструктор просил `concurrencyLevel`, я давал ему 16 и не знал, что это число меняет. В Java 8 класс переписали и сегментов в нём больше нет. Запись в занятую корзину блокирует только эту корзину. Javadoc теперь называет `concurrencyLevel` подсказкой для размера. Я ждал простого результата: новая карта быстрее под конкуренцией, а для моего кода больше ничего не меняется. Поэтому я сравнил её с Java 7. Первая половина подтвердилась, а вторая нет.

## Стенд

OpenJDK 1.7.0_65 из пакета Debian за июль 2014 года и Zulu 1.8.0_11, обновление Java 8 от 15 июля. Обе запускают одни и те же скомпилированные классы, собранные `javac` 8u11 с `-source 1.7 -target 1.7`. Машина виртуальная, на 4 ядрах, которые она делит с другими процессами.

## Пропускная способность

В карте 100 000 ключей `Integer`. Я гонял 3 нагрузки на 1, 2, 4 и 8 потоках. В первой из 8 операций 7 это `get` и 1 это `put`. Вторая делает только `put` по существующим ключам, третья добавляет вызов `size()` на случайной 1 из 1024 операций. Каждое число это медиана по 5 свежим JVM. Внутри каждой JVM это медиана 5 раундов по 1 секунде после 3 раундов прогрева.

<figure class="fig">
<svg viewBox="0 0 680 290" role="img" aria-label="Столбцы, миллионы операций в секунду, медиана по 5 JVM, Java 7 против Java 8. 7 get : 1 put, потоков 1: 9,2 и 14,8; 7 get : 1 put, потоков 2: 15,2 и 38,0; 7 get : 1 put, потоков 4: 30,7 и 67,0; 7 get : 1 put, потоков 8: 45,6 и 91,6; только put, потоков 1: 5,9 и 11,1; только put, потоков 2: 12,5 и 15,2; только put, потоков 4: 16,6 и 30,0; только put, потоков 8: 23,2 и 41,5; put, size() 1 из 1024, потоков 1: 6,2 и 11,3; put, size() 1 из 1024, потоков 2: 12,0 и 13,2; put, size() 1 из 1024, потоков 4: 22,8 и 41,4; put, size() 1 из 1024, потоков 8: 18,7 и 40,8.">
  <text x="10.0" y="14.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">млн операций в секунду</text>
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
  <text x="363.0" y="32.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">только put</text>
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
  <text x="579.0" y="32.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">put, size() 1 из 1024</text>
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
  <text x="354.0" y="260.0" text-anchor="middle" class="f-label f-muted" style="font-size:10px">потоки</text>
  <rect x="200.0" y="268.0" width="12.0" height="12.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="218.0" y="278.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">Java 7u65</text>
  <rect x="360.0" y="268.0" width="12.0" height="12.0" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="378.0" y="278.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">Java 8u11</text>
</svg>
<figcaption>Медианы по 5 новым JVM, тонкие линии от самой медленной JVM до самой быстрой. 4 общих ядра, так что 8 потоков это больше, чем ядер.</figcaption>
</figure>

Медиана Java 8 оказалась выше во всех 12 ячейках, разница от 1,1 до 2,5 раза. Но и на одном потоке разница уже была от 1,6 до 1,9 раза, а одному потоку ждать некого. Значит, большая часть выигрыша не связана с тем, что потоки ждут друг друга. С чем она связана, отсюда я сказать не могу. Разброс между JVM широкий. Диапазоны 7 и 8 пересекаются в 6 ячейках из 12 и выводов о масштабировании я бы по ним не делал.

## Сколько потоков держит один замок

Скорость мало говорит о случае, который меня волнует: когда одна запись медленная. Поэтому я сделал ключ, у которого `equals` никогда не возвращает управление. Я положил его в карту, где уже было 2000 ключей и один из них был ему равен. `put` останавливается внутри карты и держит всё, что карта блокирует. Потом для каждого из 1999 остальных ключей я запускаю свой поток, который через `put` перезаписывает старое значение. Я считаю потоки, которые в итоге ждут.

Java 7 с настройками по умолчанию: ждут 128 из 1999, это один сегмент из 16. С `concurrencyLevel` 1 ждут все 1999, с 1024 только 3. Java 8: ждёт 1 поток, тот, чей ключ попал в ту же корзину. И так при каждом из уровней 1, 16 и 1024, то есть мои 16 в Java 8 ни на что видимое не влияли. `get` не ждал ни в одной версии. Это был ожидаемый результат и на нём я чуть не остановился.

## То же на карте, которая растёт

Потом я повторил это на новой карте с единственным ключом, тем, которому равен медленный. Пока тот `put` стоит, 3999 потоков добавляют новые ключи и карта должна вырасти до 4000. Java 7: ждут 240 из 3999 потоков, опять один сегмент. Остальные 15 сегментов вырастили свои таблицы до 512 каждая и ничего не заметили. Java 8: ждут 252, больше, чем в Java 7.

Сначала я заподозрил ошибку в подсчёте и напечатал стеки ждущих потоков. 251 из них ждали монитор корзины в `putVal`, а один был внутри `transfer`, то есть в расширении таблицы. В Java 8 таблица одна на всю карту и расширяется она корзина за корзиной. Расширение дошло до заблокированной корзины и встало. Таблица по умолчанию состоит из 16 корзин с порогом 12. Расширение запустил 11-й новый ключ, он был 12-й записью, так что почти с самого начала таблица расти не могла. Блокировка корзины при 16 корзинах покрывает 1/16 всех ключей, ту же долю, что и сегмент.

<figure class="fig">
<svg viewBox="0 0 680 338" role="img" aria-label="Схема карты, пока один put стоит. Java 7: 16 сегментов, у занятого таблица осталась на 2, остальные 15 выросли до 512. ждут 240 из 3999, средний обход 1,24. Java 8: одна таблица на 16 корзин, корзина 5 занята, расширение перенесло корзины с 15 по 6 в таблицу на 32 и встало на корзине 5, корзины с 0 по 4 остались в старой таблице. ждут 252 из 3999, самая длинная цепочка 303, средний обход 120,21.">
  <text x="20.0" y="18.0" text-anchor="start" class="f-mono f-ink" style="font-size:13px">Java 7</text>
  <text x="90.0" y="18.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">16 сегментов, у каждого своя таблица и свой замок</text>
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
  <text x="20.0" y="74.0" text-anchor="start" class="f-mono f-muted" style="font-size:11px">ждут 240 из 3999, средний обход 1,24</text>
  <line x1="20.0" y1="90.0" x2="660.0" y2="90.0" style="stroke:var(--muted);stroke-width:0.5"/>
  <text x="20.0" y="112.0" text-anchor="start" class="f-mono f-ink" style="font-size:13px">Java 8</text>
  <text x="90.0" y="112.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">transfer: корзины с 15 по 6 перенесены, встал на 5</text>
  <text x="20.0" y="134.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">таблица на 16 корзин</text>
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
  <text x="101.5" y="306.0" text-anchor="middle" class="f-label f-accent" style="font-size:9px">занята</text>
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
  <text x="185.0" y="266.0" text-anchor="middle" class="f-label f-muted" style="font-size:9px">перенесены →</text>
  <text x="290.0" y="134.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">начатая таблица на 32 корзины</text>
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
  <text x="20.0" y="326.0" text-anchor="start" class="f-mono f-muted" style="font-size:11px">ждут 252 из 3999, самая длинная цепочка 303, средний обход 120,21</text>
</svg>
<figcaption>Новая карта растёт до 4000 ключей, пока внутри неё стоит один put. Столбцы показывают длину цепочек в этот момент.</figcaption>
</figure>

Ключам, которые не ждали, лучше не было. В этот момент в карте было 3749 узлов, все в старой таблице на 16 корзин и в начатой на 32. Самая длинная цепочка состояла из 303 узлов. Если считать по длинам цепочек, поиск проходил бы в среднем 120 узлов против 1,24 в Java 7. Java 8 умеет превращать длинную корзину в дерево, но в таблице меньше 64 корзин вместо этого пытается её расширить. А расширение как раз и стояло. Когда медленный `put` вернулся, карта выросла до 8192 корзин и ни одна цепочка не была длиннее 4.

С `new ConcurrentHashMap(8000)` тот же тест даёт 1 ждущий поток и нормальные цепочки, а в Java 7 такой же начальный размер всё равно оставлял 240 ждущих.

## computeIfAbsent

`computeIfAbsent` появился в Java 8 и выглядит очевидным способом написать кэш. Javadoc предупреждает, что пока функция работает, другие обновления могут блокироваться и что функция не должна менять другие записи карты. Я проверил, что это значит в 8u11.

Пока шёл медленный `computeIfAbsent` для `"Aa"`, `get("BB")` из другого потока вернулся сразу. `computeIfAbsent("BB")` ждал, хотя `"BB"` уже лежал в карте. У этих строк одинаковый `hashCode` и корзина у них общая. Чтение из кэша, написанное как `cache.computeIfAbsent(k, load)`, ждёт медленной загрузки постороннего ключа, если оба попали в одну корзину.

Потом я нарочно нарушил второе правило: функция вызывает `computeIfAbsent` для другого ключа той же карты. Когда второй ключ в другой корзине, всё работает. Когда в той же, исходов 2 и я не ждал ни одного. Если корзина была пустой, поток не завершился. Он остался в `RUNNABLE` и сжёг почти все 2 секунды процессорного времени, без всякого исключения. Если в корзине уже был третий ключ, `"C#"` с тем же хэшем, вызов вернулся, а `"BB"` пропал. `get("BB")` вернул null, а `size()` насчитал 3 в карте, где было 2 ключа. Javadoc упоминает `IllegalStateException` для рекурсивного обновления, которое удаётся обнаружить, но здесь исключения не было.

## Мелочи

Пустая карта занимает 224 байта в Java 7 и 64 в Java 8. Я считал через `Instrumentation` только объекты самой карты, без ключей и значений, на 64-битной JVM со сжатыми ссылками. На 100 000 записей разница исчезает: 4 250 112 против 4 248 656 байт.

1000 ключей с одним хэшем: `get` вызывает `equals` в среднем 500,5 раза в обеих версиях. Если ключи `Comparable`, Java 8 хватает 9,3 вызова `equals` и 8,1 вызова `compareTo`. Если ключи не `Comparable`, `get` стоит столько же, сколько раньше.

Карта с одной записью сериализуется в те же 1083 байта в обеих версиях. Java 8 всё так же пишет 16 объектов `Segment`, которыми не пользуется. Одна ловушка есть и в обратную сторону. Допустим, код вызывает `keySet()` у `ConcurrentHashMap`. Его собрали `javac` 8 с `-target 1.7`, но без `-bootclasspath`, указывающего на `rt.jar` от Java 7. На Java 7 он упадёт с `NoSuchMethodError`. В Java 8 метод возвращает `KeySetView` и скомпилированный вызов сохраняет этот тип. `javac` о пропущенном пути к классам загрузки предупреждает. А предупреждения я отключил.

## Чего я не проверял

Я проверил по одному обновлению каждой версии на одной виртуалке с 4 ядрами и без JMH. Поэтому числа пропускной способности с чужими я бы не сравнивал. Машину с большим числом ядер я не пробовал, а там отсутствие сегментов может значить больше. Застрявшее расширение я видел только с вызовом, который не возвращается никогда. Настоящий медленный вызов рано или поздно вернётся и я не мерил, сколько после этого цепочки остаются длинными. И я не знаю, меняют ли более поздние обновления Java 8 поведение `computeIfAbsent` для уже присутствующих ключей или при рекурсии.
