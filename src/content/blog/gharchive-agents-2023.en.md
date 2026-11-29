---
title: "In 44 hours of GitHub events the year of agents is 12 new repositories out of 287,076"
description: "I streamed 44 sampled hours of GH Archive from 2023 and the same hours of 2022 and counted new repositories and stars that mention agents or LLMs. New repositories with LLM words grew about 27 times, the word agent only 1.45 times, and only 12 of 287,076 new repositories are LLM agents. The agent wave is in the stars: 3.14% of all stars in April, 0.67% to 1.32% from May to November."
date: 2023-12-09
lang: en
translationKey: gharchive-agents-2023
tags: ["agents", "llm", "open-data"]
---

In the hour that starts at 17:00 UTC on April 14, 2023, people on GitHub gave 8,842 stars. 353 of them went to `Torantulino/Auto-GPT`, so every 25th star on the whole site was for one repository. In the same hour 7,633 repositories were created. 4 of them have the word "agent" or the name of an agent project. One is called `git-agent`, one plays the board game Breakthrough. The other 2 are called `Auto-GPT` and `agentGPT`, belong to people I have never heard of and have no description.

I kept repeating that 2023 is the year of agents. I had no number behind it, only my own feed, where every week somebody shows a new one. A year ago I [did the same kind of check](https://dimhold.by/blog/github-archive-ai-repos/) for AI repositories. There the stars and the new repositories did not agree. So I went to the same archive with the new word.

## How I counted

GH Archive records public GitHub events, one gzipped file per hour. I took a seeded sample. For each month from January to November there are 4 hours, one from each quarter of the day UTC. The day is random, from 1 to 28. The same hours were taken in 2022. That is 88 hours and 55 GB of JSON after unpacking for both years. `curl` and a Python 3.11 script read it as a stream, the raw JSON was never written to disk.

A new repository is a `CreateEvent` with `ref_type` equal to `repository`. The event has the name and the description at the moment of creation. A star is a `WatchEvent` and it has only the name. There is no way to read there what the repository is about.

The labels were written before the first count:

- Agent: the word agent, agents or agentic in the name or description. Plus a list of known projects like BabyAGI, MetaGPT or GPT Engineer, because their names often do not contain the word.
- LLM: GPT, ChatGPT, OpenAI except Gym, LangChain, LLaMA, Claude, LLM and a few more.

I also wrote down what I expected. Mentions of LLM grow more than 5 times. The word "agent" more than doubles. In April agents take several percent of all stars and by November less than half of that.

## Stars

<figure class="fig">
<svg viewBox="0 0 680 276" role="img" aria-label="Share of all stars in the sample that went to repositories with an agent name, by month. 2022 stays between 0.04 and 0.09 percent. 2023: Jan 0.06, Feb 0.04, Mar 0.04, Apr 3.14, May 0.74, Jun 1.24, Jul 0.67, Aug 0.83, Sep 1.18, Oct 1.32, Nov 0.70.">
  <line x1="52" y1="220.0" x2="668" y2="220.0" class="f-plain"/>
  <text x="44.0" y="224.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0.0</text>
  <line x1="52" y1="193.4" x2="668" y2="193.4" class="f-plain"/>
  <text x="44.0" y="197.4" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0.5</text>
  <line x1="52" y1="166.9" x2="668" y2="166.9" class="f-plain"/>
  <text x="44.0" y="170.9" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1.0</text>
  <line x1="52" y1="140.3" x2="668" y2="140.3" class="f-plain"/>
  <text x="44.0" y="144.3" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1.5</text>
  <line x1="52" y1="113.7" x2="668" y2="113.7" class="f-plain"/>
  <text x="44.0" y="117.7" text-anchor="end" class="f-mono f-muted" style="font-size:11px">2.0</text>
  <line x1="52" y1="87.1" x2="668" y2="87.1" class="f-plain"/>
  <text x="44.0" y="91.1" text-anchor="end" class="f-mono f-muted" style="font-size:11px">2.5</text>
  <line x1="52" y1="60.6" x2="668" y2="60.6" class="f-plain"/>
  <text x="44.0" y="64.6" text-anchor="end" class="f-mono f-muted" style="font-size:11px">3.0</text>
  <line x1="52" y1="34.0" x2="668" y2="34.0" class="f-plain"/>
  <text x="44.0" y="38.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">3.5</text>
  <rect x="60.0" y="215.3" width="8.0" height="4.7" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="70.0" y="216.8" width="30.0" height="3.2" style="fill:var(--accent);stroke:none"/>
  <text x="85.0" y="211.8" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0.06</text>
  <text x="80.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Jan</text>
  <rect x="116.0" y="216.6" width="8.0" height="3.4" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="126.0" y="217.7" width="30.0" height="2.3" style="fill:var(--accent);stroke:none"/>
  <text x="141.0" y="212.7" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0.04</text>
  <text x="136.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Feb</text>
  <rect x="172.0" y="216.4" width="8.0" height="3.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="182.0" y="217.8" width="30.0" height="2.2" style="fill:var(--accent);stroke:none"/>
  <text x="197.0" y="212.8" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0.04</text>
  <text x="192.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Mar</text>
  <rect x="228.0" y="217.9" width="8.0" height="2.1" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="238.0" y="52.9" width="30.0" height="167.1" style="fill:var(--accent);stroke:none"/>
  <text x="253.0" y="47.9" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">3.14</text>
  <text x="248.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Apr</text>
  <rect x="284.0" y="217.0" width="8.0" height="3.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="294.0" y="180.4" width="30.0" height="39.6" style="fill:var(--accent);stroke:none"/>
  <text x="309.0" y="175.4" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0.74</text>
  <text x="304.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">May</text>
  <rect x="340.0" y="216.8" width="8.0" height="3.2" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="350.0" y="154.2" width="30.0" height="65.8" style="fill:var(--accent);stroke:none"/>
  <text x="365.0" y="149.2" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">1.24</text>
  <text x="360.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Jun</text>
  <rect x="396.0" y="215.8" width="8.0" height="4.2" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="406.0" y="184.5" width="30.0" height="35.5" style="fill:var(--accent);stroke:none"/>
  <text x="421.0" y="179.5" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0.67</text>
  <text x="416.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Jul</text>
  <rect x="452.0" y="216.7" width="8.0" height="3.3" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="462.0" y="176.1" width="30.0" height="43.9" style="fill:var(--accent);stroke:none"/>
  <text x="477.0" y="171.1" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0.83</text>
  <text x="472.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Aug</text>
  <rect x="508.0" y="217.4" width="8.0" height="2.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="518.0" y="157.2" width="30.0" height="62.8" style="fill:var(--accent);stroke:none"/>
  <text x="533.0" y="152.2" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">1.18</text>
  <text x="528.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Sep</text>
  <rect x="564.0" y="216.5" width="8.0" height="3.5" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="574.0" y="150.0" width="30.0" height="70.0" style="fill:var(--accent);stroke:none"/>
  <text x="589.0" y="145.0" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">1.32</text>
  <text x="584.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Oct</text>
  <rect x="620.0" y="216.1" width="8.0" height="3.9" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="630.0" y="182.6" width="30.0" height="37.4" style="fill:var(--accent);stroke:none"/>
  <text x="645.0" y="177.6" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0.70</text>
  <text x="640.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Nov</text>
  <text x="10.0" y="16.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">repositories with an agent name, % of all stars</text>
  <rect x="52.0" y="252.0" width="12.0" height="12.0" style="fill:var(--accent);stroke:none"/>
  <text x="70.0" y="262.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">2023</text>
  <rect x="382.0" y="252.0" width="12.0" height="12.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="400.0" y="262.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">2022</text>
</svg>
<figcaption>WatchEvent, 4 hours per month. The thin bar is the same hours of 2022. More than half of April went to a single repository.</figcaption>
</figure>

In 2022 repositories with an agent name got 191 of 298,485 stars, 0.06%. I looked at who they are. The first one is `mack-a/v2ray-agent`, a script that installs a proxy. Then come `sonic-agent` for testing phones and Unity ML-Agents. The word was used for other things long before LLM.

From January to March 2023 nothing changes, 58 stars in 12 hours. From April to November it is 3,257 stars in 32 hours. Per hour it goes from 4.8 to 101.8.

April is 3.14% of all stars, so my "several percent" was right. November is 0.70%, also as expected. But I thought of it as a spike that dies and that is a wrong picture. From May to November the share is between 0.67% and 1.32% and every few months other projects carry it. In June it is `gpt-engineer` with 372 stars of 510. In September Open Interpreter and ChatDev come first, in October `gpt-pilot` and `microsoft/autogen`.

`Auto-GPT` was in my table of stars 3 times and I had to look twice to see why. An event stores the name the repository had at that moment. This one started as `Torantulino/Auto-GPT` with 624 stars. Later it is `Significant-Gravitas/Auto-GPT` with 227 and then `Significant-Gravitas/AutoGPT` with 34, together more than a quarter of all 3,315. By name alone it looks as if the first one was abandoned in April.

The head is heavy. 286 names got a star, 174 of them exactly one. The first 10 have 68% of the stars.

## New repositories

Mentions of LLM went from 46 new repositories in the 2022 hours to 1,217 in the 2023 hours. The total is almost the same, 288,108 and 287,076, so it is about 27 times more. If I resample the hours, the 95% interval is from 19 to 40, so the size is rough, but nobody would miss it. The last of my 2022 hours is from November 27, a few days before ChatGPT came out. And the 46 of 2022 are generous, the regex also took a modified gravity code called `mgpt`, so the real jump is if anything bigger.

The word "agent" went from 61 to 88. The ratio is 1.45, the interval from 1.04 to 2.08. I expected more than 2 times. My 2 is barely inside it. With only the repositories that have a description, the denominator of my old article, the ratio is the same 1.45 and LLM is 21 times.

<figure class="fig">
<svg viewBox="0 0 680 276" role="img" aria-label="Share of new repositories by month of 2023. With an LLM in the name or description: Jan 0.24, Feb 0.37, Mar 0.63, Apr 0.64, May 0.56, Jun 0.45, Jul 0.46, Aug 0.41, Sep 0.26, Oct 0.33, Nov 0.33. The word agent in any meaning stays between 0.02 and 0.05 percent.">
  <line x1="52" y1="220.0" x2="668" y2="220.0" class="f-plain"/>
  <text x="44.0" y="224.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0.0</text>
  <line x1="52" y1="173.5" x2="668" y2="173.5" class="f-plain"/>
  <text x="44.0" y="177.5" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0.2</text>
  <line x1="52" y1="127.0" x2="668" y2="127.0" class="f-plain"/>
  <text x="44.0" y="131.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0.4</text>
  <line x1="52" y1="80.5" x2="668" y2="80.5" class="f-plain"/>
  <text x="44.0" y="84.5" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0.6</text>
  <line x1="52" y1="34.0" x2="668" y2="34.0" class="f-plain"/>
  <text x="44.0" y="38.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0.8</text>
  <rect x="60.0" y="213.3" width="8.0" height="6.7" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="70.0" y="164.1" width="30.0" height="55.9" style="fill:var(--accent);stroke:none"/>
  <text x="85.0" y="159.1" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0.24</text>
  <text x="80.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Jan</text>
  <rect x="116.0" y="216.1" width="8.0" height="3.9" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="126.0" y="134.8" width="30.0" height="85.2" style="fill:var(--accent);stroke:none"/>
  <text x="141.0" y="129.8" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0.37</text>
  <text x="136.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Feb</text>
  <rect x="172.0" y="214.6" width="8.0" height="5.4" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="182.0" y="72.8" width="30.0" height="147.2" style="fill:var(--accent);stroke:none"/>
  <text x="197.0" y="67.8" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0.63</text>
  <text x="192.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Mar</text>
  <rect x="228.0" y="213.1" width="8.0" height="6.9" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="238.0" y="72.0" width="30.0" height="148.0" style="fill:var(--accent);stroke:none"/>
  <text x="253.0" y="67.0" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0.64</text>
  <text x="248.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Apr</text>
  <rect x="284.0" y="212.1" width="8.0" height="7.9" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="294.0" y="89.3" width="30.0" height="130.7" style="fill:var(--accent);stroke:none"/>
  <text x="309.0" y="84.3" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0.56</text>
  <text x="304.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">May</text>
  <rect x="340.0" y="215.6" width="8.0" height="4.4" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="350.0" y="114.9" width="30.0" height="105.1" style="fill:var(--accent);stroke:none"/>
  <text x="365.0" y="109.9" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0.45</text>
  <text x="360.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Jun</text>
  <rect x="396.0" y="208.1" width="8.0" height="11.9" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="406.0" y="114.2" width="30.0" height="105.8" style="fill:var(--accent);stroke:none"/>
  <text x="421.0" y="109.2" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0.46</text>
  <text x="416.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Jul</text>
  <rect x="452.0" y="214.0" width="8.0" height="6.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="462.0" y="124.9" width="30.0" height="95.1" style="fill:var(--accent);stroke:none"/>
  <text x="477.0" y="119.9" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0.41</text>
  <text x="472.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Aug</text>
  <rect x="508.0" y="212.2" width="8.0" height="7.8" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="518.0" y="158.7" width="30.0" height="61.3" style="fill:var(--accent);stroke:none"/>
  <text x="533.0" y="153.7" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0.26</text>
  <text x="528.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Sep</text>
  <rect x="564.0" y="210.8" width="8.0" height="9.2" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="574.0" y="143.4" width="30.0" height="76.6" style="fill:var(--accent);stroke:none"/>
  <text x="589.0" y="138.4" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0.33</text>
  <text x="584.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Oct</text>
  <rect x="620.0" y="211.2" width="8.0" height="8.8" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="630.0" y="143.4" width="30.0" height="76.6" style="fill:var(--accent);stroke:none"/>
  <text x="645.0" y="138.4" text-anchor="middle" class="f-mono f-ink" style="font-size:10px">0.33</text>
  <text x="640.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Nov</text>
  <text x="10.0" y="16.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">% of new repositories</text>
  <rect x="52.0" y="252.0" width="12.0" height="12.0" style="fill:var(--accent);stroke:none"/>
  <text x="70.0" y="262.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">an LLM in the name or description</text>
  <rect x="382.0" y="252.0" width="12.0" height="12.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="400.0" y="262.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">the word agent, any meaning</text>
</svg>
<figcaption>CreateEvent, 4 hours per month of 2023. The thin bars are on the same scale.</figcaption>
</figure>

Then I read all 88 by eye. There is a Pacman player, a site of an estate agent, a test site for Azure DevOps build agents, Valorant characters and biometric ID cards for civil servants in Kinshasa. With the LLM words or a known project there are 12. 7 of these 12 have the name of somebody else's project, like `autogpt-scripts` or `gpt-engineer-deploy`. If I am as generous as I can and add everything that looks like an LLM agent without saying so, it is 22. In both cases it is less than one in 10,000 new repositories.

<figure class="fig">
<svg viewBox="0 0 680 238" role="img" aria-label="What the 1,217 new LLM repositories of 2023 mention: chatgpt 539, openai 172, bot 104, langchain 62, clone 36, llama 26, assistant 18, plugin, extension 18, agent 12.">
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
<figcaption>One repository may be counted in several rows. The last row is the overlap of the LLM group with the agent label.</figcaption>
</figure>

The largest group of the 1,217 LLM repositories is ChatGPT, 539 say it by name and 104 are some kind of bot. Agents are 12, fewer than LangChain with 62. The share of LLM repositories was also higher in spring than now, 0.61% from March to May and 0.31% from September to November.

## Where the builders are

Maybe people fork an agent project instead of creating a new repository. A fork is a separate event and I had not counted it, so I went back for 8 of the hours, all of April and October. In April 234 of 10,347 forks were of agent projects, 2.26%. In October it was 54 of 7,716, 0.70%. The new LLM agents in these 8 hours are 5, one of them borderline.

So I would describe 2023 with other words. A small number of agent projects got a lot of stars and forks. New LLM repositories were most often about ChatGPT, at least by their names. GitHub's own Octoverse report from November counts generative AI projects by repository topics, which the owner must set. It gets growth of 248% in a year. I count words at the moment of creation. The numbers are not comparable, but both are about generative AI in general, not agents. I did not find the agents there either, except a mention of `Auto-GPT` among projects with a surge of first time contributors.

## What I did not check

- 44 hours a year is a small sample. A month is 4 hours and one busy hour of a launch moves it. 293 of 510 agent stars of June are from one hour.
- 70% of new repositories have no description, so a project called `demo` is invisible to me, whatever it does.
- Words in other languages and agents that call themselves an assistant or a copilot.
- Stars of projects with no hint in the name. I made the project list in December, so it already knows which projects became famous.
- Private repositories, where a company may build its agents.

I do not know if agents will move to new repositories later. I will run the same script in a year, we'll see.
