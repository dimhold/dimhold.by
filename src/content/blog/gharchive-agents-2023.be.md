---
title: "За 44 гадзіны падзей GitHub год агентаў гэта 12 новых рэпазіторыяў з 287 076"
description: "Я прачытаў патокам 44 гадзіны GH Archive з 2023 года і тыя самыя гадзіны 2022-га і палічыў новыя рэпазіторыі і зоркі, дзе згадваюцца агенты або LLM. Новых рэпазіторыяў са словамі пра LLM стала прыкладна ў 27 разоў больш, са словам agent толькі ў 1,45 раза, а агентаў на LLM сярод 287 076 новых рэпазіторыяў усяго 12. Хваля агентаў бачная ў зорках: 3,14% усіх зорак у красавіку і ад 0,67% да 1,32% з мая па лістапад."
date: 2023-12-09
lang: be
translationKey: gharchive-agents-2023
tags: ["agents", "llm", "open-data"]
---

У гадзіну, якая пачынаецца ў 17:00 UTC 14 красавіка 2023 года, людзі на GitHub паставілі 8 842 зоркі. 353 з іх дасталіся `Torantulino/Auto-GPT`, гэта значыць кожная 25-я зорка на ўсім сайце пайшла аднаму рэпазіторыю. За тую самую гадзіну было створана 7 633 рэпазіторыі. У 4 з іх у імені або апісанні ёсць слова "agent" або імя агентнага праекта. Адзін называецца `git-agent`, другі гуляе ў настольную гульню Breakthrough. Астатнія 2 называюцца `Auto-GPT` і `agentGPT`, належаць незнаёмым мне людзям і не маюць апісання.

Я не раз паўтараў, што 2023 гэта год агентаў. Ліку за гэтым не было, была толькі мая стужка, дзе кожны тыдзень хтосьці паказвае новага. Год таму я [рабіў падобную праверку](https://dimhold.by/be/blog/github-archive-ai-repos/) для рэпазіторыяў пра ШІ. Тады зоркі і новыя рэпазіторыі казалі рознае. Таму я пайшоў у той самы архіў з новым словам.

## Як я лічыў

GH Archive запісвае публічныя падзеі GitHub, адзін сціснуты файл на гадзіну. Я ўзяў выбарку з фіксаваным зернем. На кожны месяц са студзеня па лістапад прыпадае 4 гадзіны, па адной з кожнай чвэрці сутак UTC. Дзень выпадковы, ад 1 да 28. Тыя самыя гадзіны ўзятыя ў 2022 годзе. Гэта 88 гадзін і 55 ГБ JSON пасля распакоўкі за абодва гады. `curl` і скрыпт на Python 3.11 чыталі яго патокам, сыры JSON на дыск не запісваўся.

Новы рэпазіторый гэта `CreateEvent` з `ref_type`, роўным `repository`. У падзеі ёсць імя і апісанне на момант стварэння. Зорка гэта `WatchEvent` і ў ім ёсць толькі імя. Зразумець па ім, пра што рэпазіторый, нельга.

Меткі я запісаў да першага падліку:

- Агент: слова agent, agents або agentic у імені або апісанні. Плюс спіс вядомых праектаў накшталт BabyAGI, MetaGPT або GPT Engineer, бо ў іх імёнах гэтага слова часта няма.
- LLM: GPT, ChatGPT, OpenAI акрамя Gym, LangChain, LLaMA, Claude, LLM і яшчэ некалькі.

Яшчэ я запісаў, чаго чакаю. Згадкі LLM вырастуць больш чым у 5 разоў. Рэпазіторыяў са словам "agent" стане больш чым удвая. У красавіку агенты возьмуць некалькі працэнтаў усіх зорак, а да лістапада менш за палову ад гэтага.

## Зоркі

<figure class="fig">
<svg viewBox="0 0 680 276" role="img" aria-label="Доля ўсіх зорак выбаркі ў рэпазіторыяў з агентам у імені па месяцах. У 2022 годзе ад 0,04 да 0,09 працэнта. 2023 год: сту 0,06, лют 0,04, сак 0,04, кра 3,14, тра 0,74, чэр 1,24, ліп 0,67, жні 0,83, вер 1,18, кас 1,32, ліс 0,70.">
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
  <text x="80.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">сту</text>
  <rect x="116.0" y="216.6" width="8.0" height="3.4" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="126.0" y="217.7" width="30.0" height="2.3" style="fill:var(--accent);stroke:none"/>
  <text x="141.0" y="212.7" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,04</text>
  <text x="136.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">лют</text>
  <rect x="172.0" y="216.4" width="8.0" height="3.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="182.0" y="217.8" width="30.0" height="2.2" style="fill:var(--accent);stroke:none"/>
  <text x="197.0" y="212.8" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,04</text>
  <text x="192.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">сак</text>
  <rect x="228.0" y="217.9" width="8.0" height="2.1" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="238.0" y="52.9" width="30.0" height="167.1" style="fill:var(--accent);stroke:none"/>
  <text x="253.0" y="47.9" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">3,14</text>
  <text x="248.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">кра</text>
  <rect x="284.0" y="217.0" width="8.0" height="3.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="294.0" y="180.4" width="30.0" height="39.6" style="fill:var(--accent);stroke:none"/>
  <text x="309.0" y="175.4" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,74</text>
  <text x="304.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">тра</text>
  <rect x="340.0" y="216.8" width="8.0" height="3.2" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="350.0" y="154.2" width="30.0" height="65.8" style="fill:var(--accent);stroke:none"/>
  <text x="365.0" y="149.2" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">1,24</text>
  <text x="360.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">чэр</text>
  <rect x="396.0" y="215.8" width="8.0" height="4.2" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="406.0" y="184.5" width="30.0" height="35.5" style="fill:var(--accent);stroke:none"/>
  <text x="421.0" y="179.5" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,67</text>
  <text x="416.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">ліп</text>
  <rect x="452.0" y="216.7" width="8.0" height="3.3" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="462.0" y="176.1" width="30.0" height="43.9" style="fill:var(--accent);stroke:none"/>
  <text x="477.0" y="171.1" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,83</text>
  <text x="472.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">жні</text>
  <rect x="508.0" y="217.4" width="8.0" height="2.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="518.0" y="157.2" width="30.0" height="62.8" style="fill:var(--accent);stroke:none"/>
  <text x="533.0" y="152.2" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">1,18</text>
  <text x="528.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">вер</text>
  <rect x="564.0" y="216.5" width="8.0" height="3.5" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="574.0" y="150.0" width="30.0" height="70.0" style="fill:var(--accent);stroke:none"/>
  <text x="589.0" y="145.0" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">1,32</text>
  <text x="584.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">кас</text>
  <rect x="620.0" y="216.1" width="8.0" height="3.9" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="630.0" y="182.6" width="30.0" height="37.4" style="fill:var(--accent);stroke:none"/>
  <text x="645.0" y="177.6" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,70</text>
  <text x="640.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">ліс</text>
  <text x="10.0" y="16.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">рэпазіторыі з агентам у імені, % усіх зорак</text>
  <rect x="52.0" y="252.0" width="12.0" height="12.0" style="fill:var(--accent);stroke:none"/>
  <text x="70.0" y="262.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">2023</text>
  <rect x="382.0" y="252.0" width="12.0" height="12.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="400.0" y="262.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">2022</text>
</svg>
<figcaption>WatchEvent, 4 гадзіны на месяц. Тонкі слупок гэта тыя самыя гадзіны 2022 года. Больш за палову красавіка забраў адзін рэпазіторый.</figcaption>
</figure>

У 2022 годзе рэпазіторыі з агентам у імені атрымалі 191 зорку з 298 485, гэта значыць 0,06%. Я паглядзеў, хто гэта. Першы `mack-a/v2ray-agent`, скрыпт, які ставіць проксі. Далей ідуць `sonic-agent` для тэставання тэлефонаў і Unity ML-Agents. Слова было занятае іншымі рэчамі задоўга да LLM.

Са студзеня па сакавік 2023 года нічога не мяняецца, 58 зорак за 12 гадзін. З красавіка па лістапад гэта 3 257 зорак за 32 гадзіны. У пераліку на гадзіну гэта рост з 4,8 да 101,8 зоркі.

Красавік гэта 3,14% усіх зорак, так што мае "некалькі працэнтаў" спраўдзіліся. Лістапад 0,70%, таксама як чакалася. Але я ўяўляў гэта ўсплёскам, які згасае і гэтая карціна няправільная. З мая па лістапад доля трымаецца паміж 0,67% і 1,32% і раз на некалькі месяцаў яе трымаюць іншыя праекты. У чэрвені гэта `gpt-engineer` з 372 зоркамі з 510. У верасні першымі ідуць Open Interpreter і ChatDev, у кастрычніку `gpt-pilot` і `microsoft/autogen`.

`Auto-GPT` трапіў у маю табліцу зорак 3 разы і мне давялося паглядзець двойчы, каб зразумець чаму. Падзея захоўвае імя, якое было ў рэпазіторыя ў той момант. Гэты пачынаўся як `Torantulino/Auto-GPT` з 624 зоркамі. Потым ён `Significant-Gravitas/Auto-GPT` з 227 і затым `Significant-Gravitas/AutoGPT` з 34, разам больш за чвэрць усіх 3 315. Калі глядзець толькі на імя, здаецца, што першы кінулі ў красавіку.

Амаль усё сабралі некалькі першых. Зорку атрымалі 286 імёнаў, 174 з іх роўна адну. У першых 10 імёнаў 68% зорак.

## Новыя рэпазіторыі

Новых рэпазіторыяў са згадкай LLM у гадзінах 2022 года было 46, у гадзінах 2023-га 1 217. Агульная колькасць амаль тая самая, 288 108 і 287 076, так што гэта прыкладна ў 27 разоў больш. Калі шмат разоў паўтарыць выпадковы выбар гадзін, 95-працэнтны інтэрвал выходзіць ад 19 да 40, так што ацэнка грубая, але скачок не заўважыць немагчыма. Апошняя з маіх гадзін 2022 года прыпадае на 27 лістапада, за некалькі дзён да выхаду ChatGPT. І 46 за 2022 год палічаны шчодра: рэгулярны выраз узяў яшчэ і код для мадыфікаванай гравітацыі пад назвай `mgpt`, так што сапраўдны скачок калі і адрозніваецца, то ў большы бок.

Рэпазіторыяў са словам "agent" стала 88 замест 61. Суадносіны 1,45, інтэрвал ад 1,04 да 2,08. Я чакаў больш чым у 2 разы. Мая двойка ледзь трапляе ў інтэрвал. Калі браць толькі рэпазіторыі з апісаннем, як у маім мінулым артыкуле, суадносіны тыя самыя 1,45, а ў LLM рост у 21 раз.

<figure class="fig">
<svg viewBox="0 0 680 276" role="img" aria-label="Доля новых рэпазіторыяў па месяцах 2023 года. З LLM у імені або апісанні: сту 0,24, лют 0,37, сак 0,63, кра 0,64, тра 0,56, чэр 0,45, ліп 0,46, жні 0,41, вер 0,26, кас 0,33, ліс 0,33. Слова agent у любым сэнсе трымаецца паміж 0,02 і 0,05 працэнта.">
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
  <text x="80.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">сту</text>
  <rect x="116.0" y="216.1" width="8.0" height="3.9" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="126.0" y="134.8" width="30.0" height="85.2" style="fill:var(--accent);stroke:none"/>
  <text x="141.0" y="129.8" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,37</text>
  <text x="136.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">лют</text>
  <rect x="172.0" y="214.6" width="8.0" height="5.4" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="182.0" y="72.8" width="30.0" height="147.2" style="fill:var(--accent);stroke:none"/>
  <text x="197.0" y="67.8" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,63</text>
  <text x="192.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">сак</text>
  <rect x="228.0" y="213.1" width="8.0" height="6.9" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="238.0" y="72.0" width="30.0" height="148.0" style="fill:var(--accent);stroke:none"/>
  <text x="253.0" y="67.0" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,64</text>
  <text x="248.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">кра</text>
  <rect x="284.0" y="212.1" width="8.0" height="7.9" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="294.0" y="89.3" width="30.0" height="130.7" style="fill:var(--accent);stroke:none"/>
  <text x="309.0" y="84.3" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,56</text>
  <text x="304.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">тра</text>
  <rect x="340.0" y="215.6" width="8.0" height="4.4" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="350.0" y="114.9" width="30.0" height="105.1" style="fill:var(--accent);stroke:none"/>
  <text x="365.0" y="109.9" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,45</text>
  <text x="360.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">чэр</text>
  <rect x="396.0" y="208.1" width="8.0" height="11.9" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="406.0" y="114.2" width="30.0" height="105.8" style="fill:var(--accent);stroke:none"/>
  <text x="421.0" y="109.2" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,46</text>
  <text x="416.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">ліп</text>
  <rect x="452.0" y="214.0" width="8.0" height="6.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="462.0" y="124.9" width="30.0" height="95.1" style="fill:var(--accent);stroke:none"/>
  <text x="477.0" y="119.9" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,41</text>
  <text x="472.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">жні</text>
  <rect x="508.0" y="212.2" width="8.0" height="7.8" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="518.0" y="158.7" width="30.0" height="61.3" style="fill:var(--accent);stroke:none"/>
  <text x="533.0" y="153.7" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,26</text>
  <text x="528.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">вер</text>
  <rect x="564.0" y="210.8" width="8.0" height="9.2" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="574.0" y="143.4" width="30.0" height="76.6" style="fill:var(--accent);stroke:none"/>
  <text x="589.0" y="138.4" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,33</text>
  <text x="584.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">кас</text>
  <rect x="620.0" y="211.2" width="8.0" height="8.8" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="630.0" y="143.4" width="30.0" height="76.6" style="fill:var(--accent);stroke:none"/>
  <text x="645.0" y="138.4" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0,33</text>
  <text x="640.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">ліс</text>
  <text x="10.0" y="16.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">% новых рэпазіторыяў</text>
  <rect x="52.0" y="252.0" width="12.0" height="12.0" style="fill:var(--accent);stroke:none"/>
  <text x="70.0" y="262.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">LLM у імені або апісанні</text>
  <rect x="382.0" y="252.0" width="12.0" height="12.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="400.0" y="262.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">слова agent у любым сэнсе</text>
</svg>
<figcaption>CreateEvent, 4 гадзіны на месяц 2023 года. Тонкія слупкі намаляваны ў тым самым маштабе.</figcaption>
</figure>

Потым я праглядзеў усе 88 уручную. Там ёсць гулец у Pacman, сайт рыэлтара, тэставы сайт для агентаў зборкі Azure DevOps, персанажы Valorant і біяметрычныя пасведчанні для дзяржслужачых Кіншасы. Са словамі пра LLM або з імем вядомага праекта іх 12. У 7 з гэтых 12 імя чужога праекта, накшталт `autogpt-scripts` або `gpt-engineer-deploy`. Калі быць шчодрым да мяжы і дадаць усё, што падобна на агента на LLM, але так сябе не называе, атрымаецца 22. У абодвух выпадках гэта менш за адзін на 10 000 новых рэпазіторыяў.

<figure class="fig">
<svg viewBox="0 0 680 238" role="img" aria-label="Што згадваюць 1 217 новых рэпазіторыяў 2023 года пра LLM: chatgpt 539, openai 172, bot 104, langchain 62, clone 36, llama 26, assistant 18, plugin, extension 18, agent 12.">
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
<figcaption>Адзін рэпазіторый можа трапіць у некалькі радкоў. Апошні радок гэта перасячэнне групы LLM з меткай агента.</figcaption>
</figure>

Самая вялікая група з 1 217 рэпазіторыяў пра LLM гэта ChatGPT: 539 называюць яго наўпрост, 104 гэта нейкі бот. Агентаў 12, менш, чым рэпазіторыяў з LangChain, якіх 62. І доля рэпазіторыяў пра LLM вясной была вышэйшая, чым цяпер: 0,61% з сакавіка па май і 0,31% з верасня па лістапад.

## Дзе тыя, хто будуе

Можа быць, людзі не ствараюць новы рэпазіторый, а форкаюць агентны праект. Форк гэта асобная падзея, яе я не лічыў, таму нанава прайшоў 8 гадзін выбаркі, усе гадзіны красавіка і кастрычніка. У красавіку 234 з 10 347 форкаў былі форкамі агентных праектаў, 2,26%. У кастрычніку 54 з 7 716, 0,70%. Новых агентаў на LLM у гэтых 8 гадзінах 5, адзін з іх памежны.

Так што я апісаў бы 2023 год іншымі словамі. Невялікая колькасць агентных праектаў сабрала шмат зорак і форкаў. Новыя рэпазіторыі пра LLM часцей за ўсё пра ChatGPT, прынамсі калі меркаваць па імёнах. Уласная справаздача GitHub, Octoverse, што выйшла ў лістападзе, лічыць праекты генератыўнага ШІ па тэмах рэпазіторыя, якія ўладальнік павінен паставіць сам. У іх рост на 248% за год. Я лічу словы ў момант стварэння. Лічбы непараўнальныя, але і там і тут гаворка пра генератыўны ШІ наогул, а не пра агентаў. Агентаў я там таксама не знайшоў, хіба што `Auto-GPT` згаданы сярод праектаў, дзе рэзка вырасла колькасць людзей, якія ўпершыню зрабілі ўнёсак у адкрыты код.

## Чаго я не правяраў

- 44 гадзіны на год гэта малая выбарка. Месяц гэта 4 гадзіны і адна гарачая гадзіна запуску яго зрушвае. 293 з 510 зорак агентаў у чэрвені прыпалі на адну гадзіну.
- У 70% новых рэпазіторыяў няма апісання, так што праект пад назвай `demo` для мяне нябачны, што б ён ні рабіў.
- Словы на іншых мовах і агенты, якія называюць сябе асістэнтам або капілотам.
- Зоркі праектаў, у якіх у імені няма падказкі. Спіс праектаў я склаў у снежні, так што ён ужо ведае, якія праекты сталі вядомымі.
- Прыватныя рэпазіторыі, дзе кампанія можа будаваць сваіх агентаў.

Не ведаю, ці пераедуць агенты ў новыя рэпазіторыі пазней. Праз год запушчу той самы скрыпт, паглядзім.
