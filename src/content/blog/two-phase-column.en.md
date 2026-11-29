---
title: "A 1 ms ALTER TABLE stopped my table for 4.5 seconds"
description: "I measured the 2 phase column migration on PostgreSQL 9.4.4 under 100 requests per second. The one line ADD COLUMN with a default rewrote 1,000,000 rows in 2.9 s. A 1 ms ADD COLUMN behind an idle transaction stalled the table for 4.5 s. Batches by id tripled the primary key even with VACUUM, and lock_timeout below deadlock_timeout kept autovacuum alive for 167 tries."
date: 2015-10-04
lang: en
translationKey: two-phase-column
tags: ["databases", "reliability", "performance"]
---

This is the migration I see first in almost every review of a new column:

```sql
ALTER TABLE orders ADD COLUMN status text NOT NULL DEFAULT 'new';
```

On my test table with 1,000,000 rows it ran 2.9 seconds and nobody could read a single order during them. The known answer is to do it in 2 phases. Add the column empty, fill it in batches, put the constraint at the end. One of its 1 ms steps later stopped my table for longer than the one line did. I give this advice in reviews and I follow it, but I never measured which step saves what or what happens when the cheap step meets something else holding the table.

## The setup

PostgreSQL 9.4.4 built from source, `shared_buffers` 128 MB, `deadlock_timeout` at its default of 1 s. The table `orders` has 1,000,000 rows and takes 117.0 MB, with a primary key and an index on `customer_id`, 22.5 MB each. MB here is 10^6 bytes. A Python script sends 100 requests per second over 10 connections. Half are selects by id, half are updates of `amount` by id. Latency counts from the moment a request was due, so a wait behind a lock counts fully. On a quiet table the median is about 1 ms.

The seconds are from my machine and will be different on other hardware, but the table rewrite and the number of lock tries should repeat.

## One statement against 3

The one line rewrote the table. Its file changed and 195 MB went to WAL. It held `AccessExclusiveLock` from 2.85 to 3.03 s in 3 runs. In every run between 181 and 198 requests waited more than a second.

`ADD COLUMN status text` without a default took 1 ms in all 3 runs. `SET DEFAULT 'new'` after it took 1 or 2 ms. The old million rows still have NULL and have to be filled.

The obvious fill is one `UPDATE`. It takes only row locks, so I expected the reads to pass. It ran 7.9 s and wrote 500 MB of WAL. The longest request waited 7.0 s. The big `UPDATE` locks rows as it goes, so more and more of my random updates hit a locked row and waited for its commit. Depending on the run, within 1 to 3 s all 10 connections were stuck. The selects waited in my script behind the stuck update on their connection, not in the server. A connection pool would probably end the same way, but I did not test it.

The same fill in batches of 5,000 rows, each batch its own transaction, took 7.5 s and no request waited more than 24 ms. The WAL was about the same, 499 MB.

## What the batches leave

Autovacuum was off for this run. After the batches the table was 242.7 MB, twice as big, because every row now has a dead version. The primary key went from 22.5 to 67.2 MB. With no free space on the pages, 99.7% of the new versions went to other pages and got entries in both indexes.

The usual fix is `VACUUM` between batches, I ran it after every 10. In the end the table was 131.9 MB and the customer index stayed at 22.5 MB, but the primary key was again 67.2. `pgstatindex` shows its leaves went from 2,733 pages at 90% density to 8,162 pages at 30%. The batches walk in id order. The new entries of a batch go into the same few leaves as the old ones and these leaves split. `VACUUM` in 9.4 gives back only empty pages. Every page here keeps a third of its entries. The customer ids are scattered, every leaf gets a little and the 10% free space from the index build is enough. I did not expect the batches to hurt exactly the index they are ordered by.

<figure class="fig">
<svg viewBox="0 0 680 234" role="img" aria-label="Size of the table and its 2 indexes in megabytes. before: table 117.0, primary key 22.5, index on customer_id 22.5; add column default: table 126.1, primary key 22.5, index on customer_id 22.5; one update: table 243.1, primary key 67.5, index on customer_id 44.9; batches of 5,000: table 242.7, primary key 67.2, index on customer_id 44.9; batches + vacuum: table 131.9, primary key 67.2, index on customer_id 22.5.">
  <text x="180.0" y="30.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">before</text>
  <rect x="190.0" y="14" width="136.0" height="22" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="326.0" y="14" width="26.1" height="22" style="fill:var(--accent);stroke:none"/>
  <rect x="352.1" y="14" width="26.1" height="22" style="fill:var(--ink);opacity:0.8;stroke:none"/>
  <text x="386.3" y="30.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">162</text>
  <text x="180.0" y="68.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">add column default</text>
  <rect x="190.0" y="52" width="146.6" height="22" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="336.6" y="52" width="26.1" height="22" style="fill:var(--accent);stroke:none"/>
  <rect x="362.7" y="52" width="26.1" height="22" style="fill:var(--ink);opacity:0.8;stroke:none"/>
  <text x="396.8" y="68.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">171</text>
  <text x="180.0" y="106.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">one update</text>
  <rect x="190.0" y="90" width="282.5" height="22" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="472.5" y="90" width="78.4" height="22" style="fill:var(--accent);stroke:none"/>
  <rect x="551.0" y="90" width="52.2" height="22" style="fill:var(--ink);opacity:0.8;stroke:none"/>
  <text x="611.2" y="106.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">356</text>
  <text x="180.0" y="144.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">batches of 5,000</text>
  <rect x="190.0" y="128" width="282.0" height="22" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="472.0" y="128" width="78.1" height="22" style="fill:var(--accent);stroke:none"/>
  <rect x="550.2" y="128" width="52.2" height="22" style="fill:var(--ink);opacity:0.8;stroke:none"/>
  <text x="610.4" y="144.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">355</text>
  <text x="180.0" y="182.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">batches + vacuum</text>
  <rect x="190.0" y="166" width="153.3" height="22" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <rect x="343.3" y="166" width="78.1" height="22" style="fill:var(--accent);stroke:none"/>
  <rect x="421.4" y="166" width="26.1" height="22" style="fill:var(--ink);opacity:0.8;stroke:none"/>
  <text x="455.5" y="182.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">222</text>
  <rect x="60" y="210" width="12" height="12" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="78.0" y="220.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">table</text>
  <rect x="250" y="210" width="12" height="12" style="fill:var(--accent);stroke:none"/>
  <text x="268.0" y="220.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">primary key</text>
  <rect x="440" y="210" width="12" height="12" style="fill:var(--ink);opacity:0.8;stroke:none"/>
  <text x="458.0" y="220.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">index on customer_id</text>
</svg>
<figcaption>Table and indexes after each way to get the same column, 1,000,000 rows. The number on the right is the total in megabytes of 10^6 bytes.</figcaption>
</figure>

## The constraint at the end

In 9.4 `SET NOT NULL` is a full scan under `AccessExclusiveLock`, so it grows with the table. On my million rows it took 0.336 s the first time after the backfill and 0.089 s later. The cheaper path is a `CHECK (status IS NOT NULL)` added `NOT VALID`, it takes 1 ms. Then `VALIDATE CONSTRAINT` scans holding only `ShareUpdateExclusiveLock`, which does not block reads and writes. That lock for validation is new in 9.4. It took 0.12 s and no request waited more than 3 ms. The price is that the column stays nullable in the catalogue, a later `SET NOT NULL` scans again without looking at the check.

## The cheap step and the queue

The steps that take 1 ms still need `AccessExclusiveLock`. It has to wait for everyone who already holds the table. Here the table had 100,000 rows. I opened a transaction that read some orders and then stayed idle for 5 s, like a report somebody forgot to close. Half a second later the `ADD COLUMN` came. It waited 4.5 s and every new select and update queued behind it. In each of 3 runs about 440 of 535 requests waited more than 100 ms, the longest 4.5 s.

`lock_timeout` exists since 9.3. With `SET lock_timeout = '100ms'` and a pause of half a second between tries the `ALTER` failed 8 times and went through on the 9th. The longest request waited from 102 to 141 ms in 3 runs. With 2 s the stall was about 2 s.

<figure class="fig">
<svg viewBox="0 0 680 492" role="img" aria-label="Three timelines of the longest request in every 0.1 second, with 100 requests per second. Above, the ADD COLUMN that rewrites the table: the wait jumps to 2.9 seconds and falls in a straight line. In the middle, the ADD COLUMN that takes 1 ms but waits for an open transaction: the wait jumps to 4.5 seconds and falls the same way. Below, the same with lock_timeout 100 ms: 9 tries, small teeth of about 0.1 second.">
  <text x="60.0" y="36.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">add column not null default, 3.0 s of rewriting</text>
  <line x1="60" y1="154.0" x2="664" y2="154.0" class="f-plain"/>
  <text x="52.0" y="158.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0</text>
  <line x1="60" y1="110.0" x2="664" y2="110.0" class="f-plain"/>
  <text x="52.0" y="114.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">2</text>
  <line x1="60" y1="66.0" x2="664" y2="66.0" class="f-plain"/>
  <text x="52.0" y="70.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">4</text>
  <rect x="61.0" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="71.1" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="81.1" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="91.2" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="101.3" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="111.3" y="89.4" width="8.1" height="64.6" style="fill:var(--accent);stroke:none"/>
  <rect x="121.4" y="91.5" width="8.1" height="62.5" style="fill:var(--accent);stroke:none"/>
  <rect x="131.5" y="93.6" width="8.1" height="60.4" style="fill:var(--accent);stroke:none"/>
  <rect x="141.5" y="95.8" width="8.1" height="58.2" style="fill:var(--accent);stroke:none"/>
  <rect x="151.6" y="97.9" width="8.1" height="56.1" style="fill:var(--accent);stroke:none"/>
  <rect x="161.7" y="99.9" width="8.1" height="54.1" style="fill:var(--accent);stroke:none"/>
  <rect x="171.7" y="102.1" width="8.1" height="51.9" style="fill:var(--accent);stroke:none"/>
  <rect x="181.8" y="104.2" width="8.1" height="49.8" style="fill:var(--accent);stroke:none"/>
  <rect x="191.9" y="106.4" width="8.1" height="47.6" style="fill:var(--accent);stroke:none"/>
  <rect x="201.9" y="108.6" width="8.1" height="45.4" style="fill:var(--accent);stroke:none"/>
  <rect x="212.0" y="110.8" width="8.1" height="43.2" style="fill:var(--accent);stroke:none"/>
  <rect x="222.1" y="112.9" width="8.1" height="41.1" style="fill:var(--accent);stroke:none"/>
  <rect x="232.1" y="115.0" width="8.1" height="39.0" style="fill:var(--accent);stroke:none"/>
  <rect x="242.2" y="117.2" width="8.1" height="36.8" style="fill:var(--accent);stroke:none"/>
  <rect x="252.3" y="119.4" width="8.1" height="34.6" style="fill:var(--accent);stroke:none"/>
  <rect x="262.3" y="121.5" width="8.1" height="32.5" style="fill:var(--accent);stroke:none"/>
  <rect x="272.4" y="123.7" width="8.1" height="30.3" style="fill:var(--accent);stroke:none"/>
  <rect x="282.5" y="125.9" width="8.1" height="28.1" style="fill:var(--accent);stroke:none"/>
  <rect x="292.5" y="128.1" width="8.1" height="25.9" style="fill:var(--accent);stroke:none"/>
  <rect x="302.6" y="130.3" width="8.1" height="23.7" style="fill:var(--accent);stroke:none"/>
  <rect x="312.7" y="132.5" width="8.1" height="21.5" style="fill:var(--accent);stroke:none"/>
  <rect x="322.7" y="134.6" width="8.1" height="19.4" style="fill:var(--accent);stroke:none"/>
  <rect x="332.8" y="136.8" width="8.1" height="17.2" style="fill:var(--accent);stroke:none"/>
  <rect x="342.9" y="138.9" width="8.1" height="15.1" style="fill:var(--accent);stroke:none"/>
  <rect x="352.9" y="141.1" width="8.1" height="12.9" style="fill:var(--accent);stroke:none"/>
  <rect x="363.0" y="143.2" width="8.1" height="10.8" style="fill:var(--accent);stroke:none"/>
  <rect x="373.1" y="145.4" width="8.1" height="8.6" style="fill:var(--accent);stroke:none"/>
  <rect x="383.1" y="147.6" width="8.1" height="6.4" style="fill:var(--accent);stroke:none"/>
  <rect x="393.2" y="149.8" width="8.1" height="4.2" style="fill:var(--accent);stroke:none"/>
  <rect x="403.3" y="151.9" width="8.1" height="2.1" style="fill:var(--accent);stroke:none"/>
  <rect x="413.3" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="423.4" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="433.5" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="443.5" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="453.6" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="463.7" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="473.7" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="483.8" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="493.9" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="503.9" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="514.0" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="524.1" y="153.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <text x="60.0" y="184.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">1 ms add column behind an open transaction</text>
  <line x1="60" y1="302.0" x2="664" y2="302.0" class="f-plain"/>
  <text x="52.0" y="306.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0</text>
  <line x1="60" y1="258.0" x2="664" y2="258.0" class="f-plain"/>
  <text x="52.0" y="262.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">2</text>
  <line x1="60" y1="214.0" x2="664" y2="214.0" class="f-plain"/>
  <text x="52.0" y="218.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">4</text>
  <rect x="61.0" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="71.1" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="81.1" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="91.2" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="101.3" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="111.3" y="203.2" width="8.1" height="98.8" style="fill:var(--accent);stroke:none"/>
  <rect x="121.4" y="205.2" width="8.1" height="96.8" style="fill:var(--accent);stroke:none"/>
  <rect x="131.5" y="207.3" width="8.1" height="94.7" style="fill:var(--accent);stroke:none"/>
  <rect x="141.5" y="209.5" width="8.1" height="92.5" style="fill:var(--accent);stroke:none"/>
  <rect x="151.6" y="211.7" width="8.1" height="90.3" style="fill:var(--accent);stroke:none"/>
  <rect x="161.7" y="213.9" width="8.1" height="88.1" style="fill:var(--accent);stroke:none"/>
  <rect x="171.7" y="216.1" width="8.1" height="85.9" style="fill:var(--accent);stroke:none"/>
  <rect x="181.8" y="218.3" width="8.1" height="83.7" style="fill:var(--accent);stroke:none"/>
  <rect x="191.9" y="220.5" width="8.1" height="81.5" style="fill:var(--accent);stroke:none"/>
  <rect x="201.9" y="222.7" width="8.1" height="79.3" style="fill:var(--accent);stroke:none"/>
  <rect x="212.0" y="224.9" width="8.1" height="77.1" style="fill:var(--accent);stroke:none"/>
  <rect x="222.1" y="227.1" width="8.1" height="74.9" style="fill:var(--accent);stroke:none"/>
  <rect x="232.1" y="229.3" width="8.1" height="72.7" style="fill:var(--accent);stroke:none"/>
  <rect x="242.2" y="231.4" width="8.1" height="70.6" style="fill:var(--accent);stroke:none"/>
  <rect x="252.3" y="233.6" width="8.1" height="68.4" style="fill:var(--accent);stroke:none"/>
  <rect x="262.3" y="235.8" width="8.1" height="66.2" style="fill:var(--accent);stroke:none"/>
  <rect x="272.4" y="238.0" width="8.1" height="64.0" style="fill:var(--accent);stroke:none"/>
  <rect x="282.5" y="240.2" width="8.1" height="61.8" style="fill:var(--accent);stroke:none"/>
  <rect x="292.5" y="242.4" width="8.1" height="59.6" style="fill:var(--accent);stroke:none"/>
  <rect x="302.6" y="244.6" width="8.1" height="57.4" style="fill:var(--accent);stroke:none"/>
  <rect x="312.7" y="246.7" width="8.1" height="55.3" style="fill:var(--accent);stroke:none"/>
  <rect x="322.7" y="248.9" width="8.1" height="53.1" style="fill:var(--accent);stroke:none"/>
  <rect x="332.8" y="251.1" width="8.1" height="50.9" style="fill:var(--accent);stroke:none"/>
  <rect x="342.9" y="253.3" width="8.1" height="48.7" style="fill:var(--accent);stroke:none"/>
  <rect x="352.9" y="255.5" width="8.1" height="46.5" style="fill:var(--accent);stroke:none"/>
  <rect x="363.0" y="257.6" width="8.1" height="44.4" style="fill:var(--accent);stroke:none"/>
  <rect x="373.1" y="259.8" width="8.1" height="42.2" style="fill:var(--accent);stroke:none"/>
  <rect x="383.1" y="262.0" width="8.1" height="40.0" style="fill:var(--accent);stroke:none"/>
  <rect x="393.2" y="264.2" width="8.1" height="37.8" style="fill:var(--accent);stroke:none"/>
  <rect x="403.3" y="266.4" width="8.1" height="35.6" style="fill:var(--accent);stroke:none"/>
  <rect x="413.3" y="268.6" width="8.1" height="33.4" style="fill:var(--accent);stroke:none"/>
  <rect x="423.4" y="270.8" width="8.1" height="31.2" style="fill:var(--accent);stroke:none"/>
  <rect x="433.5" y="272.9" width="8.1" height="29.1" style="fill:var(--accent);stroke:none"/>
  <rect x="443.5" y="275.1" width="8.1" height="26.9" style="fill:var(--accent);stroke:none"/>
  <rect x="453.6" y="277.3" width="8.1" height="24.7" style="fill:var(--accent);stroke:none"/>
  <rect x="463.7" y="279.5" width="8.1" height="22.5" style="fill:var(--accent);stroke:none"/>
  <rect x="473.7" y="281.6" width="8.1" height="20.4" style="fill:var(--accent);stroke:none"/>
  <rect x="483.8" y="283.8" width="8.1" height="18.2" style="fill:var(--accent);stroke:none"/>
  <rect x="493.9" y="286.0" width="8.1" height="16.0" style="fill:var(--accent);stroke:none"/>
  <rect x="503.9" y="288.2" width="8.1" height="13.8" style="fill:var(--accent);stroke:none"/>
  <rect x="514.0" y="290.4" width="8.1" height="11.6" style="fill:var(--accent);stroke:none"/>
  <rect x="524.1" y="292.6" width="8.1" height="9.4" style="fill:var(--accent);stroke:none"/>
  <rect x="534.1" y="294.8" width="8.1" height="7.2" style="fill:var(--accent);stroke:none"/>
  <rect x="544.2" y="297.0" width="8.1" height="5.0" style="fill:var(--accent);stroke:none"/>
  <rect x="554.3" y="299.2" width="8.1" height="2.8" style="fill:var(--accent);stroke:none"/>
  <rect x="564.3" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="574.4" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="584.5" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="594.5" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="604.6" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="614.7" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="624.7" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="634.8" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="644.9" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="654.9" y="301.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <text x="60.0" y="332.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">the same, lock_timeout 100 ms, 9 tries</text>
  <line x1="60" y1="450.0" x2="664" y2="450.0" class="f-plain"/>
  <text x="52.0" y="454.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">0</text>
  <line x1="60" y1="406.0" x2="664" y2="406.0" class="f-plain"/>
  <text x="52.0" y="410.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">2</text>
  <line x1="60" y1="362.0" x2="664" y2="362.0" class="f-plain"/>
  <text x="52.0" y="366.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">4</text>
  <rect x="61.0" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="71.1" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="81.1" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="91.2" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="101.3" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="111.3" y="447.8" width="8.1" height="2.2" style="fill:var(--accent);stroke:none"/>
  <rect x="121.4" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="131.5" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="141.5" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="151.6" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="161.7" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="171.7" y="447.8" width="8.1" height="2.2" style="fill:var(--accent);stroke:none"/>
  <rect x="181.8" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="191.9" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="201.9" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="212.0" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="222.1" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="232.1" y="447.9" width="8.1" height="2.1" style="fill:var(--accent);stroke:none"/>
  <rect x="242.2" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="252.3" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="262.3" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="272.4" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="282.5" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="292.5" y="446.9" width="8.1" height="3.1" style="fill:var(--accent);stroke:none"/>
  <rect x="302.6" y="449.1" width="8.1" height="0.9" style="fill:var(--accent);stroke:none"/>
  <rect x="312.7" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="322.7" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="332.8" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="342.9" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="352.9" y="447.9" width="8.1" height="2.1" style="fill:var(--accent);stroke:none"/>
  <rect x="363.0" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="373.1" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="383.1" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="393.2" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="403.3" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="413.3" y="447.9" width="8.1" height="2.1" style="fill:var(--accent);stroke:none"/>
  <rect x="423.4" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="433.5" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="443.5" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="453.6" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="463.7" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="473.7" y="447.8" width="8.1" height="2.2" style="fill:var(--accent);stroke:none"/>
  <rect x="483.8" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="493.9" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="503.9" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="514.0" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="524.1" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="534.1" y="447.8" width="8.1" height="2.2" style="fill:var(--accent);stroke:none"/>
  <rect x="544.2" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="554.3" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="564.3" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="574.4" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="584.5" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="594.5" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="604.6" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="614.7" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="624.7" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="634.8" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="644.9" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <rect x="654.9" y="449.2" width="8.1" height="0.8" style="fill:var(--accent);stroke:none"/>
  <text x="110.3" y="466.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">0</text>
  <text x="211.0" y="466.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1</text>
  <text x="311.7" y="466.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">2</text>
  <text x="412.3" y="466.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">3</text>
  <text x="513.0" y="466.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">4</text>
  <text x="613.7" y="466.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">5</text>
  <text x="664.0" y="484.0" text-anchor="end" class="f-label f-muted" style="font-size:10px">seconds from the first ALTER TABLE</text>
  <text x="8.0" y="14.0" text-anchor="start" class="f-label f-muted" style="font-size:10px">wait, s</text>
</svg>
<figcaption>The longest request in every 0.1 s, by the moment the request was due. 100 requests per second, 10 connections. Each chart has its second run of 3, the 2 lower ones are on a table of 100,000 rows.</figcaption>
</figure>

## Where lock_timeout made it worse

Here I thought the recipe was complete. Then I ran the `CHECK ... NOT VALID` right after a backfill with autovacuum switched on. A million dead rows is exactly what autovacuum wakes up for. It holds `ShareUpdateExclusiveLock`, which conflicts with `ALTER TABLE`.

PostgreSQL cancels autovacuum for an `ALTER`, but not at once. The waiting process checks for deadlocks after `deadlock_timeout`. This check is what sends the cancel. The server log says "sending cancel to blocking autovacuum". With `log_lock_waits` on it also says "acquired AccessExclusiveLock ... after 1000.219 ms". With `lock_timeout` at 2 s the `ALTER` went through on the first try in 1.0 s, requests waited up to 998 ms.

With 100 ms the `ALTER` always gave up before the check came, so nobody asked autovacuum to stop. It worked to the end, by its own log 145.9 s of vacuum and then 24.2 s of analyze. My first try came about 3 s after autovacuum started. With a retry about once a second the `ALTER` went through on try 167 after 166.8 s. Each try was a small stall, 106 of 16,712 requests waited over 100 ms. I stared at my retry loop for a while before I opened the server log. With `deadlock_timeout` set to 50 ms in the migration session, below the `lock_timeout`, the first try went through in 0.05 s. A superuser can set it or put it on the migration role with `ALTER ROLE`, nobody else can.

<figure class="fig">
<svg viewBox="0 0 680 226" role="img" aria-label="Time axis from 0 to 1.1 seconds for ALTER TABLE waiting for an autovacuum worker. With lock_timeout 100 ms the ALTER gives up at 0.1 s, the worker is never asked to stop, 167 tries and 166.8 seconds in total. With lock_timeout 2 s the deadlock check at 1.0 s cancels the worker, 1 try. With deadlock_timeout 50 ms the worker is cancelled at 0.05 s, 1 try.">
  <text x="30.0" y="20.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">lock_timeout 100 ms</text>
  <rect x="30" y="28" width="41.8" height="18" style="fill:var(--muted);opacity:0.6;stroke:none"/>
  <text x="81.8" y="41.0" text-anchor="start" class="f-mono f-muted" style="font-size:11px">ALTER gives up</text>
  <text x="664.0" y="41.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">167 tries, 166.8 s</text>
  <text x="30.0" y="82.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">lock_timeout 2 s</text>
  <rect x="30" y="90" width="418.2" height="18" style="fill:var(--accent);stroke:none"/>
  <text x="448.2" y="122.0" text-anchor="end" class="f-mono f-muted" style="font-size:11px">autovacuum cancelled</text>
  <text x="664.0" y="103.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">1 try, 1.0 s</text>
  <text x="30.0" y="144.0" text-anchor="start" class="f-mono f-ink" style="font-size:11px">lock_timeout 100 ms, deadlock_timeout 50 ms</text>
  <rect x="30" y="152" width="20.9" height="18" style="fill:var(--accent);stroke:none"/>
  <text x="60.9" y="165.0" text-anchor="start" class="f-mono f-muted" style="font-size:11px">autovacuum cancelled</text>
  <text x="664.0" y="165.0" text-anchor="end" class="f-mono f-ink" style="font-size:11px">1 try, 0.05 s</text>
  <line x1="30" y1="200" x2="490" y2="200" class="f-plain"/>
  <line x1="30.0" y1="200" x2="30.0" y2="205" class="f-plain"/>
  <text x="30.0" y="218.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">0 s</text>
  <line x1="239.1" y1="200" x2="239.1" y2="205" class="f-plain"/>
  <text x="239.1" y="218.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">0.5 s</text>
  <line x1="448.2" y1="200" x2="448.2" y2="205" class="f-plain"/>
  <text x="448.2" y="218.0" text-anchor="middle" class="f-mono f-muted" style="font-size:11px">1 s</text>
</svg>
<figcaption>Who gives up first. The worker is cancelled only by the check that runs after deadlock_timeout, 1 s by default. On the right, the time until the ALTER went through.</figcaption>
</figure>

## What I did not check

The rows are short and the table fits in memory, on a big table every scan and the backfill would be longer. An autovacuum against transaction ID wraparound is not cancelled automatically, the 8.3.2 release notes say so. I did not provoke one. I also did not measure what 500 MB of WAL does to a replica. In a second backfill run with autovacuum on, `SET NOT NULL` and even `VALIDATE` took from 1.1 to 1.3 s, both waited `deadlock_timeout` for autovacuum.

For the next migration I keep the same phases, but `lock_timeout` and `deadlock_timeout` go into the session together. Before the constraint step I look into `pg_stat_activity` for an autovacuum on the table.
