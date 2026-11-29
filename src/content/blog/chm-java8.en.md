---
title: "In Java 8 ConcurrentHashMap locks one bin, until the table has to grow"
description: "I measured ConcurrentHashMap of Java 7u65 against the rewritten one in Java 8u11. Java 8 was faster in every cell, already with one thread. One stuck put blocked 1 thread instead of 128, until the map had to grow: then the resize stopped at the locked bin. Also computeIfAbsent, which silently lost a key."
date: 2014-08-10
lang: en
translationKey: chm-java8
tags: ["performance", "reliability"]
---

For years I used `ConcurrentHashMap` as the map you take when there are threads. When a constructor wanted a `concurrencyLevel` I gave it 16 without knowing what this number changes. In Java 8 the class was rewritten and there are no segments anymore. A write into an occupied bin locks only that bin. The javadoc now calls `concurrencyLevel` a sizing hint. I expected a simple result, the new map is faster under contention and nothing else changes for my code. So I measured it against Java 7. The first half held and the second half did not.

## Setup

OpenJDK 1.7.0_65 from the Debian package of July 2014 and Zulu 1.8.0_11, the Java 8 update from July 15. Both run the same class files, compiled by `javac` 8u11 with `-source 1.7 -target 1.7`. The machine is a virtual one with 4 cores, shared with other processes.

## Throughput

The map holds 100,000 `Integer` keys and I ran 3 workloads with 1, 2, 4 and 8 threads. In the first one 7 of 8 operations are `get` and 1 is `put`. The second does only `put` over existing keys, the third adds a `size()` on 1 of 1024 operations at random. Each number is a median of 5 fresh JVMs. Inside each JVM it is a median of 5 rounds of 1 second, after 3 rounds of warmup.

<figure class="fig">
<svg viewBox="0 0 680 290" role="img" aria-label="Bar chart, million operations per second, median of 5 JVMs, Java 7 against Java 8. 7 get : 1 put, 1 threads: 9.2 and 14.8; 7 get : 1 put, 2 threads: 15.2 and 38.0; 7 get : 1 put, 4 threads: 30.7 and 67.0; 7 get : 1 put, 8 threads: 45.6 and 91.6; put only, 1 threads: 5.9 and 11.1; put only, 2 threads: 12.5 and 15.2; put only, 4 threads: 16.6 and 30.0; put only, 8 threads: 23.2 and 41.5; put, size() 1 in 1024, 1 threads: 6.2 and 11.3; put, size() 1 in 1024, 2 threads: 12.0 and 13.2; put, size() 1 in 1024, 4 threads: 22.8 and 41.4; put, size() 1 in 1024, 8 threads: 18.7 and 40.8.">
  <text x="10.0" y="14.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">million operations per second</text>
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
  <text x="363.0" y="32.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">put only</text>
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
  <text x="579.0" y="32.0" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">put, size() 1 in 1024</text>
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
  <text x="354.0" y="260.0" text-anchor="middle" class="f-label f-muted" style="font-size:10px">threads</text>
  <rect x="200.0" y="268.0" width="12.0" height="12.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="218.0" y="278.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">Java 7u65</text>
  <rect x="360.0" y="268.0" width="12.0" height="12.0" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="378.0" y="278.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">Java 8u11</text>
</svg>
<figcaption>Medians of 5 fresh JVMs, the thin lines go from the slowest JVM to the fastest. 4 shared cores, so 8 threads is more threads than cores.</figcaption>
</figure>

The median of Java 8 was higher in all 12 cells, by 1.1 to 2.5 times. But with one thread it was already 1.6 to 1.9 times higher and one thread has nobody to wait for. So most of this gain is not about threads waiting for each other. What it is about I can't say from here. The spread between JVMs is wide. The ranges of 7 and 8 overlap in 6 of 12 cells and I would not read anything about scaling from them.

## How much one lock blocks

Speed says little about the case I care about, when one write is slow. So I made a key whose `equals` never returns. I put it into a map that already held 2000 keys, one of them equal to it. The `put` stops inside the map, holding whatever the map locks. Then each of the 1999 other keys gets its own thread with a `put` over its old value. I count the threads that end up waiting.

Java 7 with default settings: 128 of 1999 wait, which is one segment of 16. With `concurrencyLevel` 1 all 1999 wait, with 1024 only 3. Java 8: 1 thread waits, the one whose key falls into the same bin. It is 1 for each of the levels 1, 16 and 1024, so my 16 never did anything I could see in Java 8. `get` did not wait in either version. This was the result I expected and I nearly stopped here.

## The same on a map that grows

Then I repeated it on a fresh map with a single key in it, the one the slow key is equal to. While that `put` is stuck, 3999 threads add new keys and the map has to grow to 4000. Java 7: 240 of 3999 threads wait, again one segment. The other 15 segments grew their tables to 512 each without noticing anything. Java 8: 252 wait, more than in Java 7.

My first thought was a bug in my counting, so I printed the stacks of the waiting threads. 251 of them were waiting for the monitor of a bin in `putVal` and one was inside `transfer`, the resize. In Java 8 the table is one for the whole map and its resize goes bin by bin. It reached the locked bin and stopped there. The default table has 16 bins and a threshold of 12. The 11th new key was the 12th entry and started the resize, so almost from the start the table could not grow. A bin lock covers 1/16 of all keys when there are 16 bins, the same share as a segment.

<figure class="fig">
<svg viewBox="0 0 680 338" role="img" aria-label="Diagram of the map while one put is stuck. Java 7: 16 segments, the locked one keeps a table of 2, the other 15 grew to 512. 240 of 3999 wait, mean walk 1.24. Java 8: one table of 16 bins, bin 5 is locked, the resize moved bins 15 to 6 into a table of 32 and stopped at bin 5, bins 0 to 4 stayed in the old table. 252 of 3999 wait, longest chain 303, mean walk 120.21.">
  <text x="20.0" y="18.0" text-anchor="start" class="f-mono f-ink" style="font-size:13px">Java 7</text>
  <text x="90.0" y="18.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">16 segments, each with its own table and lock</text>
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
  <text x="20.0" y="74.0" text-anchor="start" class="f-mono f-muted" style="font-size:11px">240 of 3999 wait, mean walk 1.24</text>
  <line x1="20.0" y1="90.0" x2="660.0" y2="90.0" style="stroke:var(--muted);stroke-width:0.5"/>
  <text x="20.0" y="112.0" text-anchor="start" class="f-mono f-ink" style="font-size:13px">Java 8</text>
  <text x="90.0" y="112.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">transfer: bins 15 to 6 moved, stuck at 5</text>
  <text x="20.0" y="134.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">table of 16 bins</text>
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
  <text x="101.5" y="306.0" text-anchor="middle" class="f-label f-accent" style="font-size:9px">locked</text>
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
  <text x="185.0" y="266.0" text-anchor="middle" class="f-label f-muted" style="font-size:9px">moved →</text>
  <text x="290.0" y="134.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">started table of 32 bins</text>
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
  <text x="20.0" y="326.0" text-anchor="start" class="f-mono f-muted" style="font-size:11px">252 of 3999 wait, longest chain 303, mean walk 120.21</text>
</svg>
<figcaption>A fresh map grows to 4000 keys while one put is stuck inside it. The bars are chain lengths at that moment.</figcaption>
</figure>

The keys that did not wait were not better off. At that moment the map held 3749 nodes, all in the old table of 16 bins and the started table of 32. The longest chain had 303 nodes. Counted from the chain lengths, a lookup would walk 120 of them on average, against 1.24 in Java 7. Java 8 can turn a long bin into a tree, but in a table smaller than 64 it tries to resize instead. And the resize was the thing that was stuck. After the slow `put` returned the map grew to 8192 bins and no chain was longer than 4.

With `new ConcurrentHashMap(8000)` the same test gives 1 waiting thread and normal chains, while in Java 7 the same presizing still left 240 waiting.

## computeIfAbsent

`computeIfAbsent` is new in Java 8 and it looks like the obvious way to write a cache. The javadoc warns that other updates may be blocked while the function runs and that the function must not update other mappings of the map. I checked what this means in 8u11.

While a slow `computeIfAbsent` for `"Aa"` was running, `get("BB")` from another thread returned at once. `computeIfAbsent("BB")` waited, although `"BB"` was already in the map. These strings have the same `hashCode` and share a bin. A cache read written as `cache.computeIfAbsent(k, load)` waits for a slow load of an unrelated key when both land in one bin.

Then I broke the second rule on purpose, a function that calls `computeIfAbsent` for another key of the same map. When the second key is in another bin, it works. When it is in the same bin, there are 2 outcomes and I did not expect either. If the bin was empty the thread did not finish. It stayed `RUNNABLE` and used almost all of 2 seconds of CPU, with no exception. If the bin already held a third key, `"C#"` with the same hash, the call returned and `"BB"` was gone. `get("BB")` returned null while `size()` said 3 for a map that had 2 keys. The javadoc mentions an `IllegalStateException` for a recursive update that can be detected but here none was thrown.

## Smaller things

An empty map takes 224 bytes in Java 7 and 64 in Java 8. I counted only the objects of the map itself with `Instrumentation`, without keys and values, on a 64 bit JVM with compressed references. With 100,000 entries the difference is gone, 4,250,112 against 4,248,656 bytes.

1000 keys with the same hash: a `get` calls `equals` 500.5 times on average in both versions. If the keys are `Comparable`, Java 8 needs 9.3 `equals` and 8.1 `compareTo`. For keys that are not `Comparable` a `get` costs the same as before.

A map with one entry serializes to the same 1083 bytes in both versions. Java 8 still writes 16 `Segment` objects that it does not use. One trap is in the other direction. Take code that calls `keySet()` on a `ConcurrentHashMap`. Compile it with `javac` 8 and `-target 1.7`, but without `-bootclasspath` pointing to a Java 7 `rt.jar`. On Java 7 it fails with `NoSuchMethodError`. The method in Java 8 returns `KeySetView` and the compiled call keeps this type. `javac` does warn about the missing boot class path. I had switched the warnings off.

## What I didn't check

I tested one update of each version on one VM with 4 cores and without JMH, so I would not compare the throughput numbers with somebody else's. I did not try a machine with many cores, where the absence of segments may matter more. The blocked resize I saw only with a call that never returns. A real slow call returns at some point and I did not measure how long the chains stay long after it. And I don't know if later updates of Java 8 change `computeIfAbsent` for present keys or for recursion.
