---
title: "strictNullChecks заметил 7 из 23 старых падений в компиляторе TypeScript"
description: "Я взял 23 починки падений на undefined и null из года истории TypeScript и прогнал бету 2.0 с strictNullChecks на коммитах перед ними. 7 помечены сразу, ещё 11 после правки одного объявления, 3 скрыты, потому что непроверенный вызов становится any, 2 не видны из-за приведения типа."
date: 2016-08-06
lang: ru
translationKey: strict-null-checks
tags: ["types", "compilers", "code-quality"]
---

Я переключил клон TypeScript на тег `v2.0.0-beta` и собрал его `src/compiler` бетой из npm, это `typescript@2.0.0`. 53 407 строк, 0 ошибок. Потом добавил `--strictNullChecks` и получил 2272.

Обычно я сужу о новом флаге по тому, сколько ошибок он печатает. И тут уже собирался так же. Но будь каждая из 2272 ошибок падением, компилятор просто не работал бы. Так что про баги, которые флаг должен убрать, это число почти ничего не говорит. В репозитории есть материал получше: коммиты с сообщениями вроде "Don't crash" и "fixed null de-reference". За каждым стоит `undefined`, на который кто-то действительно наступил. Мне стало интересно, указал бы флаг на эту строку до починки.

Сами типы без null намного старше флага. Фэндрих и Лейно описали их для объектных языков в 2003 году. Чалин и Джеймс в 2007-м посмотрели на открытый код на Java. Примерно 2 из 3 объявлений со ссылочным типом там не должны быть null по замыслу. Во Flow с 2014 года есть maybe-типы. В TypeScript своя версия появилась в марте, в пул-реквесте 7140 Андерса Хейлсберга.

## Что я прогнал

Я взял историю с 1 августа 2015 по 5 августа 2016 года. 102 коммита трогают компилятор, сервисы или сервер и содержат в сообщении слова вроде crash, undefined, null или exception. К ним я добавил мерджи веток с такими же словами в названии, многие из них пересекаются с этими коммитами. По заголовкам открыл 46 диффов. 23 из них чинят обращение к значению, которое бывает пустым. Остальное в основном работа над самим флагом.

Для каждой починки я выписал строку, которую она закрывает. Только после этого запустил ту же бету от 11 июля на родительском коммите, с `noImplicitAny`, как настроено в репозитории. Починка считается пойманной, если ошибка, которой нет без флага, стоит на этой строке и говорит про то самое значение.

Первый прогон дал до 914 ошибок даже без флага. Файл с текстами диагностик генерируется при сборке. С сентября 2015 года в git его нет, пришлось восстановить его из JSON. После этого без флага у родительских коммитов остаётся не больше 11 ошибок. С флагом к ним добавляется от 1769 до 2856.

## 7 пойманных

<figure class="fig">
<svg viewBox="0 0 680 184" role="img" aria-label="23 починки падений, каждая квадратом, в 4 рядах. 7 помечены флагом до починки. 11 помечены после правки одного объявления, у 8 из них стоит точка. 3 скрыты за другой ошибкой. 2 остаются невидимыми из-за приведения типа.">
  <text x="10" y="31" text-anchor="start" class="f-mono f-ink" style="font-size:12px">помечено до починки</text>
  <text x="274" y="31" text-anchor="end" class="f-mono f-accent" style="font-size:13px">7</text>
  <rect x="290" y="14" width="26" height="26" style="fill:var(--accent);stroke:none"/>
  <rect x="323" y="14" width="26" height="26" style="fill:var(--accent);stroke:none"/>
  <rect x="356" y="14" width="26" height="26" style="fill:var(--accent);stroke:none"/>
  <rect x="389" y="14" width="26" height="26" style="fill:var(--accent);stroke:none"/>
  <rect x="422" y="14" width="26" height="26" style="fill:var(--accent);stroke:none"/>
  <rect x="455" y="14" width="26" height="26" style="fill:var(--accent);stroke:none"/>
  <rect x="488" y="14" width="26" height="26" style="fill:var(--accent);stroke:none"/>
  <text x="10" y="75" text-anchor="start" class="f-mono f-ink" style="font-size:12px">помечено после 1 правки</text>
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
  <text x="10" y="119" text-anchor="start" class="f-mono f-ink" style="font-size:12px">скрыто за другой ошибкой</text>
  <text x="274" y="119" text-anchor="end" class="f-mono f-accent" style="font-size:13px">3</text>
  <rect x="290" y="102" width="26" height="26" style="fill:none;stroke:var(--accent);stroke-width:1.5"/>
  <line x1="290" y1="128" x2="316" y2="102" style="stroke:var(--accent);stroke-width:1.5"/>
  <rect x="323" y="102" width="26" height="26" style="fill:none;stroke:var(--accent);stroke-width:1.5"/>
  <line x1="323" y1="128" x2="349" y2="102" style="stroke:var(--accent);stroke-width:1.5"/>
  <rect x="356" y="102" width="26" height="26" style="fill:none;stroke:var(--accent);stroke-width:1.5"/>
  <line x1="356" y1="128" x2="382" y2="102" style="stroke:var(--accent);stroke-width:1.5"/>
  <text x="10" y="163" text-anchor="start" class="f-mono f-ink" style="font-size:12px">приведение типа</text>
  <text x="274" y="163" text-anchor="end" class="f-mono f-accent" style="font-size:13px">2</text>
  <rect x="290" y="146" width="26" height="26" style="fill:none;stroke:var(--muted)"/>
  <rect x="323" y="146" width="26" height="26" style="fill:none;stroke:var(--muted)"/>
</svg>
<figcaption>Один квадрат это одна починка. Точкой отмечены те, где флаг ругался и на строку, в которой рождается undefined.</figcaption>
</figure>

В файлах этих починок ошибка флага стоит примерно на 11,6% строк, где есть обращение к свойству. Будь эти ошибки рассыпаны равномерно внутри каждого файла, случайно попали бы примерно в 2,6 починки из 23. Так что 7 лучше случайности, но это меньше трети. Ещё на одной строке ошибка была про другое. Компилятор говорил, что пустым может быть `importSymbol.declarations`, а падало на самом `importSymbol`. Её я не засчитал.

В 5 случаях из 7 всё уже было написано в объявлении знаком вопроса: например, `namedBindings?` или `symbol?`. Ещё в одном у функции не был указан тип возвращаемого значения и компилятор сам вывел `undefined`. В последнем строка прямо присваивает `undefined`.

## 11 пропущенных из-за одного объявления

`getDeclarationOfKind` обещает вернуть `Declaration`, а последней строкой в ней стоит `return undefined`. У `JSDocTypeTag` поле `typeExpression` объявлено без `?`. В следующем же интерфейсе того же файла у такого поля знак вопроса есть. Обработчик `fs.watch` принимает `string`, хотя из починки видно, что приходит туда и `null`.

Я поправил для каждой из этих 11 по одному объявлению и собрал заново. Во всех 11 на закрываемой строке появилась ошибка. Общее число ошибок при этом менялось от -4 до 9. Я думал, что оно изменится намного сильнее.

Тут надо отдать флагу должное. В 8 случаях из 11 он и в первый раз ругался, только в другом месте, там, где `undefined` рождается. Для `getDeclarationOfKind` это сама строка `return undefined`. Но убрать такую ошибку можно двумя способами. Можно написать `Declaration | undefined`, тогда проверят весь код, который функцию вызывает. `return undefined!` тоже уберёт ошибку, но вызывающий код ничего не узнает. По числу ошибок не понять, какой путь выбрали.

## 3, спрятанных за другой ошибкой

Этого я не ждал. В коммите `67b2a170` строка падения это `baseTypeNode.typeArguments`. Функция, из которой берётся `baseTypeNode`, без указанного типа возвращаемого значения и явно может вернуть `undefined`. Я спросил у компилятора тип одного этого выражения и он ответил: `ExpressionWithTypeArguments | undefined`. А ошибки на строке не было. `noImplicitAny` был уже включён и ничего не сказал. Тогда я вставил туда заведомо неверное присваивание `var q: number = getClassExtendsHeritageClauseElement(...)`. Оно собралось. То есть в полном прогоне результат был `any`.

Причина нашлась на 2 вызова глубже, в `utilities.ts`. Там необязательное поле `heritageClauses` передают в параметр, который `undefined` не принимает. Это ошибка. Вызов, аргументы которого не прошли проверку, получает тип `any` и всё, что вычислено из его результата, уже не проверяется.

<figure class="fig">
<svg viewBox="0 0 680 236" role="img" aria-label="Цепочка из 2 вызовов, которая заканчивается строкой падения в коммите 67b2a170. Как написано, в первом вызове ошибка TS2345, его результат any, второй результат тоже any и на строке падения ошибки нет. После правки параметра первый результат HeritageClause или undefined, второй ExpressionWithTypeArguments или undefined, на строке падения ошибка TS2532.">
  <text x="10" y="18" text-anchor="start" class="f-mono f-ink" style="font-size:12px">как в коммите: clauses: NodeArray</text>
  <rect x="10" y="32" width="204" height="74" class="f-box"/>
  <text x="20" y="52" text-anchor="start" class="f-mono f-ink" style="font-size:11px">getHeritageClause()</text>
  <text x="20" y="74" text-anchor="start" class="f-mono f-accent" style="font-size:11px">TS2345</text>
  <text x="20" y="92" text-anchor="start" class="f-mono f-muted" style="font-size:11px">результат: any</text>
  <rect x="238" y="32" width="204" height="74" class="f-box"/>
  <text x="248" y="52" text-anchor="start" class="f-mono f-ink" style="font-size:11px">getClassExtends...Element()</text>
  <text x="248" y="74" text-anchor="start" class="f-mono f-muted" style="font-size:11px">результат: any</text>
  <line x1="214" y1="69" x2="238" y2="69" class="f-line"/>
  <line x1="232" y1="64" x2="238" y2="69" class="f-line"/>
  <line x1="232" y1="74" x2="238" y2="69" class="f-line"/>
  <rect x="466" y="32" width="204" height="74" class="f-box"/>
  <text x="476" y="52" text-anchor="start" class="f-mono f-ink" style="font-size:11px">baseTypeNode.typeArguments</text>
  <text x="476" y="74" text-anchor="start" class="f-mono f-muted" style="font-size:11px">ошибки нет</text>
  <line x1="442" y1="69" x2="466" y2="69" class="f-line"/>
  <line x1="460" y1="64" x2="466" y2="69" class="f-line"/>
  <line x1="460" y1="74" x2="466" y2="69" class="f-line"/>
  <text x="10" y="136" text-anchor="start" class="f-mono f-ink" style="font-size:12px">после правки: clauses: NodeArray | undefined</text>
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
<figcaption>Коммит 67b2a170. Один непроверенный вызов превращает остаток цепочки в any.</figcaption>
</figure>

На маленьком файле это видно сразу:

```ts
interface Tag { name: string; }
function find(key: string): Tag | undefined { return undefined; }
declare var s: string | undefined;
var a = find("x");
a.name;                  // ошибка TS2532
var b = find(s);         // ошибка TS2345
b.name;                  // ничего
var c: number = find(s); // снова TS2345, про number ни слова
```

Ночная сборка `2.1.0-dev.20160805` от 5 августа печатает то же самое. Значит, 2272 это ещё не всё. Исправляешь ошибку про аргумент и ниже появляются новые. В `67b2a170` я дописал к параметру `| undefined` и на строке падения появилась ошибка. Всего ошибок в этом коммите стало на 9 больше.

## 2, которых не видно

`<AccessorDeclaration>getDeclarationOfKind(...)` молчит и после того, как я исправил функцию. Приведение идёт от `Declaration | undefined` к типу без `undefined`, компилятор такое разрешает. Во втором случае узел приводят к типу, которым он не является.

После этого я написал 13 маленьких функций, каждая во время выполнения бросает TypeError, чтобы посмотреть, где ещё флаг молчит. Он замечает 5: явный `| undefined` (таких 2) и необязательное свойство. Ещё 2 это вызовы, которые хорошо описаны в `lib.d.ts`: `RegExp.exec` и `pop` у массива. 8 собираются чисто:

| что | замечено |
|---|---|
| `list[0].length` у пустого массива | нет |
| `map["x"].length` через индексную сигнатуру | нет |
| свойство у `any` | нет |
| `any`, присвоенный переменной с объявленным типом | нет |
| поле класса, которому никто ничего не присвоил | нет |
| приведение, которое отбрасывает `undefined` | нет |
| `find(1)!.name` | нет |
| объектный литерал с приведением типа | нет |

`pop` замечен, а `list[0]` нет, потому что в `lib.d.ts` для `pop` написано `T | undefined`, а для индекса ничего такого нет.

## Чего я не проверял

Это одна кодовая база. В её компиляторе на этом теге `return undefined;` встречается 182 раза, а `| undefined` только 16. 23 починки я отобрал, читая сообщения и диффы, так что падений, исправленных молча, здесь нет. Я не разбирал, сколько из 2272 ошибок настоящие проблемы, а сколько шум. 211 из них всего лишь "used before being assigned". Строка, которую закрыли проверкой, не всегда та, что бросила исключение. И я не представляю, какими были бы числа в коде, который с первого дня писали с флагом. Для этого флаг слишком молод. У себя я его включу, но сначала поищу в диффе `!` и `<T>`.
