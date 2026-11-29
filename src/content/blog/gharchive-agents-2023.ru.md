---
title: "За 44 часа событий GitHub год агентов это 12 новых репозиториев из 287 076"
description: "Я прочитал потоком 44 часа GH Archive из 2023 года и те же часы 2022-го и посчитал новые репозитории и звёзды, где упоминаются агенты или LLM. Новых репозиториев со словами про LLM стало примерно в 27 раз больше, со словом agent только в 1,45 раза, а агентов на LLM среди 287 076 новых репозиториев всего 12. Волна агентов видна в звёздах: 3,14% всех звёзд в апреле и от 0,67% до 1,32% с мая по ноябрь."
date: 2023-12-09
lang: ru
translationKey: gharchive-agents-2023
tags: ["agents", "llm", "open-data"]
---

В час, который начинается в 17:00 UTC 14 апреля 2023 года, люди на GitHub поставили 8 842 звезды. 353 из них ушли `Torantulino/Auto-GPT`, то есть каждая 25-я звезда на всём сайте досталась одному репозиторию. За тот же час было создано 7 633 репозитория. У 4 из них в имени или описании есть слово "agent" или имя агентного проекта. Один называется `git-agent`, другой играет в настольную игру Breakthrough. Оставшиеся 2 называются `Auto-GPT` и `agentGPT`. Их владельцы мне незнакомы, описания нет ни у одного.

Я не раз повторял, что 2023 это год агентов. Числа за этим не было, была только моя лента, где каждую неделю кто-то показывает нового. Год назад я [делал похожую проверку](https://dimhold.by/ru/blog/github-archive-ai-repos/) для репозиториев про ИИ. Тогда звёзды и новые репозитории говорили разное. Поэтому я пошёл в тот же архив с новым словом.

## Как я считал

GH Archive записывает публичные события GitHub, один сжатый файл на час. Я взял выборку с фиксированным зерном. На каждый месяц с января по ноябрь приходится 4 часа, по одному из каждой четверти суток UTC. День случайный, от 1 до 28. Те же часы взяты в 2022 году. Это 88 часов и 55 ГБ JSON после распаковки за оба года. `curl` и скрипт на Python 3.11 читали его потоком, сырой JSON на диск не записывался.

Новый репозиторий это `CreateEvent` с `ref_type`, равным `repository`. В событии есть имя и описание на момент создания. Звезда это `WatchEvent` и в нём есть только имя. Понять по нему, о чём репозиторий, нельзя.

Метки я записал до первого подсчёта:

- Агент: слово agent, agents или agentic в имени или описании. Плюс список известных проектов вроде BabyAGI, MetaGPT или GPT Engineer, потому что в их именах этого слова часто нет.
- LLM: GPT, ChatGPT, OpenAI кроме Gym, LangChain, LLaMA, Claude, LLM и ещё несколько.

Ещё я записал, чего жду. Упоминания LLM вырастут больше чем в 5 раз. Репозиториев со словом "agent" станет больше чем вдвое. В апреле агенты возьмут несколько процентов всех звёзд, а к ноябрю меньше половины от этого.

## Звёзды

<figure class="fig">
<svg viewBox="0 0 680 276" role="img" aria-label="Доля всех звёзд выборки, доставшаяся репозиториям с агентом в имени, по месяцам. В 2022 году доля держится между 0,04 и 0,09 процента. 2023 год: янв 0,06, фев 0,04, мар 0,04, апр 3,14, май 0,74, июн 1,24, июл 0,67, авг 0,83, сен 1,18, окт 1,32, ноя 0,70.">
  <line x1="52" y1="220.0" x2="668" y2="220.0" class="f-plain"/>
  <text x="44.0" y="224.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0,0</text>
  <line x1="52" y1="193.4" x2="668" y2="193.4" class="f-plain"/>
  <text x="44.0" y="197.4" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0,5</text>
  <line x1="52" y1="166.9" x2="668" y2="166.9" class="f-plain"/>
  <text x="44.0" y="170.9" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1,0</text>
  <line x1="52" y1="140.3" x2="668" y2="140.3" class="f-plain"/>
  <text x="44.0" y="144.3" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1,5</text>
  <line x1="52" y1="113.7" x2="668" y2="113.7" class="f-plain"/>
  <text x="44.0" y="117.7" text-anchor="end" class="f-mono f-muted" style="font-size:11px">2,0</text>
  <line x1="52" y1="87.1" x2="668" y2="87.1" class="f-plain"/>
  <text x="44.0" y="91.1" text-anchor="end" class="f-mono f-muted" style="font-size:11px">2,5</text>
  <line x1="52" y1="60.6" x2="668" y2="60.6" class="f-plain"/>
  <text x="44.0" y="64.6" text-anchor="end" class="f-mono f-muted" style="font-size:11px">3,0</text>
  <line x1="52" y1="34.0" x2="668" y2="34.0" class="f-plain"/>
  <text x="44.0" y="38.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">3,5</text>
  <rect x="60.0" y="215.3" width="8.0" height="4.7" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="70.0" y="216.8" width="30.0" height="3.2" style="fill:var(--accent);stroke:none"/>
  <text x="85.0" y="211.8" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,06</text>
  <text x="80.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">янв</text>
  <rect x="116.0" y="216.6" width="8.0" height="3.4" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="126.0" y="217.7" width="30.0" height="2.3" style="fill:var(--accent);stroke:none"/>
  <text x="141.0" y="212.7" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,04</text>
  <text x="136.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">фев</text>
  <rect x="172.0" y="216.4" width="8.0" height="3.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="182.0" y="217.8" width="30.0" height="2.2" style="fill:var(--accent);stroke:none"/>
  <text x="197.0" y="212.8" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,04</text>
  <text x="192.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">мар</text>
  <rect x="228.0" y="217.9" width="8.0" height="2.1" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="238.0" y="52.9" width="30.0" height="167.1" style="fill:var(--accent);stroke:none"/>
  <text x="253.0" y="47.9" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">3,14</text>
  <text x="248.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">апр</text>
  <rect x="284.0" y="217.0" width="8.0" height="3.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="294.0" y="180.4" width="30.0" height="39.6" style="fill:var(--accent);stroke:none"/>
  <text x="309.0" y="175.4" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,74</text>
  <text x="304.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">май</text>
  <rect x="340.0" y="216.8" width="8.0" height="3.2" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="350.0" y="154.2" width="30.0" height="65.8" style="fill:var(--accent);stroke:none"/>
  <text x="365.0" y="149.2" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">1,24</text>
  <text x="360.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">июн</text>
  <rect x="396.0" y="215.8" width="8.0" height="4.2" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="406.0" y="184.5" width="30.0" height="35.5" style="fill:var(--accent);stroke:none"/>
  <text x="421.0" y="179.5" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,67</text>
  <text x="416.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">июл</text>
  <rect x="452.0" y="216.7" width="8.0" height="3.3" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="462.0" y="176.1" width="30.0" height="43.9" style="fill:var(--accent);stroke:none"/>
  <text x="477.0" y="171.1" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,83</text>
  <text x="472.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">авг</text>
  <rect x="508.0" y="217.4" width="8.0" height="2.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="518.0" y="157.2" width="30.0" height="62.8" style="fill:var(--accent);stroke:none"/>
  <text x="533.0" y="152.2" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">1,18</text>
  <text x="528.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">сен</text>
  <rect x="564.0" y="216.5" width="8.0" height="3.5" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="574.0" y="150.0" width="30.0" height="70.0" style="fill:var(--accent);stroke:none"/>
  <text x="589.0" y="145.0" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">1,32</text>
  <text x="584.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">окт</text>
  <rect x="620.0" y="216.1" width="8.0" height="3.9" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="630.0" y="182.6" width="30.0" height="37.4" style="fill:var(--accent);stroke:none"/>
  <text x="645.0" y="177.6" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,70</text>
  <text x="640.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">ноя</text>
  <text x="10.0" y="16.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">репозитории с агентом в имени, % всех звёзд</text>
  <rect x="52.0" y="252.0" width="12.0" height="12.0" style="fill:var(--accent);stroke:none"/>
  <text x="70.0" y="262.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">2023</text>
  <rect x="382.0" y="252.0" width="12.0" height="12.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="400.0" y="262.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">2022</text>
</svg>
<figcaption>WatchEvent, 4 часа в месяц. Тонкий столбец это те же часы 2022 года. Больше половины апрельской доли пришлось на один репозиторий.</figcaption>
</figure>

В 2022 году репозитории с агентом в имени получили 191 звезду из 298 485, то есть 0,06%. Я посмотрел, кто это. Первый `mack-a/v2ray-agent`, скрипт, который ставит прокси. Дальше идут `sonic-agent` для тестирования телефонов и Unity ML-Agents. Слово было занято другими вещами задолго до LLM.

С января по март 2023 года ничего не меняется, 58 звёзд за 12 часов. С апреля по ноябрь это 3 257 звёзд за 32 часа. В пересчёте на час это рост с 4,8 до 101,8 звезды.

Апрель это 3,14% всех звёзд, так что мои "несколько процентов" сбылись. Ноябрь 0,70%, тоже как ожидалось. Но я представлял это всплеском, который гаснет. Эта картинка неверна. С мая по ноябрь доля держится между 0,67% и 1,32% и раз в несколько месяцев её держат другие проекты. В июне это `gpt-engineer` с 372 звёздами из 510. В сентябре первыми идут Open Interpreter и ChatDev, в октябре `gpt-pilot` и `microsoft/autogen`.

`Auto-GPT` попал в мою таблицу звёзд 3 раза и мне пришлось посмотреть дважды, чтобы понять почему. Событие хранит имя, которое было у репозитория в тот момент. Этот начинался как `Torantulino/Auto-GPT` с 624 звёздами. Потом он `Significant-Gravitas/Auto-GPT` с 227 и затем `Significant-Gravitas/AutoGPT` с 34, вместе больше четверти всех 3 315. Если смотреть только на имя, кажется, что первый бросили в апреле.

Звёзды сосредоточены у немногих. Звезду получили 286 имён, 174 из них ровно одну. У первой десятки 68% звёзд.

## Новые репозитории

Новых репозиториев с упоминанием LLM в часах 2022 года было 46, в часах 2023-го 1 217. Общее число почти то же, 288 108 и 287 076, так что это примерно в 27 раз больше. Если много раз заново выбрать часы случайно, 95-процентный интервал выходит от 19 до 40, так что оценка грубая, но скачок не заметить нельзя. Последний из моих часов 2022 года приходится на 27 ноября, за несколько дней до выхода ChatGPT. И 46 за 2022 год посчитаны щедро: регулярка взяла ещё и код по модифицированной гравитации под названием `mgpt`, так что настоящий скачок если и отличается, то в большую сторону.

Репозиториев со словом "agent" стало 88 вместо 61. Отношение 1,45, интервал от 1,04 до 2,08. Я ждал больше чем в 2 раза. Моя двойка еле попадает в интервал. Если брать только репозитории с описанием, как в моей прошлой статье, отношение то же, 1,45, а у LLM рост в 21 раз.

<figure class="fig">
<svg viewBox="0 0 680 276" role="img" aria-label="Доля новых репозиториев по месяцам 2023 года. С LLM в имени или описании: янв 0,24, фев 0,37, мар 0,63, апр 0,64, май 0,56, июн 0,45, июл 0,46, авг 0,41, сен 0,26, окт 0,33, ноя 0,33. Слово agent в любом смысле держится между 0,02 и 0,05 процента.">
  <line x1="52" y1="220.0" x2="668" y2="220.0" class="f-plain"/>
  <text x="44.0" y="224.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0,0</text>
  <line x1="52" y1="173.5" x2="668" y2="173.5" class="f-plain"/>
  <text x="44.0" y="177.5" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0,2</text>
  <line x1="52" y1="127.0" x2="668" y2="127.0" class="f-plain"/>
  <text x="44.0" y="131.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0,4</text>
  <line x1="52" y1="80.5" x2="668" y2="80.5" class="f-plain"/>
  <text x="44.0" y="84.5" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0,6</text>
  <line x1="52" y1="34.0" x2="668" y2="34.0" class="f-plain"/>
  <text x="44.0" y="38.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0,8</text>
  <rect x="60.0" y="213.3" width="8.0" height="6.7" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="70.0" y="164.1" width="30.0" height="55.9" style="fill:var(--accent);stroke:none"/>
  <text x="85.0" y="159.1" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,24</text>
  <text x="80.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">янв</text>
  <rect x="116.0" y="216.1" width="8.0" height="3.9" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="126.0" y="134.8" width="30.0" height="85.2" style="fill:var(--accent);stroke:none"/>
  <text x="141.0" y="129.8" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,37</text>
  <text x="136.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">фев</text>
  <rect x="172.0" y="214.6" width="8.0" height="5.4" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="182.0" y="72.8" width="30.0" height="147.2" style="fill:var(--accent);stroke:none"/>
  <text x="197.0" y="67.8" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,63</text>
  <text x="192.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">мар</text>
  <rect x="228.0" y="213.1" width="8.0" height="6.9" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="238.0" y="72.0" width="30.0" height="148.0" style="fill:var(--accent);stroke:none"/>
  <text x="253.0" y="67.0" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,64</text>
  <text x="248.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">апр</text>
  <rect x="284.0" y="212.1" width="8.0" height="7.9" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="294.0" y="89.3" width="30.0" height="130.7" style="fill:var(--accent);stroke:none"/>
  <text x="309.0" y="84.3" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,56</text>
  <text x="304.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">май</text>
  <rect x="340.0" y="215.6" width="8.0" height="4.4" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="350.0" y="114.9" width="30.0" height="105.1" style="fill:var(--accent);stroke:none"/>
  <text x="365.0" y="109.9" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,45</text>
  <text x="360.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">июн</text>
  <rect x="396.0" y="208.1" width="8.0" height="11.9" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="406.0" y="114.2" width="30.0" height="105.8" style="fill:var(--accent);stroke:none"/>
  <text x="421.0" y="109.2" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,46</text>
  <text x="416.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">июл</text>
  <rect x="452.0" y="214.0" width="8.0" height="6.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="462.0" y="124.9" width="30.0" height="95.1" style="fill:var(--accent);stroke:none"/>
  <text x="477.0" y="119.9" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,41</text>
  <text x="472.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">авг</text>
  <rect x="508.0" y="212.2" width="8.0" height="7.8" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="518.0" y="158.7" width="30.0" height="61.3" style="fill:var(--accent);stroke:none"/>
  <text x="533.0" y="153.7" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,26</text>
  <text x="528.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">сен</text>
  <rect x="564.0" y="210.8" width="8.0" height="9.2" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="574.0" y="143.4" width="30.0" height="76.6" style="fill:var(--accent);stroke:none"/>
  <text x="589.0" y="138.4" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,33</text>
  <text x="584.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">окт</text>
  <rect x="620.0" y="211.2" width="8.0" height="8.8" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="630.0" y="143.4" width="30.0" height="76.6" style="fill:var(--accent);stroke:none"/>
  <text x="645.0" y="138.4" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,33</text>
  <text x="640.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">ноя</text>
  <text x="10.0" y="16.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">% новых репозиториев</text>
  <rect x="52.0" y="252.0" width="12.0" height="12.0" style="fill:var(--accent);stroke:none"/>
  <text x="70.0" y="262.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">LLM в имени или описании</text>
  <rect x="382.0" y="252.0" width="12.0" height="12.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="400.0" y="262.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">слово agent в любом смысле</text>
</svg>
<figcaption>CreateEvent, 4 часа в месяц 2023 года. Тонкие столбцы нарисованы в том же масштабе.</figcaption>
</figure>

Потом я просмотрел все 88 вручную. Там есть игрок в Pacman, сайт агента по недвижимости, тестовый сайт для агентов сборки Azure DevOps, персонажи Valorant и биометрические удостоверения для госслужащих Киншасы. Со словами про LLM или с именем известного проекта их 12. У 7 из этих 12 имя чужого проекта, вроде `autogpt-scripts` или `gpt-engineer-deploy`. Если быть щедрым до предела и добавить всё, что похоже на агента на LLM, но так себя не называет, получится 22. В обоих случаях это меньше одного на 10 000 новых репозиториев.

<figure class="fig">
<svg viewBox="0 0 680 238" role="img" aria-label="Что упоминают 1 217 новых репозиториев про LLM за 2023 год: chatgpt 539, openai 172, bot 104, langchain 62, clone 36, llama 26, assistant 18, plugin, extension 18, agent 12.">
  <text x="168.0" y="27.0" text-anchor="end" class="f-mono f-ink" style="font-size:12px">chatgpt</text>
  <rect x="178.0" y="14.0" width="395.3" height="17.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="581.3" y="27.0" text-anchor="start" class="f-mono f-ink" style="font-size:12px">539</text>
  <text x="168.0" y="51.0" text-anchor="end" class="f-mono f-ink" style="font-size:12px">openai</text>
  <rect x="178.0" y="38.0" width="126.1" height="17.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="312.1" y="51.0" text-anchor="start" class="f-mono f-ink" style="font-size:12px">172</text>
  <text x="168.0" y="75.0" text-anchor="end" class="f-mono f-ink" style="font-size:12px">bot</text>
  <rect x="178.0" y="62.0" width="76.3" height="17.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="262.3" y="75.0" text-anchor="start" class="f-mono f-ink" style="font-size:12px">104</text>
  <text x="168.0" y="99.0" text-anchor="end" class="f-mono f-ink" style="font-size:12px">langchain</text>
  <rect x="178.0" y="86.0" width="45.5" height="17.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="231.5" y="99.0" text-anchor="start" class="f-mono f-ink" style="font-size:12px">62</text>
  <text x="168.0" y="123.0" text-anchor="end" class="f-mono f-ink" style="font-size:12px">clone</text>
  <rect x="178.0" y="110.0" width="26.4" height="17.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="212.4" y="123.0" text-anchor="start" class="f-mono f-ink" style="font-size:12px">36</text>
  <text x="168.0" y="147.0" text-anchor="end" class="f-mono f-ink" style="font-size:12px">llama</text>
  <rect x="178.0" y="134.0" width="19.1" height="17.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="205.1" y="147.0" text-anchor="start" class="f-mono f-ink" style="font-size:12px">26</text>
  <text x="168.0" y="171.0" text-anchor="end" class="f-mono f-ink" style="font-size:12px">assistant</text>
  <rect x="178.0" y="158.0" width="13.2" height="17.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="199.2" y="171.0" text-anchor="start" class="f-mono f-ink" style="font-size:12px">18</text>
  <text x="168.0" y="195.0" text-anchor="end" class="f-mono f-ink" style="font-size:12px">plugin, extension</text>
  <rect x="178.0" y="182.0" width="13.2" height="17.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="199.2" y="195.0" text-anchor="start" class="f-mono f-ink" style="font-size:12px">18</text>
  <text x="168.0" y="219.0" text-anchor="end" class="f-mono f-ink" style="font-size:12px">agent</text>
  <rect x="178.0" y="206.0" width="8.8" height="17.0" style="fill:var(--accent);stroke:none"/>
  <text x="194.8" y="219.0" text-anchor="start" class="f-mono f-ink" style="font-size:12px">12</text>
</svg>
<figcaption>Один репозиторий может попасть в несколько строк. Последняя строка это пересечение группы LLM с меткой агента.</figcaption>
</figure>

Самая большая группа из 1 217 репозиториев про LLM это ChatGPT: 539 называют его прямо, 104 это какой-нибудь бот. Агентов 12, меньше, чем репозиториев с LangChain, которых 62. И доля репозиториев про LLM весной была выше, чем сейчас: 0,61% с марта по май и 0,31% с сентября по ноябрь.

## Где те, кто строит

Может быть, люди не создают новый репозиторий, а форкают агентный проект. Форк это отдельное событие, его я не считал, поэтому заново прошёл 8 часов выборки, все часы апреля и октября. В апреле 234 из 10 347 форков были форками агентных проектов, 2,26%. В октябре 54 из 7 716, 0,70%. Новых агентов на LLM в этих 8 часах 5, один из них пограничный.

Так что я описал бы 2023 год другими словами. Небольшое число агентных проектов собрало много звёзд и форков. Новые репозитории про LLM чаще всего про ChatGPT, по крайней мере судя по именам. Собственный отчёт GitHub, Octoverse, вышедший в ноябре, считает проекты генеративного ИИ по темам репозитория, которые владелец должен проставить сам. У них рост на 248% за год. Я считаю слова в момент создания. Числа несравнимы, но и там и здесь речь о генеративном ИИ вообще, а не об агентах. Агентов я там тоже не нашёл, разве что `Auto-GPT` упомянут среди проектов, где резко выросло число людей, впервые сделавших вклад в открытый код.

## Чего я не проверял

- 44 часа в год это маленькая выборка. Месяц это 4 часа и один горячий час запуска его сдвигает. 293 из 510 звёзд агентов в июне пришлись на один час.
- У 70% новых репозиториев нет описания, так что проект под названием `demo` для меня невидим, что бы он ни делал.
- Слова на других языках и агенты, которые называют себя ассистентом или копилотом.
- Звёзды проектов, у которых в имени нет подсказки. Список проектов я составил в декабре, так что он уже знает, какие проекты стали знаменитыми.
- Приватные репозитории, где компания может строить своих агентов.

Не знаю, переедут ли агенты в новые репозитории позже. Через год запущу тот же скрипт, посмотрим.
