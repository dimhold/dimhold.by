---
title: "Я увеличил work_mem и 21 538 нарастающих итогов изменились"
description: "Нарастающий итог по 33 286 коммитам PostgreSQL на версии 9.1.3. Рамка окна по умолчанию даёт другой итог в 64% строк, а с привычным исправлением через ROWS меняются 21 538 строк, если поднять work_mem с 1MB до 8MB. Потом буферы и байты против подзапроса и цикла в программе."
date: 2012-03-10
lang: ru
translationKey: window-functions-in-sql
tags: ["databases", "performance"]
---

13 февраля 2007 года Магнус Хагандер сделал в PostgreSQL 4 коммита. Они затронули 1, 1, 2 и 1 файл, а до этого дня у него набралось 4 файла. Я попросил у базы нарастающий итог через `sum(files) over (partition by author order by day)` и во всех 4 строках получил одно и то же число 9. Мне нужны были 5, 6, 8 и 9.

Обычно я вообще не считаю нарастающие итоги в SQL. Выбираю строки, сортирую, завожу в программе переменную и прибавляю к ней. Если всё же писал окно, то ставил `order by` и не задумывался о рамке. Сравнить оба способа на одной таблице мне ни разу не пришло в голову. На этой неделе вышел SQL Server 2012 с рамками ROWS и RANGE. Мне захотелось посмотреть на настоящей таблице, что на самом деле делает рамка по умолчанию.

Сама ловушка описана в документации. В учебном разделе руководства 9.1 сказано, что при ORDER BY рамка по умолчанию доходит до текущей строки и захватывает все следующие за ней строки, равные ей. Серии, о которых ниже, тоже не новость: целая глава про пропуски и острова есть ещё в книге SQL Server MVP Deep Dives 2009 года. В SQL Server 2012 рамка по умолчанию такая же, так что с ней столкнётся больше людей. Но я ни разу не видел, сколько строк она меняет на настоящих данных.

## Таблица

Я взял историю репозитория самого PostgreSQL, все коммиты ветки master по 9 марта 2012 года. Это 33 286 строк и 34 коммиттера, первый коммит от 9 июля 1996 года. Для каждого коммита есть коммиттер, время, день по UTC и число затронутых файлов. Столбец `n` это место в истории, в `author` лежит коммиттер. Сервер PostgreSQL 9.1.3 собран из исходников на виртуальной машине, `work_mem` 1MB, `shared_buffers` 32MB, автовакуум выключен, чтобы ничего не сдвигалось само. Таблица занимает 434 страницы.

Дальше я посчитал строки, в которых рамка по умолчанию даёт не тот итог, что `rows unbounded preceding` где равные строки упорядочены по `n`.

| order by | разных ключей | строк с другим итогом | самая большая группа |
|---|---|---|---|
| секунда | 33 259 | 27 | 4 |
| минута | 32 927 | 359 | 8 |
| час | 23 876 | 9 409 | 20 |
| день | 11 974 | 21 312 | 40 |
| месяц | 1 549 | 31 737 | 217 |

По дням это 64% таблицы. Я ждал, что получится число строк минус число разных ключей. Так и вышло везде, кроме часа, где одной строки не хватает. У Тома Лейна в 2007 году за один час есть 2 коммита с 0 файлов, поэтому обе рамки дают там одинаковый итог.

## Исправление, которое я бы выкатил

Обычно советуют написать ROWS. Я добавил `rows unbounded preceding` после `order by day`, у каждой строки появился свой итог и это похоже на ответ. Потом я запустил тот же запрос на той же таблице с `work_mem` 8MB вместо 1MB. Итог изменился в 21 538 строках из 33 286. Это больше, чем 21 312 в таблице выше, потому что теперь даже последним коммитом дня может оказаться другой. Данные не менялись, текст запроса тоже.

<figure class="fig">
<svg viewBox="0 0 680 216" role="img" aria-label="Нарастающий итог 4 коммитов одного дня в 4 вариантах. Коммит 24276, файлов 1: в порядке истории 5, рамка по умолчанию 9, ROWS при work_mem 1MB 8, ROWS при work_mem 8MB 9. Коммит 24277, файлов 1: в порядке истории 6, рамка по умолчанию 9, ROWS при work_mem 1MB 9, ROWS при work_mem 8MB 6. Коммит 24278, файлов 2: в порядке истории 8, рамка по умолчанию 9, ROWS при work_mem 1MB 7, ROWS при work_mem 8MB 8. Коммит 24279, файлов 1: в порядке истории 9, рамка по умолчанию 9, ROWS при work_mem 1MB 5, ROWS при work_mem 8MB 5.">
  <text x="275.0" y="24.0" text-anchor="middle" class="f-label f-muted">история</text>
  <text x="495.0" y="24.0" text-anchor="middle" class="f-label f-muted">order by day</text>
  <line x1="337" y1="32" x2="653" y2="32" class="f-plain"/>
  <text x="70.0" y="54.0" text-anchor="middle" class="f-label f-ink">коммит n</text>
  <text x="165.0" y="54.0" text-anchor="middle" class="f-label f-ink">файлов</text>
  <text x="275.0" y="54.0" text-anchor="middle" class="f-label f-ink">day, n</text>
  <text x="385.0" y="54.0" text-anchor="middle" class="f-label f-ink">умолчание</text>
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
<figcaption>Магнус Хагандер, 13 февраля 2007 года. Итоги, которые расходятся с порядком истории, выделены цветом.</figcaption>
</figure>

Коммиты одного дня для `order by day` равны, база вправе поставить их в любом порядке и порядок зависит от того, как прошла сортировка. При 1MB EXPLAIN пишет external merge на диске, при 8MB и 64MB quicksort в памяти. Ни тот, ни другой не сохраняет исходный порядок равных строк. Причём порядок у них получается разный. Если сравнивать с порядком истории, при 1MB неверны 15 342 строки, а при 8MB и 64MB одинаково 19 895. Копия таблицы, загруженная в порядке sha, даёт 22 261 при 1MB.

<figure class="fig">
<svg viewBox="0 0 680 220" role="img" aria-label="Строки из 33 286, где нарастающий итог по дням расходится с порядком истории. рамка по умолчанию: 21 312; ROWS, сортировка, 1MB: 15 342; ROWS, сортировка, 8MB: 19 895; ROWS, копия по sha: 22 261; ROWS, индекс: 0; ROWS, day и n: 0.">
  <text x="188.0" y="32.0" text-anchor="end" class="f-mono f-ink">рамка по умолчанию</text>
  <rect x="200" y="16" width="256.1" height="22" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="464.1" y="32.0" text-anchor="start" class="f-mono f-muted">21 312</text>
  <text x="188.0" y="64.0" text-anchor="end" class="f-mono f-ink">ROWS, сортировка, 1MB</text>
  <rect x="200" y="48" width="184.4" height="22" style="fill:var(--accent);opacity:0.8;stroke:none"/>
  <text x="392.4" y="64.0" text-anchor="start" class="f-mono f-accent">15 342</text>
  <text x="188.0" y="96.0" text-anchor="end" class="f-mono f-ink">ROWS, сортировка, 8MB</text>
  <rect x="200" y="80" width="239.1" height="22" style="fill:var(--accent);opacity:0.8;stroke:none"/>
  <text x="447.1" y="96.0" text-anchor="start" class="f-mono f-accent">19 895</text>
  <text x="188.0" y="128.0" text-anchor="end" class="f-mono f-ink">ROWS, копия по sha</text>
  <rect x="200" y="112" width="267.5" height="22" style="fill:var(--accent);opacity:0.8;stroke:none"/>
  <text x="475.5" y="128.0" text-anchor="start" class="f-mono f-accent">22 261</text>
  <text x="188.0" y="160.0" text-anchor="end" class="f-mono f-ink">ROWS, индекс</text>
  <text x="208.0" y="160.0" text-anchor="start" class="f-mono f-muted">0</text>
  <text x="188.0" y="192.0" text-anchor="end" class="f-mono f-ink">ROWS, day и n</text>
  <text x="208.0" y="192.0" text-anchor="start" class="f-mono f-muted">0</text>
  <line x1="200" y1="10" x2="200" y2="208" class="f-line"/>
</svg>
<figcaption>Сколько строк из 33 286 имеет итог по дням, расходящийся с порядком истории. Сервер и данные во всех 6 строках одни и те же.</figcaption>
</figure>

С индексом по (author, day) получается 0. При построении индекса равные ключи сортируются по месту в таблице, а загружал я её в порядке истории. Полагаться на это я бы не стал. Два запуска с одинаковыми настройками не разошлись ни в одной строке, так что тест на одной машине пройдёт.

Как раз на индексе я и ошибся. Первая версия скрипта передавала psql несколько ключей `-c`, а psql 9.1 выполняет только последний. Индексы не создались и строка "с индексом" показала 15 342, столько же, сколько сортировка без него. Выглядело так, будто индекс ни на что не влияет, пока я не посмотрел в соседний столбец того же файла. Там было написано Seq Scan.

Рамка по умолчанию, которую я поначалу винил, на обеих копиях таблицы даёт одинаковые итоги, расхождений 0. Она отвечает на другой вопрос, про итог на конец дня, но хотя бы одинаково при каждом запуске. Помогло `order by day, n`. С уникальным ключом обе рамки дали верные итоги, 0 ошибок, так что слово ROWS на числа больше не влияет. Времени коммита для этого мало. При сортировке по секундам ROWS на копии и на исходной таблице расходится в 35 строках.

## Сколько это стоит

Все числа из EXPLAIN (ANALYZE, BUFFERS) на прогретом кэше при `work_mem` 1MB. Подзапрос это старый способ считать нарастающий итог: `select sum(files)` по всем более ранним коммитам того же коммиттера для каждой строки. Топ-3 это 3 самых больших коммита каждого коммиттера.

| запрос | буферов shared | прочитано блоков temp | время |
|---|---|---|---|
| нарастающий итог, окно | 440 | 153 | 67 мс |
| нарастающий итог, подзапрос | 5 782 910 | 0 | 37,3 с |
| топ-3, row_number, индекс | 11 052 | 0 | 21 мс |
| топ-3, row_number, полный просмотр | 438 | 137 | 78 мс |
| топ-3, LIMIT 3 на коммиттера | 497 | 0 | 1,3 мс |

Подзапрос складывает 131 314 239 строк. Из них 125 394 136 приходится на Брюса Момджяна и Тома Лейна: они сделали 67% коммитов, а работы на них приходится 95%. Окно читает таблицу один раз. Его итоги я сверил с обычным циклом на Python, расхождений нет.

В задаче про топ-3 я ждал, что окно проиграет. Так и вышло. `row_number` проходит все 33 286 строк ради 99. Подзапрос с LIMIT 3 берёт из индекса не больше 3 строк на коммиттера и останавливается. Но он затронул 497 буферов против 438 у полного просмотра, так что видно это только по времени, 1,3 мс против 78. `rank()` вместо `row_number` возвращает 118 строк, потому что у некоторых коммитов одинаковое число файлов.

Теперь про то, чтобы не тащить данные в программу. На нарастающем итоге экономии нет: psql напечатал 1 240 138 байт с итогом и 1 061 511 без него. Топ-3 занимает 2 278 байт против 695 365 у 3 столбцов, нужных, чтобы посчитать его снаружи. Для серий, то есть дней подряд хотя бы с одним коммитом, первая десятка это 345 байт против 803 645. Самая длинная серия 35 дней, Том Лейн с 30 июля по 2 сентября 2004 года. Тот же цикл на Python нашёл те же 5 422 серии и ту же десятку.

## Чего я не проверял

Одна таблица, одна версия сервера и всё помещается в память, по крайней мере после первого чтения. Я не смотрел, что станет с этими порядками после UPDATE и VACUUM. Время в таблице снято по одному прогону. Коммиттер в git не обязательно автор, а время коммита такое, какое показали часы коммиттера. Другие СУБД я тоже не проверял. Думаю, с равными ключами там та же история, но сначала я бы посчитал.
