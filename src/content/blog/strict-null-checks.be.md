---
title: "strictNullChecks заўважыў 7 з 23 старых падзенняў у кампілятары TypeScript"
description: "Я ўзяў 23 выпраўленні падзенняў на undefined і null з года гісторыі TypeScript і прагнаў бэту 2.0 з strictNullChecks на камітах перад імі. 7 пазначаны адразу, яшчэ 11 пасля праўкі аднаго аб'яўлення, 3 схаваны, бо неправераны выклік становіцца any, 2 не відаць праз прывядзенне тыпу."
date: 2016-08-06
lang: be
translationKey: strict-null-checks
tags: ["types", "compilers", "code-quality"]
---

Я ўзяў у TypeScript тэг `v2.0.0-beta` і сабраў яго `src/compiler` бэтай з npm, гэта `typescript@2.0.0`. 53 407 радкоў, 0 памылак. Потым дадаў `--strictNullChecks` і атрымаў 2272.

Звычайна я мяркую пра новы флаг па тым, колькі памылак ён друкуе. Так збіраўся зрабіць і цяпер. Але калі б кожная з 2272 памылак была падзеннем, кампілятар проста не працаваў бы. Таму пра той клас багаў, які флаг павінен прыбраць, гэты лік амаль нічога не кажа. У рэпазіторыі ёсць матэрыял лепшы: каміты з паведамленнямі накшталт "Don't crash" і "fixed null de-reference". За кожным стаіць `undefined`, на які хтосьці сапраўды натрапіў. Мне захацелася даведацца, ці паказаў бы флаг на гэты радок да выпраўлення.

Самі тыпы без null значна старэйшыя за флаг. Фэндрых і Лейна апісалі іх для аб'ектных моў у 2003 годзе. Чалін і Джэймс у 2007 годзе вывучылі адкрыты код на Java. Прыкладна 2 з 3 аб'яўленняў спасылкавага тыпу там паводле задумы ніколі не павінны быць null. У Flow з 2014 года ёсць maybe-тыпы. У TypeScript свая версія з'явілася ў сакавіку, у пул-рэквесце 7140 Андэрса Хейлсберга.

## Што я прагнаў

Я ўзяў гісторыю з 1 жніўня 2015 да 5 жніўня 2016 года. 102 каміты закранаюць кампілятар, сэрвісы або сервер і маюць у паведамленні словы накшталт crash, undefined, null ці exception. Да іх я дадаў зліцці галін з такімі ж словамі ў назве, многія з іх паўтараюць тыя ж каміты. Па загалоўках адкрыў 46 дыфаў. 23 з іх выпраўляюць зварот да значэння, якое бывае пустым. Астатняе пераважна праца над самім флагам.

Для кожнага выпраўлення я выпісаў радок, які яно закрывае. Толькі пасля гэтага запусціў тую ж бэту ад 11 ліпеня на бацькоўскім каміце, з `noImplicitAny`, як наладжана ў рэпазіторыі. Выпраўленне лічыцца злоўленым, калі памылка, якой няма без флага, стаіць на гэтым радку і кажа якраз пра тое значэнне.

Першы прагон даў да 914 памылак нават без флага. Файл з тэкстамі дыягностык ствараецца пры зборцы. З верасня 2015 года ў git яго няма, давялося аднавіць яго з JSON. Пасля гэтага без флага ў бацькоўскіх камітах застаецца не больш за 11 памылак. З флагам да іх дадаецца ад 1769 да 2856.

## 7 злоўленых

<figure class="fig">
<svg viewBox="0 0 680 184" role="img" aria-label="23 выпраўленні падзенняў, кожнае квадратам, у 4 радах. 7 пазначаны флагам да выпраўлення. 11 пазначаны пасля праўкі аднаго аб'яўлення, у 8 з іх стаіць кропка. 3 схаваны за іншай памылкай. 2 застаюцца нябачнымі праз прывядзенне тыпу.">
  <text x="10" y="31" text-anchor="start" class="f-mono f-ink" style="font-size:12px">пазначана да выпраўлення</text>
  <text x="274" y="31" text-anchor="end" class="f-mono f-accent" style="font-size:13px">7</text>
  <rect x="290" y="14" width="26" height="26" style="fill:var(--accent);stroke:none"/>
  <rect x="323" y="14" width="26" height="26" style="fill:var(--accent);stroke:none"/>
  <rect x="356" y="14" width="26" height="26" style="fill:var(--accent);stroke:none"/>
  <rect x="389" y="14" width="26" height="26" style="fill:var(--accent);stroke:none"/>
  <rect x="422" y="14" width="26" height="26" style="fill:var(--accent);stroke:none"/>
  <rect x="455" y="14" width="26" height="26" style="fill:var(--accent);stroke:none"/>
  <rect x="488" y="14" width="26" height="26" style="fill:var(--accent);stroke:none"/>
  <text x="10" y="75" text-anchor="start" class="f-mono f-ink" style="font-size:12px">пазначана пасля 1 праўкі</text>
  <text x="274" y="75" text-anchor="end" class="f-mono f-accent" style="font-size:13px">11</text>
  <rect x="290" y="58" width="26" height="26" style="fill:none;stroke:var(--accent);stroke-width:1.5"/>
  <circle cx="303" cy="71" r="4" style="fill:var(--accent);stroke:none"/>
  <rect x="323" y="58" width="26" height="26" style="fill:none;stroke:var(--accent);stroke-width:1.5"/>
  <circle cx="336" cy="71" r="4" style="fill:var(--accent);stroke:none"/>
  <rect x="356" y="58" width="26" height="26" style="fill:none;stroke:var(--accent);stroke-width:1.5"/>
  <circle cx="369" cy="71" r="4" style="fill:var(--accent);stroke:none"/>
  <rect x="389" y="58" width="26" height="26" style="fill:none;stroke:var(--accent);stroke-width:1.5"/>
  <circle cx="402" cy="71" r="4" style="fill:var(--accent);stroke:none"/>
  <rect x="422" y="58" width="26" height="26" style="fill:none;stroke:var(--accent);stroke-width:1.5"/>
  <circle cx="435" cy="71" r="4" style="fill:var(--accent);stroke:none"/>
  <rect x="455" y="58" width="26" height="26" style="fill:none;stroke:var(--accent);stroke-width:1.5"/>
  <circle cx="468" cy="71" r="4" style="fill:var(--accent);stroke:none"/>
  <rect x="488" y="58" width="26" height="26" style="fill:none;stroke:var(--accent);stroke-width:1.5"/>
  <circle cx="501" cy="71" r="4" style="fill:var(--accent);stroke:none"/>
  <rect x="521" y="58" width="26" height="26" style="fill:none;stroke:var(--accent);stroke-width:1.5"/>
  <circle cx="534" cy="71" r="4" style="fill:var(--accent);stroke:none"/>
  <rect x="554" y="58" width="26" height="26" style="fill:none;stroke:var(--accent);stroke-width:1.5"/>
  <rect x="587" y="58" width="26" height="26" style="fill:none;stroke:var(--accent);stroke-width:1.5"/>
  <rect x="620" y="58" width="26" height="26" style="fill:none;stroke:var(--accent);stroke-width:1.5"/>
  <text x="10" y="119" text-anchor="start" class="f-mono f-ink" style="font-size:12px">схавана за іншай памылкай</text>
  <text x="274" y="119" text-anchor="end" class="f-mono f-accent" style="font-size:13px">3</text>
  <rect x="290" y="102" width="26" height="26" style="fill:none;stroke:var(--accent);stroke-width:1.5"/>
  <line x1="290" y1="128" x2="316" y2="102" style="stroke:var(--accent);stroke-width:1.5"/>
  <rect x="323" y="102" width="26" height="26" style="fill:none;stroke:var(--accent);stroke-width:1.5"/>
  <line x1="323" y1="128" x2="349" y2="102" style="stroke:var(--accent);stroke-width:1.5"/>
  <rect x="356" y="102" width="26" height="26" style="fill:none;stroke:var(--accent);stroke-width:1.5"/>
  <line x1="356" y1="128" x2="382" y2="102" style="stroke:var(--accent);stroke-width:1.5"/>
  <text x="10" y="163" text-anchor="start" class="f-mono f-ink" style="font-size:12px">прывядзенне тыпу</text>
  <text x="274" y="163" text-anchor="end" class="f-mono f-accent" style="font-size:13px">2</text>
  <rect x="290" y="146" width="26" height="26" style="fill:none;stroke:var(--muted)"/>
  <rect x="323" y="146" width="26" height="26" style="fill:none;stroke:var(--muted)"/>
</svg>
<figcaption>Адзін квадрат гэта адно выпраўленне. Кропкай пазначаны тыя, дзе флаг скардзіўся і на радок, у якім нараджаецца undefined.</figcaption>
</figure>

У файлах гэтых выпраўленняў памылка флага стаіць прыкладна на 11,6% радкоў, дзе ёсць зварот да ўласцівасці. Калі б гэтыя памылкі былі размеркаваны раўнамерна ўнутры кожнага файла, пад іх выпадкова трапілі б прыкладна 2,6 выпраўлення з 23. Так што 7 лепш за выпадковасць, але гэта менш за траціну. Яшчэ на адным радку памылка была пра іншае. Кампілятар казаў, што пустым можа быць `importSymbol.declarations`, а падзенне было на самім `importSymbol`. Яе я не залічыў.

У 5 выпадках з 7 усё ўжо было напісана ў аб'яўленні пытальнікам: напрыклад, `namedBindings?` ці `symbol?`. Яшчэ ў адным у функцыі не быў пазначаны тып выніку і кампілятар сам вывеў `undefined`. У апошнім радок проста прысвойвае `undefined`.

## 11 прапушчаных праз адно аб'яўленне

`getDeclarationOfKind` абяцае вярнуць `Declaration`, а апошнім радком у ёй стаіць `return undefined`. У `JSDocTypeTag` поле `typeExpression` аб'яўлена без `?`. А ў наступным інтэрфейсе таго ж файла ў такога поля пытальнік ёсць. Апрацоўшчык `fs.watch` прымае `string`, хоць з выпраўлення відаць, што туды прыходзіць і `null`.

Я паправіў для кожнага з гэтых 11 па адным аб'яўленні і сабраў нанава. Ва ўсіх 11 на закрытым радку з'явілася памылка. Агульная колькасць памылак пры гэтым мянялася на велічыню ад -4 да 9. Я думаў, што яна зменіцца нашмат мацней.

Тут трэба аддаць флагу належнае. У 8 выпадках з 11 ён і ў першы раз скардзіўся, толькі ў іншым месцы, там, дзе `undefined` нараджаецца. Для `getDeclarationOfKind` гэта сам радок `return undefined`. Але прыбраць такую памылку можна двума спосабамі. Можна напісаць `Declaration | undefined`, тады правераць усіх, хто функцыю выклікае. `return undefined!` таксама прыбярэ памылку, але код, які яе выклікае, нічога не даведаецца. Па колькасці памылак не відаць, які шлях абралі.

## 3, схаваныя за іншай памылкай

Гэтага я не чакаў. У каміце `67b2a170` радок падзення гэта `baseTypeNode.typeArguments`. Функцыя, з якой бярэцца `baseTypeNode`, без пазначанага тыпу выніку і відавочна можа вярнуць `undefined`. Я спытаў у кампілятара тып аднаго гэтага выразу і ён адказаў: `ExpressionWithTypeArguments | undefined`. А памылкі на радку не было. `noImplicitAny` ужо быў уключаны і нічога не сказаў. Тады я ўставіў туды наўмысна няправільнае прысвойванне `var q: number = getClassExtendsHeritageClauseElement(...)`. Яно сабралася. Значыць, у поўным прагоне вынік быў `any`.

Прычына знайшлася на 2 выклікі глыбей, у `utilities.ts`. Там неабавязковае поле `heritageClauses` перадаюць у параметр, які `undefined` не прымае. Гэта памылка. Выклік, аргументы якога не прайшлі праверку, атрымлівае тып `any` і ўсё, што вылічана з яго выніку, ужо не правяраецца.

<figure class="fig">
<svg viewBox="0 0 680 236" role="img" aria-label="Ланцужок з 2 выклікаў, які заканчваецца радком падзення ў каміце 67b2a170. Як напісана, у першым выкліку памылка TS2345, яго вынік any, другі вынік таксама any і на радку падзення памылкі няма. Пасля праўкі параметра першы вынік HeritageClause або undefined, другі ExpressionWithTypeArguments або undefined, на радку падзення памылка TS2532.">
  <text x="10" y="18" text-anchor="start" class="f-mono f-ink" style="font-size:12px">як у каміце: clauses: NodeArray</text>
  <rect x="10" y="32" width="204" height="74" class="f-box"/>
  <text x="20" y="52" text-anchor="start" class="f-mono f-ink" style="font-size:11px">getHeritageClause()</text>
  <text x="20" y="74" text-anchor="start" class="f-mono f-accent" style="font-size:11px">TS2345</text>
  <text x="20" y="92" text-anchor="start" class="f-mono f-muted" style="font-size:11px">вынік: any</text>
  <rect x="238" y="32" width="204" height="74" class="f-box"/>
  <text x="248" y="52" text-anchor="start" class="f-mono f-ink" style="font-size:11px">getClassExtends...Element()</text>
  <text x="248" y="74" text-anchor="start" class="f-mono f-muted" style="font-size:11px">вынік: any</text>
  <line x1="214" y1="69" x2="238" y2="69" class="f-line"/>
  <line x1="232" y1="64" x2="238" y2="69" class="f-line"/>
  <line x1="232" y1="74" x2="238" y2="69" class="f-line"/>
  <rect x="466" y="32" width="204" height="74" class="f-box"/>
  <text x="476" y="52" text-anchor="start" class="f-mono f-ink" style="font-size:11px">baseTypeNode.typeArguments</text>
  <text x="476" y="74" text-anchor="start" class="f-mono f-muted" style="font-size:11px">памылкі няма</text>
  <line x1="442" y1="69" x2="466" y2="69" class="f-line"/>
  <line x1="460" y1="64" x2="466" y2="69" class="f-line"/>
  <line x1="460" y1="74" x2="466" y2="69" class="f-line"/>
  <text x="10" y="136" text-anchor="start" class="f-mono f-ink" style="font-size:12px">пасля праўкі: clauses: NodeArray | undefined</text>
  <rect x="10" y="150" width="204" height="74" class="f-box"/>
  <text x="20" y="170" text-anchor="start" class="f-mono f-ink" style="font-size:11px">getHeritageClause()</text>
  <text x="20" y="192" text-anchor="start" class="f-mono f-muted" style="font-size:11px">HeritageClause</text>
  <text x="20" y="210" text-anchor="start" class="f-mono f-muted" style="font-size:11px">| undefined</text>
  <rect x="238" y="150" width="204" height="74" class="f-box"/>
  <text x="248" y="170" text-anchor="start" class="f-mono f-ink" style="font-size:11px">getClassExtends...Element()</text>
  <text x="248" y="192" text-anchor="start" class="f-mono f-muted" style="font-size:11px">ExpressionWithTypeArguments</text>
  <text x="248" y="210" text-anchor="start" class="f-mono f-muted" style="font-size:11px">| undefined</text>
  <line x1="214" y1="187" x2="238" y2="187" class="f-line"/>
  <line x1="232" y1="182" x2="238" y2="187" class="f-line"/>
  <line x1="232" y1="192" x2="238" y2="187" class="f-line"/>
  <rect x="466" y="150" width="204" height="74" class="f-box"/>
  <text x="476" y="170" text-anchor="start" class="f-mono f-ink" style="font-size:11px">baseTypeNode.typeArguments</text>
  <text x="476" y="192" text-anchor="start" class="f-mono f-accent" style="font-size:11px">TS2532</text>
  <line x1="442" y1="187" x2="466" y2="187" class="f-line"/>
  <line x1="460" y1="182" x2="466" y2="187" class="f-line"/>
  <line x1="460" y1="192" x2="466" y2="187" class="f-line"/>
</svg>
<figcaption>Каміт 67b2a170. Адзін неправераны выклік ператварае рэшту ланцужка ў any.</figcaption>
</figure>

На маленькім файле гэта відаць адразу:

```ts
interface Tag { name: string; }
function find(key: string): Tag | undefined { return undefined; }
declare var s: string | undefined;
var a = find("x");
a.name;                  // памылка TS2532
var b = find(s);         // памылка TS2345
b.name;                  // нічога
var c: number = find(s); // зноў TS2345, пра number ні слова
```

Начная зборка `2.1.0-dev.20160805` ад 5 жніўня друкуе тое ж самае. Таму 2272 гэта яшчэ не ўсё. Выпраўляеш памылку пра аргумент і ніжэй з'яўляюцца новыя. У `67b2a170` я дапісаў да параметра `| undefined` і на радку падзення з'явілася памылка. Усяго памылак у гэтым каміце стала на 9 больш.

## 2, якіх не відаць

`<AccessorDeclaration>getDeclarationOfKind(...)` маўчыць і пасля таго, як я выправіў функцыю. Прывядзенне ідзе ад `Declaration | undefined` да тыпу без `undefined`, кампілятар такое дазваляе. У другім выпадку вузел прыводзяць да тыпу вузла іншага віду.

Пасля гэтага я напісаў 13 маленькіх функцый, якія падчас выканання кідаюць TypeError, каб паглядзець, дзе яшчэ флаг маўчыць. Ён заўважае 5: яўны `| undefined` (такіх 2) і неабавязковую ўласцівасць. Яшчэ 2 гэта выклікі, якія добра апісаны ў `lib.d.ts`: `RegExp.exec` і `pop` у масіва. 8 збіраюцца чыста:

| што | заўважана |
|---|---|
| `list[0].length` у пустога масіва | не |
| `map["x"].length` праз індэксную сігнатуру | не |
| уласцівасць у `any` | не |
| `any`, прысвоены зменнай з аб'яўленым тыпам | не |
| поле класа, якому ніхто нічога не прысвоіў | не |
| прывядзенне, якое адкідвае `undefined` | не |
| `find(1)!.name` | не |
| літарал аб'екта пад прывядзеннем | не |

`pop` заўважаны, а `list[0]` не, бо ў `lib.d.ts` для `pop` напісана `T | undefined`, а для індэкса нічога такога няма.

## Чаго я не правяраў

Гэта адна кодавая база. У яе кампілятары на гэтым тэгу `return undefined;` сустракаецца 182 разы, а `| undefined` толькі 16. 23 выпраўленні я адабраў, чытаючы паведамленні і дыфы, так што падзенняў, выпраўленых моўчкі, тут няма. Я не разбіраў, колькі з 2272 памылак сапраўдныя праблемы, а колькі шум. 211 з іх усяго толькі "used before being assigned". Радок, які закрылі праверкай, не заўсёды той, што кінуў выключэнне. І я не ўяўляю, якімі былі б лікі ў кодзе, які з першага дня пісалі з флагам. Для гэтага флаг занадта малады. У сябе я яго ўключу, але спачатку пашукаю ў дыфе `!` і `<T>`.
