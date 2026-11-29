---
title: "ALTER TABLE на 1 мс остановил мою таблицу на 4,5 секунды"
description: "Я померил двухфазную миграцию колонки на PostgreSQL 9.4.4 под нагрузкой 100 запросов в секунду. Одна строка ADD COLUMN со значением по умолчанию переписала 1 000 000 строк за 2,9 с. ADD COLUMN на 1 мс за простаивающей транзакцией остановил таблицу на 4,5 с. Пачки по id утроили первичный ключ даже с VACUUM, а lock_timeout меньше deadlock_timeout не дал отменить автовакуум 167 попыток подряд."
date: 2015-10-04
lang: ru
translationKey: two-phase-column
tags: ["databases", "reliability", "performance"]
---

Эту миграцию я вижу первой почти в каждом ревью новой колонки:

```sql
ALTER TABLE orders ADD COLUMN status text NOT NULL DEFAULT 'new';
```

На моей тестовой таблице в 1 000 000 строк она шла 2,9 секунды и всё это время никто не мог прочитать ни одного заказа. Известный ответ: делать в 2 фазы. Добавить колонку пустой, заполнить пачками, ограничение поставить в конце. Один из этих шагов на 1 мс потом остановил мою таблицу дольше, чем та одна строка. Я даю этот совет на ревью и сам ему следую, но ни разу не мерил, какой шаг что экономит и что будет, когда дешёвый шаг встретит кого-то ещё, кто держит таблицу.

## На чём мерил

PostgreSQL 9.4.4, собранный из исходников, `shared_buffers` 128 МБ, `deadlock_timeout` по умолчанию, 1 с. В таблице `orders` 1 000 000 строк, она занимает 117,0 МБ, у неё первичный ключ и индекс по `customer_id`, по 22,5 МБ каждый. МБ здесь это 10^6 байт. Скрипт на Python шлёт 100 запросов в секунду через 10 соединений. Половина это выборки по id, половина это обновления `amount` по id. Задержка считается от момента, когда запрос должен был уйти, поэтому ожидание за блокировкой входит в неё целиком. На спокойной таблице медиана около 1 мс.

Секунды здесь с моей машины и на другом железе будут другими, но перезапись таблицы и число попыток взять блокировку должны повториться.

## Одна команда против 3

Одна строка переписала таблицу. Файл таблицы сменился, в WAL ушло 195 МБ. `AccessExclusiveLock` она держала от 2,85 до 3,03 с в 3 прогонах. В каждом прогоне от 181 до 198 запросов ждали больше секунды.

`ADD COLUMN status text` без значения по умолчанию занял 1 мс во всех 3 прогонах. `SET DEFAULT 'new'` после него занял 1 или 2 мс. Старый миллион строк по-прежнему с NULL и его надо заполнить.

Очевидное заполнение это один `UPDATE`. Он берёт только блокировки строк, так что я ждал, что чтения пройдут. Он шёл 7,9 с и записал в WAL 500 МБ. Самый долгий запрос ждал 7,0 с. Большой `UPDATE` блокирует строки по ходу, поэтому всё больше моих случайных обновлений попадало на заблокированную строку и ждало его коммита. За время от 1 до 3 с все 10 соединений застряли. Выборки ждали не в сервере, а в моём скрипте, за застрявшим обновлением на своём соединении. Пул соединений в приложении, наверное, кончил бы тем же, но я этого не проверял.

То же заполнение пачками по 5000 строк, каждая пачка в своей транзакции, заняло 7,5 с и ни один запрос не ждал дольше 24 мс. WAL почти тот же, 499 МБ.

## Что оставляют пачки

В этом прогоне автовакуум был выключен. После пачек таблица весила 242,7 МБ, вдвое больше, потому что у каждой строки теперь есть мёртвая версия. Первичный ключ вырос с 22,5 до 67,2 МБ. Свободного места на страницах не было, поэтому 99,7% новых версий легли на другие страницы и получили записи в обоих индексах.

Обычное лекарство это `VACUUM` между пачками, я запускал его после каждых 10. В итоге таблица заняла 131,9 МБ и индекс по клиенту остался на 22,5 МБ, а первичный ключ снова 67,2. `pgstatindex` показывает, что его листья выросли с 2733 страниц при плотности 90% до 8162 страниц при 30%. Пачки идут по порядку id. Новые записи пачки попадают в те же несколько листьев, что и старые. Эти листья делятся. `VACUUM` в 9.4 возвращает только пустые страницы. Здесь на каждой странице остаётся треть записей. Номера клиентов разбросаны, каждому листу достаётся немного и 10% свободного места, оставленного при построении индекса, хватает. Я не ожидал, что пачки ударят именно по тому индексу, по которому они упорядочены.

<figure class="fig">
<svg viewBox="0 0 680 234" role="img" aria-label="Размер таблицы и двух её индексов в мегабайтах. до миграции: таблица 117,0, первичный ключ 22,5, индекс по customer_id 22,5; add column default: таблица 126,1, первичный ключ 22,5, индекс по customer_id 22,5; один update: таблица 243,1, первичный ключ 67,5, индекс по customer_id 44,9; пачки по 5000: таблица 242,7, первичный ключ 67,2, индекс по customer_id 44,9; пачки + vacuum: таблица 131,9, первичный ключ 67,2, индекс по customer_id 22,5.">
  <text x="180.0" y="30.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">до миграции</text>
  <rect x="190.0" y="14" width="136.0" height="22" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="326.0" y="14" width="26.1" height="22" style="fill:var(--accent);stroke:none"/>
  <rect x="352.1" y="14" width="26.1" height="22" style="fill:var(--ink);opacity:0.8;stroke:none"/>
  <text x="386.3" y="30.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">162</text>
  <text x="180.0" y="68.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">add column default</text>
  <rect x="190.0" y="52" width="146.6" height="22" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="336.6" y="52" width="26.1" height="22" style="fill:var(--accent);stroke:none"/>
  <rect x="362.7" y="52" width="26.1" height="22" style="fill:var(--ink);opacity:0.8;stroke:none"/>
  <text x="396.8" y="68.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">171</text>
  <text x="180.0" y="106.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">один update</text>
  <rect x="190.0" y="90" width="282.5" height="22" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="472.5" y="90" width="78.4" height="22" style="fill:var(--accent);stroke:none"/>
  <rect x="551.0" y="90" width="52.2" height="22" style="fill:var(--ink);opacity:0.8;stroke:none"/>
  <text x="611.2" y="106.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">356</text>
  <text x="180.0" y="144.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">пачки по 5000</text>
  <rect x="190.0" y="128" width="282.0" height="22" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="472.0" y="128" width="78.1" height="22" style="fill:var(--accent);stroke:none"/>
  <rect x="550.2" y="128" width="52.2" height="22" style="fill:var(--ink);opacity:0.8;stroke:none"/>
  <text x="610.4" y="144.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">355</text>
  <text x="180.0" y="182.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">пачки + vacuum</text>
  <rect x="190.0" y="166" width="153.3" height="22" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="343.3" y="166" width="78.1" height="22" style="fill:var(--accent);stroke:none"/>
  <rect x="421.4" y="166" width="26.1" height="22" style="fill:var(--ink);opacity:0.8;stroke:none"/>
  <text x="455.5" y="182.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">222</text>
  <rect x="60" y="210" width="12" height="12" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="78.0" y="220.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">таблица</text>
  <rect x="250" y="210" width="12" height="12" style="fill:var(--accent);stroke:none"/>
  <text x="268.0" y="220.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">первичный ключ</text>
  <rect x="440" y="210" width="12" height="12" style="fill:var(--ink);opacity:0.8;stroke:none"/>
  <text x="458.0" y="220.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">индекс по customer_id</text>
</svg>
<figcaption>Таблица и индексы после каждого способа получить одну и ту же колонку, 1 000 000 строк. Число справа это сумма в мегабайтах по 10^6 байт.</figcaption>
</figure>

## Ограничение в конце

В 9.4 `SET NOT NULL` это полный проход под `AccessExclusiveLock`, так что время растёт вместе с таблицей. На моём миллионе строк он занял 0,336 с в первый раз после заполнения и 0,089 с потом. Более дешёвый путь это `CHECK (status IS NOT NULL)` с `NOT VALID`, он занимает 1 мс. Потом `VALIDATE CONSTRAINT` проходит по таблице, держа только `ShareUpdateExclusiveLock`, а она не мешает ни чтению, ни записи. Эта блокировка для проверки появилась в 9.4. Проверка заняла 0,12 с и ни один запрос не ждал дольше 3 мс. Цена в том, что в каталоге колонка по-прежнему допускает NULL и последующий `SET NOT NULL` снова пройдёт по таблице, не глядя на проверку.

## Дешёвый шаг и очередь

Шагам на 1 мс всё равно нужна `AccessExclusiveLock`. Ей приходится ждать всех, кто уже держит таблицу. Здесь в таблице было 100 000 строк. Я открыл транзакцию, которая прочитала несколько заказов и потом 5 с простаивала, как отчёт, который кто-то забыл закрыть. Через полсекунды пришёл `ADD COLUMN`. Он ждал 4,5 с и каждая новая выборка и каждое обновление вставали в очередь за ним. В каждом из 3 прогонов около 440 запросов из 535 ждали дольше 100 мс, самый долгий 4,5 с.

`lock_timeout` есть с 9.3. С `SET lock_timeout = '100ms'` и паузой в полсекунды между попытками `ALTER` 8 раз сдался и прошёл с 9-й. Самый долгий запрос ждал от 102 до 141 мс в 3 прогонах. С `lock_timeout` в 2 с затор был около 2 с.

<figure class="fig">
<svg viewBox="0 0 680 492" role="img" aria-label="Три графика самого долгого запроса в каждые 0,1 секунды при 100 запросах в секунду. Сверху ADD COLUMN, который переписывает таблицу: ожидание прыгает до 2,9 секунды и спадает по прямой. Посередине ADD COLUMN, который занимает 1 мс, но ждёт открытую транзакцию: ожидание прыгает до 4,5 секунды и спадает так же. Снизу то же с lock_timeout 100 мс: 9 попыток, мелкие зубцы примерно по 0,1 секунды.">
  <text x="60.0" y="36.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">add column not null default, 3,0 с перезаписи</text>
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
  <text x="60.0" y="184.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">add column на 1 мс за открытой транзакцией</text>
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
  <text x="60.0" y="332.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">то же, lock_timeout 100 мс, 9 попыток</text>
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
  <text x="664.0" y="484.0" text-anchor="end" class="f-label f-muted" style="font-size:10px">секунды от первого ALTER TABLE</text>
  <text x="8.0" y="14.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">ожидание, с</text>
</svg>
<figcaption>Самый долгий запрос в каждые 0,1 с, по времени, когда запрос должен был уйти. 100 запросов в секунду, 10 соединений. На каждом графике второй прогон из 3, 2 нижних сняты на таблице в 100 000 строк.</figcaption>
</figure>

## Где lock_timeout сделал хуже

Тут я решил, что рецепт полный. Потом запустил `CHECK ... NOT VALID` сразу после заполнения с включённым автовакуумом. Миллион мёртвых строк это ровно то, ради чего автовакуум просыпается. Он держит `ShareUpdateExclusiveLock`, а она конфликтует с `ALTER TABLE`.

PostgreSQL отменяет автовакуум ради `ALTER`, но не сразу. Ждущий процесс проверяет взаимоблокировки через `deadlock_timeout`. Именно эта проверка и шлёт отмену. В логе сервера стоит "sending cancel to blocking autovacuum". С включённым `log_lock_waits` там же есть "acquired AccessExclusiveLock ... after 1000.219 ms". С `lock_timeout` в 2 с `ALTER` прошёл с первой попытки за 1,0 с, запросы ждали до 998 мс.

Со 100 мс `ALTER` каждый раз сдавался раньше, чем приходила проверка, так что остановиться автовакуум никто не просил. Он доработал до конца, по его же логу 145,9 с вакуума и потом 24,2 с анализа. Моя первая попытка была примерно через 3 с после старта автовакуума. При повторах примерно раз в секунду `ALTER` прошёл с 167-й попытки через 166,8 с. Каждая попытка давала маленький затор, 106 запросов из 16 712 ждали дольше 100 мс. Я довольно долго смотрел на свой цикл повторов, прежде чем открыл лог сервера. С `deadlock_timeout` в 50 мс в сессии миграции, меньше `lock_timeout`, первая же попытка прошла за 0,05 с. Поставить его может только суперпользователь, сам в сессии или на роль миграции через `ALTER ROLE`.

<figure class="fig">
<svg viewBox="0 0 680 226" role="img" aria-label="Ось времени от 0 до 1,1 секунды для ALTER TABLE, который ждёт процесс автовакуума. С lock_timeout 100 мс ALTER сдаётся через 0,1 с, процесс никто не просит остановиться, всего 167 попыток и 166,8 секунды. С lock_timeout 2 с проверка на взаимоблокировку через 1,0 с отменяет автовакуум, 1 попытка. С deadlock_timeout 50 мс автовакуум отменён через 0,05 с, 1 попытка.">
  <text x="30.0" y="20.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">lock_timeout 100 мс</text>
  <rect x="30" y="28" width="41.8" height="18" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <text x="81.8" y="41.0" text-anchor="start" class="f-mono f-muted" style="font-size:11px">ALTER сдался</text>
  <text x="664.0" y="41.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">167 попыток, 166,8 с</text>
  <text x="30.0" y="82.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">lock_timeout 2 с</text>
  <rect x="30" y="90" width="418.2" height="18" style="fill:var(--accent);stroke:none"/>
  <text x="448.2" y="122.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">автовакуум отменён</text>
  <text x="664.0" y="103.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">1 попытка, 1,0 с</text>
  <text x="30.0" y="144.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">lock_timeout 100 мс, deadlock_timeout 50 мс</text>
  <rect x="30" y="152" width="20.9" height="18" style="fill:var(--accent);stroke:none"/>
  <text x="60.9" y="165.0" text-anchor="start" class="f-mono f-muted" style="font-size:11px">автовакуум отменён</text>
  <text x="664.0" y="165.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">1 попытка, 0,05 с</text>
  <line x1="30" y1="200" x2="490" y2="200" class="f-plain"/>
  <line x1="30.0" y1="200" x2="30.0" y2="205" class="f-plain"/>
  <text x="30.0" y="218.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">0 с</text>
  <line x1="239.1" y1="200" x2="239.1" y2="205" class="f-plain"/>
  <text x="239.1" y="218.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">0,5 с</text>
  <line x1="448.2" y1="200" x2="448.2" y2="205" class="f-plain"/>
  <text x="448.2" y="218.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1 с</text>
</svg>
<figcaption>Кто сдаётся первым. Автовакуум отменяет только проверка, которая запускается через deadlock_timeout, по умолчанию 1 с. Справа время до успешного ALTER.</figcaption>
</figure>

## Чего я не проверял

Строки короткие, таблица помещается в память, на большой таблице каждый проход и заполнение шли бы дольше. Автовакуум для предотвращения зацикливания счётчика транзакций автоматически не отменяется, так написано в примечаниях к выпуску 8.3.2. Я его не вызывал. Ещё я не мерил, что 500 МБ WAL делают с репликой. Во втором прогоне заполнения с включённым автовакуумом `SET NOT NULL` и даже `VALIDATE` занимали от 1,1 до 1,3 с, оба ждали автовакуум в течение `deadlock_timeout`.

В следующей миграции я оставлю те же фазы, но `lock_timeout` и `deadlock_timeout` пойдут в сессию вместе. А перед шагом с ограничением я посмотрю в `pg_stat_activity`, нет ли автовакуума на таблице.
