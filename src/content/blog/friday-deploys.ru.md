---
title: "Пятничные коммиты откатывают примерно так же часто, но 24% плохих пятничных живут дольше 48 часов"
description: "Я привязал откаты в 16 открытых репозиториях ко дню, когда исходное изменение попало в ветку. Пятничные откатывают примерно так же часто, как остальные, но из откаченных за 7 дней 23,7% пятничных провисели дольше 48 часов, а с понедельника по четверг таких 9,8%."
date: 2016-06-05
lang: ru
translationKey: friday-deploys
tags: ["git", "open-data", "statistics"]
---

`h24 [0.91, 0.834, 0.989]`. Это первый интервал в моём файле с результатами. По нему пятница самый безопасный рабочий день для вливания. Шансы попасть под откат в первые 24 часа у пятничного изменения на 9% ниже, чем у влитого с понедельника по четверг. Весь интервал ниже единицы. Хотелось бы показать эту строку всем, кто говорит "в пятницу не деплоим". Но она обманывает. Насколько сильно, я увидел, только когда посмотрел на окно в 7 дней.

Правила про пятницу я держусь годами и ни разу не спросил, откуда оно взялось. Звучит разумно. За ним есть и наука. Сливерский с соавторами писали об этом в 2005 году, одна из их статей так и называется: "Don't Program on Fridays!". Они привязывали к дню недели правки, за которыми в Eclipse и Mozilla потянулись исправления. В 2011 году Эйолфсон с соавторами провёл похожий разбор на Linux и PostgreSQL, у них вышло, что влияние дня зависит от проекта. Те и другие считают баги. Мне нужно было что-то ближе к неудачному деплою, поэтому я считал откаты.

## Что я считал

Открытого журнала боевых выкаток я не знаю. Ближе всего оказалась основная ветка репозитория. Я взял 21 большой открытый репозиторий и читал только историю коммитов. 4 из них это инфраструктура, где, насколько я знаю, слить изменение почти то же самое, что выкатить: код Puppet и конфигурация MediaWiki у Викимедии, а ещё 2 репозитория с конфигурацией у OpenStack. Остальное обычные проекты вроде Chromium и Kubernetes.

Вливанием считаю коммит на линии первых родителей основной ветки, с 1 июня 2014 по 4 мая 2016. Откатом считаю коммит, у которого заголовок начинается с Revert или похожего слова либо в сообщении есть "This reverts commit". Для каждого отката я искал оригинал по хешу, а если не находил, то по заголовку в кавычках. Если оригинал нашёлся, он помечается откаченным в тот день, когда попал в ветку. Сами откаты за вливания не считаются.

День оригинала здесь главное. Откат в понедельник ничего не говорит о понедельнике, он, может быть, наказывает пятницу. Если делить откаты на вливания того же дня, худшим выходит четверг с 3,53 на сотню, у пятницы 3,35. Поток публичных событий GitHub знает только день отката и может дать только такое число, поэтому я его не взял.

День недели беру по часам самого коммитера. Правила записаны до первой таблицы. Главное окно 7 дней. Пятница сравнивается с днями с понедельника по четверг внутри каждого проекта, отношением шансов Мантеля и Хензеля. Интервал даёт бутстреп по неделям проектов, 500 повторов. Если верх интервала ниже 1,25, я считаю страх неподтверждённым.

## Rails пришлось убрать

В моей первой таблице был Rails и кое-что я проглядел. У Rails нашлось 1143 вливания, все начиная с 31 декабря 2015 года. Хотя бы одно вливание было лишь в 18,6% недель. У Elasticsearch в моём окне не оказалось ни одного. Сначала я винил `git log --first-parent`, потому что верил, что это и есть история основной ветки. У Rails виновато оказалось моё собственное упрощение, у Ansible и React то же самое. Чтобы сэкономить время, я делал неглубокие клоны, которые начинаются примерно с мая 2014 года. Если слияние приносит ветку старше обрезки, git не хранит для этого слияния родителей вообще. Линия первых родителей Rails заканчивается на таком слиянии 31 декабря 2015 года. А вот у Elasticsearch виноват действительно `--first-parent`. От той вершины, что я взял, его линия первых родителей уходит в историю другого, влитого в него проекта и до 2014 года не доходит.

Порог в 95% недель я поставил уже после той таблицы и из выборки вылетели 5 проектов: Rails, Elasticsearch, Ansible, Angular и React. Недели по настоящей причине потерял только Angular, его история в моём окне просто начинается позже. Общий результат сдвинулся с 1,020 до 1,016.

Осталось 239 878 вливаний. Скрипт распознал 8764 отката, для 1222 из них, то есть для 14%, оригинал не нашёлся. В течение 7 дней откатили 5883 вливания.

## Почему я не беру окно в 24 часа

У типичного пятничного коммита больше половины следующих 24 часов приходится на субботу. Думаю, тех, кто что-то заметит, в этот день меньше, но это я не проверял. Точно известно другое: короткое окно сравнивает рабочий день в основном с выходным. В окне из 7 дней каждый день недели встречается один раз, с какого бы дня ни начать, поэтому главным я беру его.

<figure class="fig">
<svg viewBox="0 0 680 276" role="img" aria-label="Доля вливаний, которые потом откатили, по дню вливания с понедельника по воскресенье, взвешенная так, чтобы у каждого дня был один и тот же состав проектов. За 24 часа: 2,04; 2,05; 2,09; 2,13; 1,90; 1,67; 1,06 процента. За 7 дней: 2,49; 2,51; 2,59; 2,58; 2,59; 2,90; 1,70 процента.">
  <line x1="50.0" y1="220.0" x2="660.0" y2="220.0" class="f-plain"/>
  <text x="42.0" y="224.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0</text>
  <line x1="50.0" y1="161.9" x2="660.0" y2="161.9" class="f-plain"/>
  <text x="42.0" y="165.9" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1</text>
  <line x1="50.0" y1="103.8" x2="660.0" y2="103.8" class="f-plain"/>
  <text x="42.0" y="107.8" text-anchor="end" class="f-mono f-muted" style="font-size:11px">2</text>
  <line x1="50.0" y1="45.6" x2="660.0" y2="45.6" class="f-plain"/>
  <text x="42.0" y="49.6" text-anchor="end" class="f-mono f-muted" style="font-size:11px">3</text>
  <rect x="58.0" y="101.3" width="34.0" height="118.7" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="95.0" y="75.4" width="34.0" height="144.6" style="fill:var(--accent);stroke:none"/>
  <text x="75.0" y="96.3" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">2,04</text>
  <text x="112.0" y="70.4" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">2,49</text>
  <text x="93.6" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">пн</text>
  <rect x="145.1" y="101.0" width="34.0" height="119.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="182.1" y="74.3" width="34.0" height="145.7" style="fill:var(--accent);stroke:none"/>
  <text x="162.1" y="96.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">2,05</text>
  <text x="199.1" y="69.3" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">2,51</text>
  <text x="180.7" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">вт</text>
  <rect x="232.3" y="98.6" width="34.0" height="121.4" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="269.3" y="69.7" width="34.0" height="150.3" style="fill:var(--accent);stroke:none"/>
  <text x="249.3" y="93.6" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">2,09</text>
  <text x="286.3" y="64.7" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">2,59</text>
  <text x="267.9" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">ср</text>
  <rect x="319.4" y="96.4" width="34.0" height="123.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="356.4" y="69.9" width="34.0" height="150.1" style="fill:var(--accent);stroke:none"/>
  <text x="336.4" y="91.4" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">2,13</text>
  <text x="373.4" y="64.9" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">2,58</text>
  <text x="355.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">чт</text>
  <rect x="406.6" y="109.4" width="34.0" height="110.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="443.6" y="69.4" width="34.0" height="150.6" style="fill:var(--accent);stroke:none"/>
  <text x="423.6" y="104.4" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1,90</text>
  <text x="460.6" y="64.4" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">2,59</text>
  <text x="442.1" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">пт</text>
  <rect x="493.7" y="123.0" width="34.0" height="97.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="530.7" y="51.1" width="34.0" height="168.9" style="fill:var(--accent);stroke:none"/>
  <text x="510.7" y="118.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1,67</text>
  <text x="547.7" y="46.1" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">2,90</text>
  <text x="529.3" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">сб</text>
  <rect x="580.9" y="158.4" width="34.0" height="61.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="617.9" y="121.5" width="34.0" height="98.5" style="fill:var(--accent);stroke:none"/>
  <text x="597.9" y="153.4" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1,06</text>
  <text x="634.9" y="116.5" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">1,70</text>
  <text x="616.4" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">вс</text>
  <text x="10.0" y="16.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">% вливаний при одном составе проектов</text>
  <rect x="50.0" y="252.0" width="12.0" height="12.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="68.0" y="262.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">откачено за 24 ч</text>
  <rect x="310.0" y="252.0" width="12.0" height="12.0" style="fill:var(--accent);stroke:none"/>
  <text x="328.0" y="262.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">откачено за 7 дней</text>
</svg>
<figcaption>Одни и те же вливания в 2 окнах. За 24 часа пятница ниже дней с понедельника по четверг, за 7 дней на их уровне. На выходных вливаний мало. Около 67% вливаний стоят с +0000. Если эти коммитеры сидят в Америке, часть их пятничного вечера считается субботой.</figcaption>
</figure>

На 7 днях отношение шансов 1,016, интервал от 0,951 до 1,087. За 30 дней вышло 1,014. У инфраструктуры 0,991, но от 0,788 до 1,261, чуть выше моего порога, так что по собственному правилу я не знаю. Без Chromium получается 1,071, от 0,921 до 1,227. В 10 проектах из 16 пятница выглядит хуже остальных дней, это почти монетка.

<figure class="fig">
<svg viewBox="0 0 680 262" role="img" aria-label="Отношение шансов отката, пятница против дней с понедельника по четверг, с 95-процентными интервалами. все, 24 часа: 0,910 (0,834; 0,989). все, 7 дней: 1,016 (0,951; 1,087). все, 30 дней: 1,014 (0,949; 1,090). 7 дней, UTC минус 8 ч: 1,039 (0,964; 1,114). инфраструктура, 7 дней: 0,991 (0,788; 1,261). без Chromium, 7 дней: 1,071 (0,921; 1,227). Chromium, 7 дней: 0,991 (0,909; 1,077). только свой пояс, 7 дней: 1,315 (1,051; 1,622).">
  <line x1="232.0" y1="16" x2="232.0" y2="236" class="f-plain"/>
  <text x="232.0" y="252.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">0,8</text>
  <line x1="296.0" y1="16" x2="296.0" y2="236" class="f-line"/>
  <text x="296.0" y="252.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1,0</text>
  <line x1="360.0" y1="16" x2="360.0" y2="236" class="f-plain"/>
  <text x="360.0" y="252.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1,2</text>
  <line x1="424.0" y1="16" x2="424.0" y2="236" class="f-plain"/>
  <text x="424.0" y="252.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1,4</text>
  <line x1="488.0" y1="16" x2="488.0" y2="236" class="f-plain"/>
  <text x="488.0" y="252.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1,6</text>
  <text x="188.0" y="36.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">все, 24 часа</text>
  <line x1="242.9" y1="32" x2="292.5" y2="32" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="267.2" cy="32" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="36.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0,91 (0,83; 0,99)</text>
  <text x="188.0" y="63.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">все, 7 дней</text>
  <line x1="280.3" y1="59" x2="323.8" y2="59" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="301.1" cy="59" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="63.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1,02 (0,95; 1,09)</text>
  <text x="188.0" y="90.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">все, 30 дней</text>
  <line x1="279.7" y1="86" x2="324.8" y2="86" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="300.5" cy="86" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="90.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1,01 (0,95; 1,09)</text>
  <text x="188.0" y="117.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">7 дней, UTC минус 8 ч</text>
  <line x1="284.5" y1="113" x2="332.5" y2="113" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="308.5" cy="113" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="117.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1,04 (0,96; 1,11)</text>
  <text x="188.0" y="144.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">инфраструктура, 7 дней</text>
  <line x1="228.2" y1="140" x2="379.5" y2="140" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="293.1" cy="140" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="144.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0,99 (0,79; 1,26)</text>
  <text x="188.0" y="171.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">без Chromium, 7 дней</text>
  <line x1="270.7" y1="167" x2="368.6" y2="167" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="318.7" cy="167" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="171.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1,07 (0,92; 1,23)</text>
  <text x="188.0" y="198.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">Chromium, 7 дней</text>
  <line x1="266.9" y1="194" x2="320.6" y2="194" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="293.1" cy="194" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="198.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0,99 (0,91; 1,08)</text>
  <text x="188.0" y="225.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">только свой пояс, 7 дней</text>
  <line x1="312.3" y1="221" x2="495.0" y2="221" style="stroke:var(--muted);stroke-width:2"/>
  <circle cx="396.8" cy="221" r="4" style="fill:var(--muted);stroke:none"/>
  <text x="672.0" y="225.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1,31 (1,05; 1,62)</text>
</svg>
<figcaption>Пятница против дней с понедельника по четверг, отношение шансов и 95-процентный интервал. Правее 1 значит, что пятница хуже. Последняя строка не планировалась.</figcaption>
</figure>

## Где всё-таки больно

Потом я посмотрел, сколько плохое изменение сидит в ветке до отката. Медиана почти та же, 4,4 часа у пятницы против 4,0. А хвост другой. Из откаченных за 7 дней дольше 48 часов прожили 23,7% пятничных (257 из 1083). С понедельника по четверг это 9,8% (433 из 4421). У инфраструктуры 26,7% против 11,3%, правда, пятничных откатов там всего 101.

<figure class="fig">
<svg viewBox="0 0 680 230" role="img" aria-label="Доля откаченных изменений, которые прожили в ветке дольше 48 часов до отката, по дню вливания: пн 8,3%; вт 9,3%; ср 9,9%; чт 11,2%; пт 23,7%; сб 33,2%; вс 9,5%.">
  <line x1="50.0" y1="200.0" x2="660.0" y2="200.0" class="f-plain"/>
  <text x="42.0" y="204.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0</text>
  <line x1="50.0" y1="153.9" x2="660.0" y2="153.9" class="f-plain"/>
  <text x="42.0" y="157.9" text-anchor="end" class="f-mono f-muted" style="font-size:11px">10</text>
  <line x1="50.0" y1="107.8" x2="660.0" y2="107.8" class="f-plain"/>
  <text x="42.0" y="111.8" text-anchor="end" class="f-mono f-muted" style="font-size:11px">20</text>
  <line x1="50.0" y1="61.7" x2="660.0" y2="61.7" class="f-plain"/>
  <text x="42.0" y="65.7" text-anchor="end" class="f-mono f-muted" style="font-size:11px">30</text>
  <rect x="68.0" y="161.7" width="51.1" height="38.3" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="93.6" y="155.7" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">8,3</text>
  <text x="93.6" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">пн</text>
  <rect x="155.1" y="157.1" width="51.1" height="42.9" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="180.7" y="151.1" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">9,3</text>
  <text x="180.7" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">вт</text>
  <rect x="242.3" y="154.3" width="51.1" height="45.7" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="267.9" y="148.3" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">9,9</text>
  <text x="267.9" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">ср</text>
  <rect x="329.4" y="148.4" width="51.1" height="51.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="355.0" y="142.4" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">11,2</text>
  <text x="355.0" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">чт</text>
  <rect x="416.6" y="90.7" width="51.1" height="109.3" style="fill:var(--accent);stroke:none"/>
  <text x="442.1" y="84.7" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">23,7</text>
  <text x="442.1" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">пт</text>
  <rect x="503.7" y="46.9" width="51.1" height="153.1" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="529.3" y="40.9" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">33,2</text>
  <text x="529.3" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">сб</text>
  <rect x="590.9" y="156.2" width="51.1" height="43.8" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="616.4" y="150.2" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">9,5</text>
  <text x="616.4" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">вс</text>
  <text x="10.0" y="16.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">% дольше 48 ч</text>
</svg>
<figcaption>Из изменений, откаченных за 7 дней, доля проживших в ветке дольше 48 часов. У субботы их всего 295, у воскресенья 84.</figcaption>
</figure>

Получается, что в пятницу ломают примерно так же часто, но сломанное изменение больше чем вдвое чаще остаётся в ветке дольше 48 часов. Старое правило с этими числами сходится, но не по моей причине. Я бы сказал, что в пятницу люди устали и ломают больше. В моих данных они ломают не чаще, просто сломанное дольше остаётся в ветке.

## Чему я не доверяю

Около 67% вливаний стоят со смещением +0000. По большей части это роботы и серверы ревью, в Chromium и V8 это в основном бот коммитов. Если люди за ними сидят в Америке, их пятничный вечер по UTC уже суббота. Где они сидят, я не знаю, поэтому для проверки сдвинул эти вливания на 8 часов. Отношение шансов стало 1,039, от 0,964 до 1,114. Доля проживших больше 48 часов выросла с 23,7% до 29,1%, против 10,1%.

Потом я оставил только 78 194 вливания с настоящим смещением часового пояса и получил 1,315, от 1,051 до 1,622. Это выше единицы, а такой разрез я заранее не планировал. Держится оно на 142 пятничных откатах. Почти половина пятничных вливаний в этой выборке из Homebrew и Kubernetes. В этой же выборке вливания после 16:00, тот самый вечер пятницы, которого все боятся, дают 1,074, а до 16:00 выходит 1,446. Почему так, объяснить не могу. Я посмотрел на 26 интервалов, так что один случайный среди них ожидаем, но поручиться, что это именно он, не берусь. Один Chromium даёт 65% откатов за 7 дней и тянет общее число на себя.

У конфигурации MediaWiki в Викимедии по пятницам 444 вливания, в остальные рабочие дни от 692 до 1077. Похоже, правило пятницы там работает. Но откатывают пятничные изменения там не реже, 5,41% против 4,14% за 7 дней, правда, всего на 24 пятничных откатах.

## Чего я не проверял

Откат это решение людей, так что баг, который в понедельник просто починили, здесь не виден. Откаты по другим причинам, например из-за смены планов, попали в счёт. Размер изменений я не смотрел, пятничные могут быть мельче. От вливания в Chromium до релиза ещё далеко. Если на выходных кто-то дежурит, число про 48 часов, наверное, выглядело бы иначе, но таких данных у меня нет.
