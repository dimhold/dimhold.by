---
title: "Friday commits break about as often, but 24% of the bad Friday ones live past 48 hours"
description: "I traced reverts in 16 open repositories back to the day the original change landed. Friday changes are reverted about as often as the others, but of the ones reverted within 7 days 23.7% stayed longer than 48 hours against 9.8% for Monday to Thursday."
date: 2016-06-05
lang: en
translationKey: friday-deploys
tags: ["git", "open-data", "statistics"]
---

`h24 [0.91, 0.834, 0.989]`. This is the first interval in my results file and it says that Friday is the safest working day to push. A change that landed on Friday had 9% lower odds of being reverted within 24 hours than a change from Monday to Thursday. The whole interval is below 1. I would like to show it to everybody who says "no deploys on Friday". But it misleads and I saw how much only when I looked at the 7 day window.

I have followed the Friday rule for years and I never asked where it comes from. It sounds right. There is research behind it. Śliwerski and his coauthors wrote about it in 2005, one of their papers is called "Don't Program on Fridays!". They traced changes that later needed a fix in Eclipse and Mozilla back to the day of the week. Eyolfson and coauthors did a similar analysis in 2011 on Linux and PostgreSQL and found that the day effect depends on the project. Both count bugs. I wanted something closer to a deploy that went wrong, so I counted reverts.

## What I counted

I don't know a public log of production deploys. The closest thing I found is the main branch of a repository. I took 21 big open repositories and read only their commit history. 4 of them are infrastructure where, as far as I know, a merge is close to a deploy. These are the Puppet code and the MediaWiki configuration of Wikimedia, plus 2 config repositories of OpenStack. The rest are ordinary projects like Chromium or Kubernetes.

By a landing I mean a commit on the line of first parents of the main branch, between June 1, 2014 and May 4, 2016. A revert is a commit whose subject starts with "Revert" or a similar word. A message with "This reverts commit" counts too. For each revert I looked for the original by hash and if that failed by the quoted title. If it was found, the original is marked as reverted on the day it landed. Reverts themselves are not landings.

The day of the original is the part that matters. A revert made on Monday says nothing about Monday, it may punish Friday. If I divide revert commits by the landings of the same day, Thursday is the worst with 3.53 per 100 and Friday has 3.35. The stream of public GitHub events only knows the day of the revert, so it can only give this kind of number and I did not use it.

The day of week is the committer's own clock. I wrote the rules down before the first table. The main window is 7 days. Friday is compared with Monday to Thursday inside each project with the odds ratio of Mantel and Haenszel. The interval comes from a bootstrap over project weeks, 500 repeats. If the upper end of it is below 1.25, I call the fear not confirmed.

## Rails had to go

My first table had Rails in it and I missed something. Rails showed 1,143 landings, all of them from December 31, 2015 on. Only 18.6% of the weeks had at least one landing. Elasticsearch had none at all in my window. At first I blamed `git log --first-parent`. I had believed it is simply the history of the main branch. For Rails the cause was my own shortcut, the same is true for Ansible and React. To save time I made shallow clones that start around May 2014. When a merge brings in a branch older than the cut, git keeps no parents for that merge. The line of first parents of Rails ends at such a merge on December 31, 2015. For Elasticsearch `--first-parent` really was the problem. From the head I used, its line of first parents goes into the history of another project that was merged in and never reaches 2014.

I set a threshold of 95% of weeks only after that table and 5 projects went out: Rails, Elasticsearch, Ansible, Angular and React. Only Angular lost weeks for a real reason, its history in my window simply starts later. The common result moved from 1.020 to 1.016.

There are 239,878 landings left. The script recognised 8,764 reverts and could not find the original for 1,222 of them, which is 14%. 5,883 landings were reverted within 7 days.

## Why I don't take the 24 hour window

More than half of the 24 hours after a typical Friday commit fall on Saturday. My guess is that fewer people are around to notice anything. I did not check it. What I know is that the short window compares a working day with mostly a day off. A window of 7 days contains every weekday once, whatever day you start from, so I take it as the main one.

<figure class="fig">
<svg viewBox="0 0 680 276" role="img" aria-label="Share of landings that were reverted later, by the weekday of landing from Monday to Sunday, weighted so that every weekday has the same mix of projects. Within 24 hours: 2.04, 2.05, 2.09, 2.13, 1.90, 1.67, 1.06 percent. Within 7 days: 2.49, 2.51, 2.59, 2.58, 2.59, 2.90, 1.70 percent.">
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
  <text x="75.0" y="96.3" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">2.04</text>
  <text x="112.0" y="70.4" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">2.49</text>
  <text x="93.6" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Mon</text>
  <rect x="145.1" y="101.0" width="34.0" height="119.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="182.1" y="74.3" width="34.0" height="145.7" style="fill:var(--accent);stroke:none"/>
  <text x="162.1" y="96.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">2.05</text>
  <text x="199.1" y="69.3" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">2.51</text>
  <text x="180.7" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Tue</text>
  <rect x="232.3" y="98.6" width="34.0" height="121.4" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="269.3" y="69.7" width="34.0" height="150.3" style="fill:var(--accent);stroke:none"/>
  <text x="249.3" y="93.6" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">2.09</text>
  <text x="286.3" y="64.7" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">2.59</text>
  <text x="267.9" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Wed</text>
  <rect x="319.4" y="96.4" width="34.0" height="123.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="356.4" y="69.9" width="34.0" height="150.1" style="fill:var(--accent);stroke:none"/>
  <text x="336.4" y="91.4" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">2.13</text>
  <text x="373.4" y="64.9" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">2.58</text>
  <text x="355.0" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Thu</text>
  <rect x="406.6" y="109.4" width="34.0" height="110.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="443.6" y="69.4" width="34.0" height="150.6" style="fill:var(--accent);stroke:none"/>
  <text x="423.6" y="104.4" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1.90</text>
  <text x="460.6" y="64.4" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">2.59</text>
  <text x="442.1" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Fri</text>
  <rect x="493.7" y="123.0" width="34.0" height="97.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="530.7" y="51.1" width="34.0" height="168.9" style="fill:var(--accent);stroke:none"/>
  <text x="510.7" y="118.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1.67</text>
  <text x="547.7" y="46.1" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">2.90</text>
  <text x="529.3" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Sat</text>
  <rect x="580.9" y="158.4" width="34.0" height="61.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="617.9" y="121.5" width="34.0" height="98.5" style="fill:var(--accent);stroke:none"/>
  <text x="597.9" y="153.4" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1.06</text>
  <text x="634.9" y="116.5" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">1.70</text>
  <text x="616.4" y="236.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Sun</text>
  <text x="10.0" y="16.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">% of landings, same project mix</text>
  <rect x="50.0" y="252.0" width="12.0" height="12.0" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="68.0" y="262.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">reverted within 24 h</text>
  <rect x="310.0" y="252.0" width="12.0" height="12.0" style="fill:var(--accent);stroke:none"/>
  <text x="328.0" y="262.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">reverted within 7 days</text>
</svg>
<figcaption>The same landings in 2 windows. In 24 hours Friday is below Monday to Thursday, in 7 days it is level with them. Weekends have few landings. About 67% of landings carry +0000, so if those committers sit in America, part of their Friday evening is counted as Saturday.</figcaption>
</figure>

With 7 days the odds ratio is 1.016 and the interval is from 0.951 to 1.087. With 30 days it is 1.014. For the infrastructure group it is 0.991, but from 0.788 to 1.261, a little over my limit, so by my own rule I don't know. Without Chromium it is 1.071, from 0.921 to 1.227. Friday looks worse in 10 of 16 projects, which is close to a coin.

<figure class="fig">
<svg viewBox="0 0 680 262" role="img" aria-label="Odds ratio of a revert, Friday against Monday to Thursday, with 95 percent intervals. all, 24 hours: 0.910 (0.834; 0.989). all, 7 days: 1.016 (0.951; 1.087). all, 30 days: 1.014 (0.949; 1.090). 7 days, UTC minus 8 h: 1.039 (0.964; 1.114). infrastructure, 7 days: 0.991 (0.788; 1.261). no Chromium, 7 days: 1.071 (0.921; 1.227). Chromium, 7 days: 0.991 (0.909; 1.077). own clock only, 7 days: 1.315 (1.051; 1.622).">
  <line x1="232.0" y1="16" x2="232.0" y2="236" class="f-plain"/>
  <text x="232.0" y="252.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">0.8</text>
  <line x1="296.0" y1="16" x2="296.0" y2="236" class="f-line"/>
  <text x="296.0" y="252.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1.0</text>
  <line x1="360.0" y1="16" x2="360.0" y2="236" class="f-plain"/>
  <text x="360.0" y="252.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1.2</text>
  <line x1="424.0" y1="16" x2="424.0" y2="236" class="f-plain"/>
  <text x="424.0" y="252.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1.4</text>
  <line x1="488.0" y1="16" x2="488.0" y2="236" class="f-plain"/>
  <text x="488.0" y="252.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1.6</text>
  <text x="188.0" y="36.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">all, 24 hours</text>
  <line x1="242.9" y1="32" x2="292.5" y2="32" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="267.2" cy="32" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="36.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0.91 (0.83; 0.99)</text>
  <text x="188.0" y="63.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">all, 7 days</text>
  <line x1="280.3" y1="59" x2="323.8" y2="59" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="301.1" cy="59" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="63.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1.02 (0.95; 1.09)</text>
  <text x="188.0" y="90.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">all, 30 days</text>
  <line x1="279.7" y1="86" x2="324.8" y2="86" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="300.5" cy="86" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="90.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1.01 (0.95; 1.09)</text>
  <text x="188.0" y="117.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">7 days, UTC minus 8 h</text>
  <line x1="284.5" y1="113" x2="332.5" y2="113" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="308.5" cy="113" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="117.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1.04 (0.96; 1.11)</text>
  <text x="188.0" y="144.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">infrastructure, 7 days</text>
  <line x1="228.2" y1="140" x2="379.5" y2="140" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="293.1" cy="140" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="144.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0.99 (0.79; 1.26)</text>
  <text x="188.0" y="171.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">no Chromium, 7 days</text>
  <line x1="270.7" y1="167" x2="368.6" y2="167" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="318.7" cy="167" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="171.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1.07 (0.92; 1.23)</text>
  <text x="188.0" y="198.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">Chromium, 7 days</text>
  <line x1="266.9" y1="194" x2="320.6" y2="194" style="stroke:var(--accent);stroke-width:2"/>
  <circle cx="293.1" cy="194" r="4" style="fill:var(--accent);stroke:none"/>
  <text x="672.0" y="198.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0.99 (0.91; 1.08)</text>
  <text x="188.0" y="225.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">own clock only, 7 days</text>
  <line x1="312.3" y1="221" x2="495.0" y2="221" style="stroke:var(--muted);stroke-width:2"/>
  <circle cx="396.8" cy="221" r="4" style="fill:var(--muted);stroke:none"/>
  <text x="672.0" y="225.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">1.31 (1.05; 1.62)</text>
</svg>
<figcaption>Friday against Monday to Thursday, odds ratio with 95% interval. Right of 1 means Friday is worse. The last row was not planned.</figcaption>
</figure>

## Where it does hurt

Then I looked at how long a bad change stays in the branch before the revert. The median is about the same, 4.4 hours for Friday against 4.0. The tail is different. Among the changes reverted within 7 days, 23.7% of the Friday ones (257 of 1,083) lived longer than 48 hours. For Monday to Thursday it is 9.8% (433 of 4,421). In the infrastructure group it is 26.7% against 11.3%, though on 101 Friday reverts only.

<figure class="fig">
<svg viewBox="0 0 680 230" role="img" aria-label="Share of reverted changes that stayed in the branch longer than 48 hours before the revert, by the weekday of landing: Mon 8.3%; Tue 9.3%; Wed 9.9%; Thu 11.2%; Fri 23.7%; Sat 33.2%; Sun 9.5%.">
  <line x1="50.0" y1="200.0" x2="660.0" y2="200.0" class="f-plain"/>
  <text x="42.0" y="204.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0</text>
  <line x1="50.0" y1="153.9" x2="660.0" y2="153.9" class="f-plain"/>
  <text x="42.0" y="157.9" text-anchor="end" class="f-mono f-muted" style="font-size:11px">10</text>
  <line x1="50.0" y1="107.8" x2="660.0" y2="107.8" class="f-plain"/>
  <text x="42.0" y="111.8" text-anchor="end" class="f-mono f-muted" style="font-size:11px">20</text>
  <line x1="50.0" y1="61.7" x2="660.0" y2="61.7" class="f-plain"/>
  <text x="42.0" y="65.7" text-anchor="end" class="f-mono f-muted" style="font-size:11px">30</text>
  <rect x="68.0" y="161.7" width="51.1" height="38.3" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="93.6" y="155.7" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">8.3</text>
  <text x="93.6" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Mon</text>
  <rect x="155.1" y="157.1" width="51.1" height="42.9" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="180.7" y="151.1" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">9.3</text>
  <text x="180.7" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Tue</text>
  <rect x="242.3" y="154.3" width="51.1" height="45.7" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="267.9" y="148.3" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">9.9</text>
  <text x="267.9" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Wed</text>
  <rect x="329.4" y="148.4" width="51.1" height="51.6" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="355.0" y="142.4" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">11.2</text>
  <text x="355.0" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Thu</text>
  <rect x="416.6" y="90.7" width="51.1" height="109.3" style="fill:var(--accent);stroke:none"/>
  <text x="442.1" y="84.7" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">23.7</text>
  <text x="442.1" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Fri</text>
  <rect x="503.7" y="46.9" width="51.1" height="153.1" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="529.3" y="40.9" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">33.2</text>
  <text x="529.3" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Sat</text>
  <rect x="590.9" y="156.2" width="51.1" height="43.8" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="616.4" y="150.2" text-anchor="middle" class="f-mono f-ink" style="font-size:11px">9.5</text>
  <text x="616.4" y="216.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">Sun</text>
  <text x="10.0" y="16.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">% longer than 48 h</text>
</svg>
<figcaption>Among changes reverted within 7 days, the share that stayed in the branch longer than 48 hours. Saturday has only 295 such changes, Sunday 84.</figcaption>
</figure>

So Friday breaks things about as often, but the bad change is more than twice as likely to stay in the branch longer than 48 hours. The old rule fits these numbers, but not for my reason. I would have said that on Friday people are tired and break more. In my data they don't break more often, the broken change just stays longer.

## What I don't trust

About 67% of the landings carry the offset +0000. For the most part they come from robots and review servers, in Chromium and V8 it is mostly the commit bot. If the people behind them sit in America, a Friday evening there is already Saturday in UTC. I don't know where they sit, so I shifted these landings by 8 hours as a check and the odds ratio moved to 1.039, from 0.964 to 1.114. The share above 48 hours moved from 23.7% to 29.1%, against 10.1%.

Then I kept only the 78,194 landings with a real offset and got 1.315, from 1.051 to 1.622. This one is above 1 and I did not plan it. It stands on 142 Friday reverts. Almost half of the Friday landings in this subset come from Homebrew and Kubernetes. In the same subset the landings after 16:00, the Friday evening everybody is afraid of, give 1.074. Before 16:00 it is 1.446. I can't explain it. I looked at 26 intervals, so a stray one is expected, but I would not swear that this is one of them. Chromium alone has 65% of the 7 day reverts and pulls the common number to itself.

The MediaWiki configuration of Wikimedia had 444 landings on Fridays against 692 to 1,077 on the other working days. It looks like a Friday rule works there. Its Friday changes are still not reverted less often, 5.41% against 4.14% within 7 days, on only 24 Friday reverts.

## What I did not check

A revert is a decision of people, so a bug fixed forward on Monday is invisible here. Reverts for other reasons, like a plan that changed, are counted. I did not look at the size of the changes, a Friday one may be smaller. A landing in Chromium is far from a release. With people on call for the weekend the 48 hour number would probably look different, but I have no such data.
