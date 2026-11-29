---
title: "The 16th chunk of my prompt took 4 times longer than the first one"
description: "I fed 8,192 tokens to Qwen2.5-0.5B in chunks of 512. The last chunk took 4.15 times longer than the first, and my estimate of where attention overtakes the rest was wrong by 2.6 times or more in 2 runs. Then I put the numbers next to the cache size and the price lists of October 2024."
date: 2024-10-05
lang: en
translationKey: long-context-cost
tags: ["llm", "performance", "numbers"]
---

I fed 8,192 tokens to a small model in chunks of 512 and wrote down the time of each `llama_decode` call. The first chunk took 3.80 s. The last one took 15.78 s, which is 4.15 times more for the same 512 tokens.

I always explained the price of long context with one word, quadratic. I never measured where the quadratic part starts to be visible. The providers charge the same price for every input token, so the square has to go somewhere and I did not know where.

The arithmetic is known. Carol Chen wrote "Transformer Inference Arithmetic" in 2022 and Pope and colleagues did the same for real TPUs that year. I wanted the numbers from one process that I can restart.

## Setup

The model is Qwen2.5-0.5B-Instruct, the official `q8_0` gguf file from September. I ran it through the Python binding of llama.cpp, version 0.3.1, released last Sunday. Its wheel did not load on my machine, so I built llama.cpp from the source inside that package. It runs with 2 threads on a shared virtual machine with 4 cores and no GPU. As the prompt I took 8,192 random token ids with a fixed seed, because the time does not depend on what the text says. One pass goes through 16 chunks. Then I repeated 7 of the chunks in a shuffled order, starting from a saved cache.

Before the run I made an estimate from `config.json`. All layers except attention scores need 716 million operations per token. On top of that attention needs 86,016 operations for every token that is already in the cache. Both are equal with 8,320 tokens in the cache, just after the end of my run. So I expected attention to stay behind the rest the whole time.

## Prefill

<figure class="fig">
<svg viewBox="0 0 680 302" role="img" aria-label="Seconds per chunk of 512 tokens, 16 chunks up to 8,192 tokens. Bars grow from 3.80 to 15.78 seconds. 7 dots are repeats of some chunks. The estimate by operations, a thin line, ends near 7.1 seconds.">
  <line x1="50" y1="230.0" x2="665" y2="230.0" class="f-plain"/>
  <text x="42.0" y="234.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0</text>
  <line x1="50" y1="181.0" x2="665" y2="181.0" class="f-plain"/>
  <text x="42.0" y="185.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">4</text>
  <line x1="50" y1="132.0" x2="665" y2="132.0" class="f-plain"/>
  <text x="42.0" y="136.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">8</text>
  <line x1="50" y1="83.0" x2="665" y2="83.0" class="f-plain"/>
  <text x="42.0" y="87.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">12</text>
  <line x1="50" y1="34.0" x2="665" y2="34.0" class="f-plain"/>
  <text x="42.0" y="38.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">16</text>
  <rect x="55.0" y="183.4" width="28.4" height="46.6" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <rect x="93.4" y="176.7" width="28.4" height="53.3" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="107.7" y="246.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1,024</text>
  <rect x="131.9" y="168.1" width="28.4" height="61.9" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <rect x="170.3" y="148.7" width="28.4" height="81.3" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="184.5" y="246.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">2,048</text>
  <rect x="208.8" y="151.2" width="28.4" height="78.8" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <rect x="247.2" y="145.3" width="28.4" height="84.7" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="261.4" y="246.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">3,072</text>
  <rect x="285.6" y="139.3" width="28.4" height="90.7" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <rect x="324.1" y="136.3" width="28.4" height="93.7" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="338.3" y="246.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">4,096</text>
  <rect x="362.5" y="128.6" width="28.4" height="101.4" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <rect x="400.9" y="108.6" width="28.4" height="121.4" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="415.2" y="246.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">5,120</text>
  <rect x="439.4" y="80.2" width="28.4" height="149.8" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <rect x="477.8" y="60.5" width="28.4" height="169.5" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="492.0" y="246.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">6,144</text>
  <rect x="516.3" y="62.2" width="28.4" height="167.8" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <rect x="554.7" y="64.2" width="28.4" height="165.8" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="568.9" y="246.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">7,168</text>
  <rect x="593.1" y="53.3" width="28.4" height="176.7" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <rect x="631.6" y="36.7" width="28.4" height="193.3" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="645.8" y="246.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">8,192</text>
  <polyline points="69.2,183.4 107.7,180.8 146.1,178.1 184.5,175.4 223.0,172.7 261.4,170.0 299.8,167.3 338.3,164.6 376.7,161.9 415.2,159.2 453.6,156.5 492.0,153.8 530.5,151.1 568.9,148.4 607.3,145.7 645.8,143.0" style="fill:none;stroke:var(--ink);stroke-width:1.5"/>
  <circle cx="645.8" cy="41.9" r="4" style="fill:var(--ink);stroke:none"/>
  <circle cx="69.2" cy="182.2" r="4" style="fill:var(--ink);stroke:none"/>
  <circle cx="453.6" cy="81.0" r="4" style="fill:var(--ink);stroke:none"/>
  <circle cx="223.0" cy="143.8" r="4" style="fill:var(--ink);stroke:none"/>
  <circle cx="530.5" cy="72.7" r="4" style="fill:var(--ink);stroke:none"/>
  <circle cx="338.3" cy="115.5" r="4" style="fill:var(--ink);stroke:none"/>
  <circle cx="415.2" cy="94.2" r="4" style="fill:var(--ink);stroke:none"/>
  <text x="69.2" y="171.4" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">3.80</text>
  <text x="10.0" y="14.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">seconds per 512 tokens</text>
  <text x="665.0" y="266.0" text-anchor="end" class="f-label f-muted" style="font-size:10px">tokens read so far</text>
  <rect x="50.0" y="278.0" width="12.0" height="12.0" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="68.0" y="288.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">measured</text>
  <circle cx="196" cy="284" r="4" style="fill:var(--ink);stroke:none"/>
  <text x="206.0" y="288.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">repeat</text>
  <line x1="320" y1="284" x2="344" y2="284" style="stroke:var(--ink);stroke-width:1.5"/>
  <text x="352.0" y="288.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">estimate by operations</text>
</svg>
<figcaption>Time of every chunk of 512 tokens in one pass. The estimate starts from the measured first chunk and grows as the operation count says.</figcaption>
</figure>

The estimate is the thin line, the bars leave it at the third chunk. With a straight line through all 16 chunks the attention part equals the rest at 1,538 tokens. With a line through the first 8 chunks only, it is 3,151 tokens. The estimate said 8,320. I wrote in advance that a difference of more than 1.5 times means a bad estimate. It was off by 2.6 times at least.

My other criterion failed too. I wanted R² above 0.98 for a straight line and got 0.956. A repeat of 7 chunks says part of it is noise. Chunks at both ends came back within 3%. But the one that ends at 4,096 took 7.65 s in the first pass and 9.35 s in the repeat, while the load average on the 4 cores was about 6.

Then I ran the whole thing a second time on the same machine and it did not agree chunk by chunk. Single chunks moved from minus 27% to plus 46% and R² fell to 0.86. The crossing came out at 3,078 tokens with all chunks and 2,605 with the first 8. I changed nothing between the runs. Most likely the reason is the neighbours, the virtual machine lost 6 to 15% of its time to steal during that run. Over both runs the crossing is somewhere between 1,500 and 3,200 tokens. The estimate of 8,320 is wrong in both.

I think the mistake is that I counted operations as if they cost the same. From the first fit everything that does not depend on depth runs at 105 to 150 billion operations per second. Attention over the f16 cache runs at 28 to 40. It also includes softmax, which I did not count at all.

The whole 8,192 tokens took 149.9 s in the first run. Doubling from 512 to 1,024 multiplies the time by 2.15 and doubling from 4,096 to 8,192 by 3.11. A pure square would give 4. So on this machine it still looks almost linear near 1,000 tokens and gets closer to the square only towards 8,000.

I also tried flash attention, the option that is supposed to help. On this build it was slower, 66.2 s against 48.2 s for the first 4,096 tokens. In the second run it was 74.0 s against 57.3 s. In the source the CPU version takes one query row at a time and walks the whole cache for it. Per cached token it does one dot product of 64 numbers and one exp. It even skips the masked half that the default path computes and throws away. The default path does its work as matrix multiplications in blocks. Why the row by row loop loses here I did not measure.

## Every output token pays too

I expected the generation to almost not notice the depth. My guess was at most 20% more at 8,192, because the cache there is 100 MB against 676 MB of weights, which is 15%.

| tokens in cache | ms per output token |
|---|---|
| 512 | 23.4 |
| 1,024 | 24.7 |
| 2,048 | 29.9 |
| 4,096 | 34.4 |
| 8,192 | 49.2 |

It is 2.1 times more, the repeat at 8,192 gave 51.6 ms. In the second run the short depths were noisy with 36.2 ms at 512. There the ratio was 1.5, still far above my 20%. My guess probably failed because it counted only the bytes read and forgot the multiplication. If all 26 extra milliseconds at 8,192 are attention, that is about 26 billion operations per second. It is a bit below what I got from the prefill.

<figure class="fig">
<svg viewBox="0 0 680 266" role="img" aria-label="Median time of one output token with 512, 1,024, 2,048, 4,096 and 8,192 tokens in the cache: 23.4, 24.7, 29.9, 34.4 and 49.2 ms. A dashed mark at 28.1 ms shows the guess of plus 20 percent at 8,192.">
  <line x1="50" y1="220.0" x2="560" y2="220.0" class="f-plain"/>
  <text x="42.0" y="224.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0</text>
  <line x1="50" y1="158.0" x2="560" y2="158.0" class="f-plain"/>
  <text x="42.0" y="162.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">20</text>
  <line x1="50" y1="96.0" x2="560" y2="96.0" class="f-plain"/>
  <text x="42.0" y="100.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">40</text>
  <line x1="50" y1="34.0" x2="560" y2="34.0" class="f-plain"/>
  <text x="42.0" y="38.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">60</text>
  <rect x="72.0" y="147.4" width="58.0" height="72.6" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="101.0" y="141.4" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">23.4</text>
  <text x="101.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">512</text>
  <rect x="174.0" y="143.4" width="58.0" height="76.6" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="203.0" y="137.4" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">24.7</text>
  <text x="203.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1,024</text>
  <rect x="276.0" y="127.3" width="58.0" height="92.7" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="305.0" y="121.3" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">29.9</text>
  <text x="305.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">2,048</text>
  <rect x="378.0" y="113.4" width="58.0" height="106.6" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="407.0" y="107.4" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">34.4</text>
  <text x="407.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">4,096</text>
  <rect x="480.0" y="67.4" width="58.0" height="152.6" style="fill:var(--accent);opacity:0.55;stroke:none"/>
  <text x="509.0" y="61.4" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">49.2</text>
  <text x="509.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">8,192</text>
  <line x1="466" y1="132.9" x2="570" y2="132.9" style="stroke:var(--ink);stroke-width:1.5;stroke-dasharray:4 3"/>
  <text x="576.0" y="136.9" text-anchor="start" class="f-label f-ink" style="font-size:10px">my guess</text>
  <text x="10.0" y="14.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">ms per output token</text>
  <text x="560.0" y="256.0" text-anchor="end" class="f-label f-muted" style="font-size:10px">tokens in the cache</text>
</svg>
<figcaption>Output token, median of 9. The dashed mark is my guess for 8,192 made before the run.</figcaption>
</figure>

## 12 KB per token

One token of text is about 4 bytes. In this cache it is 12,288 bytes, the log of llama.cpp reports 96.75 MiB for 8,256 cells and the formula gives exactly that. The model has 2 heads for keys and values instead of 14, which is 7 times less. For Llama 3.1 8B the same formula gives 131,072 bytes per token, 16 GiB for 128K tokens.

Keeping it is cheap. I wrote the state at 8,192 tokens to a file and restored it. Reading the file and loading it back took 0.158 s against 149.9 s of prefill, 949 times faster. I had just written the file, so most likely it came from the page cache. A cold disk would be slower. The logits of the next token after a restore differ from the original by 0.0, I checked this at 512 tokens restoring from memory.

## What the bill has to do with it

A chat sends the whole history every time. I took 16 turns with 200 tokens of question and 300 of answer, 8,000 tokens of text at the end. The requests add up to 63,200 input tokens, 60,000 of them are history sent again. With 8 turns it is 15,600. So twice the turns are 4.05 times the input, with any model, even one where attention costs nothing. This part of the square comes from resending the history. Providers already charge for it per token.

<figure class="fig">
<svg viewBox="0 0 680 270" role="img" aria-label="Input tokens of 16 requests of one chat. Each request has 200 new tokens, drawn in accent color, and the history before it, from 0 to 7,500 tokens. The sum is 63,200 tokens, 60,000 of them history.">
  <line x1="60" y1="220.0" x2="665" y2="220.0" class="f-plain"/>
  <text x="52.0" y="224.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0</text>
  <line x1="60" y1="173.5" x2="665" y2="173.5" class="f-plain"/>
  <text x="52.0" y="177.5" text-anchor="end" class="f-mono f-muted" style="font-size:11px">2,000</text>
  <line x1="60" y1="127.0" x2="665" y2="127.0" class="f-plain"/>
  <text x="52.0" y="131.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">4,000</text>
  <line x1="60" y1="80.5" x2="665" y2="80.5" class="f-plain"/>
  <text x="52.0" y="84.5" text-anchor="end" class="f-mono f-muted" style="font-size:11px">6,000</text>
  <line x1="60" y1="34.0" x2="665" y2="34.0" class="f-plain"/>
  <text x="52.0" y="38.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">8,000</text>
  <rect x="65.0" y="215.3" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="78.9" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1</text>
  <rect x="102.8" y="208.4" width="27.8" height="11.6" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="102.8" y="203.7" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="116.7" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">2</text>
  <rect x="140.6" y="196.8" width="27.8" height="23.3" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="140.6" y="192.1" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="154.5" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">3</text>
  <rect x="178.4" y="185.1" width="27.8" height="34.9" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="178.4" y="180.5" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="192.3" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">4</text>
  <rect x="216.3" y="173.5" width="27.8" height="46.5" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="216.3" y="168.8" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="230.2" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">5</text>
  <rect x="254.1" y="161.9" width="27.8" height="58.1" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="254.1" y="157.2" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="268.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">6</text>
  <rect x="291.9" y="150.3" width="27.8" height="69.8" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="291.9" y="145.6" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="305.8" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">7</text>
  <rect x="329.7" y="138.6" width="27.8" height="81.4" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="329.7" y="134.0" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="343.6" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">8</text>
  <rect x="367.5" y="127.0" width="27.8" height="93.0" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="367.5" y="122.3" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="381.4" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">9</text>
  <rect x="405.3" y="115.4" width="27.8" height="104.6" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="405.3" y="110.7" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="419.2" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">10</text>
  <rect x="443.1" y="103.8" width="27.8" height="116.3" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="443.1" y="99.1" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="457.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">11</text>
  <rect x="480.9" y="92.1" width="27.8" height="127.9" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="480.9" y="87.5" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="494.8" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">12</text>
  <rect x="518.8" y="80.5" width="27.8" height="139.5" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="518.8" y="75.8" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="532.7" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">13</text>
  <rect x="556.6" y="68.9" width="27.8" height="151.1" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="556.6" y="64.2" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="570.5" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">14</text>
  <rect x="594.4" y="57.3" width="27.8" height="162.8" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="594.4" y="52.6" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="608.3" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">15</text>
  <rect x="632.2" y="45.6" width="27.8" height="174.4" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <rect x="632.2" y="41.0" width="27.8" height="4.7" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="646.1" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">16</text>
  <text x="10.0" y="14.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">input tokens per request</text>
  <text x="665.0" y="256.0" text-anchor="end" class="f-label f-muted" style="font-size:10px">turn</text>
  <rect x="60.0" y="246.0" width="12.0" height="12.0" style="fill:var(--muted);opacity:0.45;stroke:none"/>
  <text x="78.0" y="256.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">history sent again</text>
  <rect x="300.0" y="246.0" width="12.0" height="12.0" style="fill:var(--accent);opacity:1;stroke:none"/>
  <text x="318.0" y="256.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">new tokens</text>
</svg>
<figcaption>Input of every request in a chat of 16 turns. Grey is history sent again, the accent strip is 200 new tokens.</figcaption>
</figure>

By the prices of this week gpt-4o charges $0.158 for that input and $0.048 for the answers. On October 1 OpenAI added automatic caching, half price for a repeated prefix from 1,024 tokens. With it the input is $0.091. Claude 3.5 Sonnet with its caching goes from 19 cents to about 5, cache reads are 10% of the price and writes 125%.

I put the same chat through my fit, so these are modelled numbers. With history recomputed every time it is 822 s of prefill, with the cache kept it is 54 s. That is 15 times less, while the discounts above are between 1.7 and 4 times. A provider also has to keep 12 KB or 128 KB per token somewhere between my messages. OpenAI usually clears it after 5 to 10 minutes of silence, DeepSeek has kept such a cache on disk since August.

Price lists I read are flat up to a point. Gemini 1.5 Pro is $1.25 per million up to 128K tokens and $2.50 above, the only step I saw on 3 pages.

## What I did not check

I measured only a 0.5B model in q8_0 on a CPU. On a GPU the speeds are different, the crossing point will move and I can't say where. I did not go above 8,192. For Llama 3.1 8B the same estimate gives 26,624 tokens, after this run I don't trust it. My chat numbers assume that the cached prefix is the whole previous request, what providers do inside I only know from their pages. A single chunk here moved by 46% between 2 runs on a shared server, so the 1,538 from the first run I would not quote without the range next to it.
