---
title: "Пятнічныя каміты адкатваюць прыкладна гэтак жа часта, але 24% дрэнных пятнічных жывуць даўжэй за 48 гадзін"
description: "Я прывязаў адкаты ў 16 адкрытых рэпазіторыях да дня, калі зыходная змена трапіла ў галіну. Пятнічныя адкатваюць прыкладна гэтак жа часта, як астатнія, але з адкочаных за 7 дзён 23,7% пятнічных праседзелі даўжэй за 48 гадзін, а ад панядзелка да чацвярга такіх 9,8%."
date: 2016-06-05
lang: be
translationKey: friday-deploys
tags: ["git", "open-data", "statistics"]
---

`h24 [0.91, 0.834, 0.989]`. Гэта першы інтэрвал у маім файле з вынікамі і паводле яго пятніца самы бяспечны працоўны дзень, каб уліваць змены. У пятнічнай змены шанцы трапіць пад адкат у першыя 24 гадзіны на 9% ніжэйшыя, чым ва ўлітай з панядзелка па чацвер. Увесь інтэрвал ніжэйшы за адзінку. Хацелася б паказаць гэты радок кожнаму, хто кажа "у пятніцу не дэплоім". Але ён падманвае. Наколькі моцна, я ўбачыў толькі тады, калі паглядзеў на акно ў 7 дзён.

Правіла пра пятніцу я трымаюся гадамі і ні разу не спытаў, адкуль яно ўзялося. Гучыць слушна. За ім ёсць і навука. Слівэрскі з суаўтарамі пісалі пра гэта ў 2005 годзе, адзін з іх артыкулаў так і называецца: "Don't Program on Fridays!". Яны прывязвалі да дня тыдня змены, пасля якіх у Eclipse і Mozilla давялося нешта выпраўляць. У 2011 годзе Эёлфсан з суаўтарамі зрабіў падобны разбор на матэрыяле Linux і PostgreSQL і выявіў, што ўплыў дня залежыць ад праекта. І тыя, і другія лічаць памылкі. Мне хацелася чагосьці бліжэйшага да няўдалага дэплою, таму я лічыў адкаты.

## Што я лічыў

Адкрытага журнала дэплояў у прадакшн я не ведаю. Бліжэй за ўсё аказалася асноўная галіна рэпазіторыя. Я ўзяў 21 вялікі адкрыты рэпазіторый і чытаў толькі гісторыю камітаў. 4 з іх гэта інфраструктура, дзе, наколькі я ведаю, зліць змену амаль тое самае, што выкаціць: код Puppet і канфігурацыя MediaWiki ў Вікімедыі, а яшчэ 2 рэпазіторыі з канфігурацыяй у OpenStack. Астатнія звычайныя праекты накшталт Chromium і Kubernetes.

Уліваннем лічу каміт на лініі першых бацькоў асноўнай галіны, з 1 чэрвеня 2014 па 4 мая 2016. Адкатам лічу каміт, загаловак якога пачынаецца з Revert або падобнага слова ці ў паведамленні якога ёсць "This reverts commit". Для кожнага адкату я шукаў арыгінал па хэшы, а калі не знаходзіў, то па загалоўку ў двукоссі. Калі знаходзіў, пазначаў арыгінал адкочаным у той дзень, калі ён трапіў у галіну. Самі адкаты ўліваннямі не лічацца.

Дзень арыгінала тут галоўнае. Адкат у панядзелак нічога не кажа пра панядзелак, ён, можа, карае пятніцу. Калі дзяліць адкаты на ўліванні таго ж дня, найгоршым выходзіць чацвер з 3,53 на сотню, у пятніцы 3,35. Паток публічных падзей GitHub ведае толькі дзень адкату і можа даць толькі такі лік, таму я яго не ўзяў.

Дзень тыдня бяру паводле гадзінніка самога камітэра. Правілы я запісаў да першай табліцы. Галоўнае акно 7 дзён. Пятніца параўноўваецца з днямі ад панядзелка да чацвярга ў межах кожнага праекта, адносінай шанцаў Мантэля і Хэнзэля. Інтэрвал дае бутстрэп па тыднях праектаў, 500 паўтораў. Калі верх інтэрвалу ніжэйшы за 1,25, я лічу, што страх не пацвердзіўся.

## Rails давялося прыбраць

У маёй першай табліцы быў Rails, але сёе-тое я недагледзеў. Для Rails знайшлося 1143 уліванні, усе пачынаючы з 31 снежня 2015 года. Хоць адно ўліванне было толькі ў 18,6% тыдняў. У Elasticsearch у маім акне не аказалася ніводнага. Спачатку я вінаваціў `git log --first-parent`, бо верыў, што гэта і ёсць гісторыя асноўнай галіны. У Rails вінаватай аказалася мая ўласная эканомія часу, у Ansible і React тое самае. Каб зэканоміць час, я рабіў неглыбокія клоны, якія пачынаюцца прыкладна з мая 2014 года. Калі зліццё прыносіць галіну, старэйшую за мяжу клона, git не захоўвае для гэтага зліцця ніякіх бацькоў. Лінія першых бацькоў Rails канчаецца на такім зліцці 31 снежня 2015 года. А вось у Elasticsearch сапраўды вінаваты `--first-parent`. Ад той вяршыні, што я ўзяў, яго лінія першых бацькоў сыходзіць у гісторыю ўлітага ў яго іншага праекта і да 2014 года так і не даходзіць.

Парог у 95% тыдняў я паставіў ужо пасля той табліцы і з выбаркі вылецелі 5 праектаў: Rails, Elasticsearch, Ansible, Angular і React. Тыдні па сапраўднай прычыне страціў толькі Angular, яго гісторыя ў маім акне проста пачынаецца пазней. Агульны вынік зрушыўся з 1,020 да 1,016.

Засталося 239 878 уліванняў. Скрыпт пазнаў 8764 адкаты, для 1222 з іх, гэта значыць для 14%, арыгінал не знайшоўся. За 7 дзён адкацілі 5883 уліванні.

## Чаму я не бяру акно ў 24 гадзіны

У тыповага пятнічнага каміта больш за палову наступных 24 гадзін прыпадае на суботу. Думаю, тых, хто нешта заўважыць, у гэты дзень менш, але гэтага я не правяраў. Дакладна вядома іншае: кароткае акно параўноўвае працоўны дзень пераважна з выхадным. У акне з 7 дзён кожны дзень тыдня трапляецца адзін раз, з якога б дня ні пачаць, таму галоўным я бяру яго.

<figure class="fig">
<svg viewBox="0 0 680 276" role="img" aria-label="Доля ўліванняў, якія потым адкацілі, па дні ўлівання з панядзелка па нядзелю, узважаная так, каб у кожнага дня быў аднолькавы склад праектаў. За 24 гадзіны: 2,04; 2,05; 2,09; 2,13; 1,90; 1,67; 1,06 працэнта. За 7 дзён: 2,49; 2,51; 2,59; 2,58; 2,59; 2,90; 1,70 працэнта.">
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
  <text x="180.7" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">аў</text>
  <rect x="232.3" y="98.6" width="34.0" height="121.4" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="269.3" y="69.7" width="34.0" height="150.3" style="fill:var(--accent);stroke:none"/>
  <text x="249.3" y="93.6" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">2,09</text>
  <text x="286.3" y="64.7" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">2,59</text>
  <text x="267.9" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">ср</text>
  <rect x="319.4" y="96.4" width="34.0" height="123.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="356.4" y="69.9" width="34.0" height="150.1" style="fill:var(--accent);stroke:none"/>
  <text x="336.4" y="91.4" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">2,13</text>
  <text x="373.4" y="64.9" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">2,58</text>
  <text x="355.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">чц</text>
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
  <text x="616.4" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">нд</text>
  <text x="10.0" y="16.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">% уліванняў, склад праектаў адзін</text>
  <rect x="50.0" y="252.0" width="12.0" height="12.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="68.0" y="262.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">адкочана за 24 гадз</text>
  <rect x="310.0" y="252.0" width="12.0" height="12.0" style="fill:var(--accent);stroke:none"/>
  <text x="328.0" y="262.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">адкочана за 7 дзён</text>
</svg>
<figcaption>Адны і тыя ж уліванні ў 2 вокнах. За 24 гадзіны пятніца ніжэйшая за дні ад панядзелка да чацвярга, за 7 дзён на іх узроўні. На выхадных уліванняў мала. Каля 67% уліванняў стаяць з +0000. Калі гэтыя камітэры сядзяць у Амерыцы, частка іх пятнічнага вечара лічыцца суботай.</figcaption>
</figure>

На 7 днях адносіна шанцаў 1,016, інтэрвал ад 0,951 да 1,087. За 30 дзён выйшла 1,014. У інфраструктуры 0,991, але ад 0,788 да 1,261, крыху вышэй за мой парог, таму паводле ўласнага правіла я не ведаю. Без Chromium атрымліваецца 1,071, ад 0,921 да 1,227. У 10 праектах з 16 пятніца выглядае горшай за астатнія дні, гэта амаль манета.

<figure class="fig">
<svg viewBox="0 0 680 262" role="img" aria-label="Адносіна шанцаў адкату, пятніца супраць дзён ад панядзелка да чацвярга, з 95-працэнтнымі інтэрваламі. усе, 24 гадзіны: 0,910 (0,834; 0,989). усе, 7 дзён: 1,016 (0,951; 1,087). усе, 30 дзён: 1,014 (0,949; 1,090). 7 дзён, UTC мінус 8 гадз: 1,039 (0,964; 1,114). інфраструктура, 7 дзён: 0,991 (0,788; 1,261). без Chromium, 7 дзён: 1,071 (0,921; 1,227). Chromium, 7 дзён: 0,991 (0,909; 1,077). свой гадзіннік, 7 дзён: 1,315 (1,051; 1,622).">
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
  <text x="188.0" y="36.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">усе, 24 гадзіны</text>
  <line x1="242.9" y1="32" x2="292.5" y2="32" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="267.2" cy="32" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="36.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0,91 (0,83; 0,99)</text>
  <text x="188.0" y="63.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">усе, 7 дзён</text>
  <line x1="280.3" y1="59" x2="323.8" y2="59" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="301.1" cy="59" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="63.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1,02 (0,95; 1,09)</text>
  <text x="188.0" y="90.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">усе, 30 дзён</text>
  <line x1="279.7" y1="86" x2="324.8" y2="86" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="300.5" cy="86" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="90.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1,01 (0,95; 1,09)</text>
  <text x="188.0" y="117.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">7 дзён, UTC мінус 8 гадз</text>
  <line x1="284.5" y1="113" x2="332.5" y2="113" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="308.5" cy="113" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="117.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1,04 (0,96; 1,11)</text>
  <text x="188.0" y="144.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">інфраструктура, 7 дзён</text>
  <line x1="228.2" y1="140" x2="379.5" y2="140" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="293.1" cy="140" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="144.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0,99 (0,79; 1,26)</text>
  <text x="188.0" y="171.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">без Chromium, 7 дзён</text>
  <line x1="270.7" y1="167" x2="368.6" y2="167" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="318.7" cy="167" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="171.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1,07 (0,92; 1,23)</text>
  <text x="188.0" y="198.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">Chromium, 7 дзён</text>
  <line x1="266.9" y1="194" x2="320.6" y2="194" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="293.1" cy="194" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="198.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0,99 (0,91; 1,08)</text>
  <text x="188.0" y="225.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">свой гадзіннік, 7 дзён</text>
  <line x1="312.3" y1="221" x2="495.0" y2="221" style="stroke:var(--muted);stroke-width:2"/>
  <circle cx="396.8" cy="221" r="4" style="fill:var(--muted);stroke:none"/>
  <text x="672.0" y="225.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1,31 (1,05; 1,62)</text>
</svg>
<figcaption>Пятніца супраць дзён ад панядзелка да чацвярга, адносіна шанцаў і 95-працэнтны інтэрвал. Правей за 1 значыць, што пятніца горшая. Апошні радок не планаваўся.</figcaption>
</figure>

## Дзе ўсё ж баліць

Потым я паглядзеў, колькі дрэнная змена сядзіць у галіне да адкату. Медыяна амаль такая самая, 4,4 гадзіны ў пятнічных супраць 4,0. А хвост іншы. З адкочаных за 7 дзён даўжэй за 48 гадзін пражылі 23,7% пятнічных (257 з 1083). Ад панядзелка да чацвярга гэта 9,8% (433 з 4421). У інфраструктуры 26,7% супраць 11,3%, праўда, пятнічных адкатаў там усяго 101.

<figure class="fig">
<svg viewBox="0 0 680 230" role="img" aria-label="Доля адкочаных змен, якія пражылі ў галіне даўжэй за 48 гадзін да адкату, па дні ўлівання: пн 8,3%; аў 9,3%; ср 9,9%; чц 11,2%; пт 23,7%; сб 33,2%; нд 9,5%.">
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
  <text x="180.7" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">аў</text>
  <rect x="242.3" y="154.3" width="51.1" height="45.7" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="267.9" y="148.3" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">9,9</text>
  <text x="267.9" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">ср</text>
  <rect x="329.4" y="148.4" width="51.1" height="51.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="355.0" y="142.4" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">11,2</text>
  <text x="355.0" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">чц</text>
  <rect x="416.6" y="90.7" width="51.1" height="109.3" style="fill:var(--accent);stroke:none"/>
  <text x="442.1" y="84.7" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">23,7</text>
  <text x="442.1" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">пт</text>
  <rect x="503.7" y="46.9" width="51.1" height="153.1" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="529.3" y="40.9" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">33,2</text>
  <text x="529.3" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">сб</text>
  <rect x="590.9" y="156.2" width="51.1" height="43.8" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="616.4" y="150.2" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">9,5</text>
  <text x="616.4" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">нд</text>
  <text x="10.0" y="16.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">% даўжэй за 48 гадз</text>
</svg>
<figcaption>Сярод змен, адкочаных за 7 дзён, доля тых, што пражылі ў галіне даўжэй за 48 гадзін. У суботы іх усяго 295, у нядзелі 84.</figcaption>
</figure>

Выходзіць, што ў пятніцу ламаюць прыкладна гэтак жа часта, але зламаная змена больш чым удвая часцей застаецца ў галіне даўжэй за 48 гадзін. Старое правіла з гэтымі лікамі сыходзіцца, але не з маёй прычыны. Я сказаў бы, што ў пятніцу людзі стомленыя і ламаюць больш. У маіх даных яны не ламаюць часцей, проста зламанае даўжэй застаецца ў галіне.

## Дзе я сабе не давяраю

Каля 67% уліванняў стаяць з +0000. Пераважна гэта робаты і серверы рэўю, у Chromium і V8 гэта ў асноўным бот камітаў. Калі людзі за імі сядзяць у Амерыцы, іх пятнічны вечар па UTC ужо субота. Дзе яны сядзяць, я не ведаю, таму для праверкі ссунуў гэтыя ўліванні на 8 гадзін і адносіна шанцаў стала 1,039, ад 0,964 да 1,114. Доля тых, што пражылі больш за 48 гадзін, вырасла з 23,7% да 29,1%, супраць 10,1%.

Потым я пакінуў толькі 78 194 уліванні з сапраўдным зрухам часавага пояса і атрымаў 1,315, ад 1,051 да 1,622. Гэта вышэй за адзінку, а я такога не планаваў. Трымаецца яно на 142 пятнічных адкатах. Амаль палова пятнічных уліванняў у гэтай выбарцы з Homebrew і Kubernetes. У той жа выбарцы ўліванні пасля 16:00, той самы вечар пятніцы, якога ўсе баяцца, даюць 1,074, а да 16:00 выходзіць 1,446. Чаму так, растлумачыць не магу. Я паглядзеў на 26 інтэрвалаў, таму адзін выпадковы сярод іх чаканы, але паручыцца, што гэта менавіта ён, не бяруся. Адзін Chromium дае 65% адкатаў за 7 дзён і цягне агульны лік да сябе.

Канфігурацыя MediaWiki ў Вікімедыі мае па пятніцах 444 уліванні, у астатнія працоўныя дні ад 692 да 1077. Падобна, што правіла пятніцы там працуе. Але адкатваюць пятнічныя змены там не радзей, 5,41% супраць 4,14% за 7 дзён, праўда, усяго на 24 пятнічных адкатах.

## Чаго я не правяраў

Адкат гэта рашэнне людзей, таму памылка, якую ў панядзелак выправілі новым камітам замест адкату, тут не відаць. Адкаты з іншых прычын, напрыклад з-за змены планаў, трапілі ў падлік. Памер змен я не глядзеў. Пятнічныя могуць быць меншыя. Ад улівання ў Chromium да рэлізу яшчэ далёка. Калі на выхадных нехта дзяжурыць, лік пра 48 гадзін, хутчэй за ўсё, выглядаў бы інакш, але такіх даных у мяне няма.
