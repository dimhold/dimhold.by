---
title: "I raised work_mem and 21,538 running totals changed"
description: "A running total over 33,286 PostgreSQL commits on 9.1.3. The default window frame gives a different total in 64% of rows, and the usual fix with ROWS changes 21,538 rows when work_mem goes from 1MB to 8MB. Then buffers and bytes against a subquery and a client loop."
date: 2012-03-10
lang: en
translationKey: window-functions-in-sql
tags: ["databases", "performance"]
---

On February 13, 2007 Magnus Hagander made 4 commits to PostgreSQL. They touched 1, 1, 2 and 1 files and before that day he had 4 files. I asked the database for his running total with `sum(files) over (partition by author order by day)` and all 4 rows came back with the same number, 9. The totals I wanted are 5, 6, 8 and 9.

I usually don't do running totals in SQL at all. I select the rows, sort them, keep a variable in the application and add to it. When I did write a window I typed `order by` and never thought about the frame. I also never put the 2 ways next to each other on the same table. This week SQL Server 2012 came out with ROWS and RANGE frames. That made me want to see on a real table what the default actually does.

The trap itself is documented. According to the 9.1 tutorial, with ORDER BY the default frame ends at the current row plus all following rows equal to it. The streaks below are not new either, SQL Server MVP Deep Dives from 2009 has a whole chapter on gaps and islands. SQL Server 2012 has the same default, so more people will meet it. But I had never seen a count of how many rows it changes on real data.

## The table

I took the history of the PostgreSQL repository, all commits on master up to March 9, 2012. It is 33,286 rows and 34 committers, the first one from July 9, 1996. For every commit there is the committer, the time, the UTC day and the number of files it touched. The column `n` is the position in history and `author` holds the committer. I used PostgreSQL 9.1.3 built from source on a virtual machine. `work_mem` is 1MB and `shared_buffers` 32MB, autovacuum is off so nothing moves by itself. The table takes 434 pages.

Next I counted the rows where the default frame gives a different total than `rows unbounded preceding` with ties resolved by `n`.

| order by | distinct keys | rows that differ | largest group |
|---|---|---|---|
| second | 33,259 | 27 | 4 |
| minute | 32,927 | 359 | 8 |
| hour | 23,876 | 9,409 | 20 |
| day | 11,974 | 21,312 | 40 |
| month | 1,549 | 31,737 | 217 |

By day it is 64% of the table. I expected the count to be rows minus distinct keys and it is, except for the hour, where one row is missing. Tom Lane has 2 commits in one hour of 2007 that touched 0 files. Both frames give the same total there.

## The fix I would have shipped

The usual advice is to write ROWS. I added `rows unbounded preceding` after `order by day` and every row got its own total, which looks like the answer. Then I ran it again on the same table with `work_mem` at 8MB in place of 1MB. The totals changed in 21,538 rows of 33,286. That is more than the 21,312 in the table above, because now even the last commit of a day can be a different one. Same data, same query text.

<figure class="fig">
<svg viewBox="0 0 680 216" role="img" aria-label="Running total of 4 commits of one day in 4 variants. Commit 24276, files 1: in the order of history 5, default frame 9, ROWS with work_mem 1MB 8, ROWS with work_mem 8MB 9. Commit 24277, files 1: in the order of history 6, default frame 9, ROWS with work_mem 1MB 9, ROWS with work_mem 8MB 6. Commit 24278, files 2: in the order of history 8, default frame 9, ROWS with work_mem 1MB 7, ROWS with work_mem 8MB 8. Commit 24279, files 1: in the order of history 9, default frame 9, ROWS with work_mem 1MB 5, ROWS with work_mem 8MB 5.">
  <text x="275.0" y="24.0" text-anchor="middle" class="f-label f-muted">history</text>
  <text x="495.0" y="24.0" text-anchor="middle" class="f-label f-muted">order by day</text>
  <line x1="337" y1="32" x2="653" y2="32" class="f-plain"/>
  <text x="70.0" y="54.0" text-anchor="middle" class="f-label f-ink">commit n</text>
  <text x="165.0" y="54.0" text-anchor="middle" class="f-label f-ink">files</text>
  <text x="275.0" y="54.0" text-anchor="middle" class="f-label f-ink">day, n</text>
  <text x="385.0" y="54.0" text-anchor="middle" class="f-label f-ink">default</text>
  <text x="495.0" y="54.0" text-anchor="middle" class="f-label f-ink">ROWS 1MB</text>
  <text x="605.0" y="54.0" text-anchor="middle" class="f-label f-ink">ROWS 8MB</text>
  <text x="70.0" y="92.0" text-anchor="middle" class="f-mono f-muted">24276</text>
  <text x="165.0" y="92.0" text-anchor="middle" class="f-mono f-ink">1</text>
  <rect x="227" y="70" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="275.0" y="91.0" text-anchor="middle" class="f-mono f-ink">5</text>
  <rect x="337" y="70" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="385.0" y="91.0" text-anchor="middle" class="f-mono f-accent">9</text>
  <rect x="447" y="70" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="495.0" y="91.0" text-anchor="middle" class="f-mono f-accent">8</text>
  <rect x="557" y="70" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="605.0" y="91.0" text-anchor="middle" class="f-mono f-accent">9</text>
  <text x="70.0" y="126.0" text-anchor="middle" class="f-mono f-muted">24277</text>
  <text x="165.0" y="126.0" text-anchor="middle" class="f-mono f-ink">1</text>
  <rect x="227" y="104" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="275.0" y="125.0" text-anchor="middle" class="f-mono f-ink">6</text>
  <rect x="337" y="104" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="385.0" y="125.0" text-anchor="middle" class="f-mono f-accent">9</text>
  <rect x="447" y="104" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="495.0" y="125.0" text-anchor="middle" class="f-mono f-accent">9</text>
  <rect x="557" y="104" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="605.0" y="125.0" text-anchor="middle" class="f-mono f-ink">6</text>
  <text x="70.0" y="160.0" text-anchor="middle" class="f-mono f-muted">24278</text>
  <text x="165.0" y="160.0" text-anchor="middle" class="f-mono f-ink">2</text>
  <rect x="227" y="138" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="275.0" y="159.0" text-anchor="middle" class="f-mono f-ink">8</text>
  <rect x="337" y="138" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="385.0" y="159.0" text-anchor="middle" class="f-mono f-accent">9</text>
  <rect x="447" y="138" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="495.0" y="159.0" text-anchor="middle" class="f-mono f-accent">7</text>
  <rect x="557" y="138" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="605.0" y="159.0" text-anchor="middle" class="f-mono f-ink">8</text>
  <text x="70.0" y="194.0" text-anchor="middle" class="f-mono f-muted">24279</text>
  <text x="165.0" y="194.0" text-anchor="middle" class="f-mono f-ink">1</text>
  <rect x="227" y="172" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="275.0" y="193.0" text-anchor="middle" class="f-mono f-ink">9</text>
  <rect x="337" y="172" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="385.0" y="193.0" text-anchor="middle" class="f-mono f-ink">9</text>
  <rect x="447" y="172" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="495.0" y="193.0" text-anchor="middle" class="f-mono f-accent">5</text>
  <rect x="557" y="172" width="96" height="30" class="f-plain" style="fill:none"/>
  <text x="605.0" y="193.0" text-anchor="middle" class="f-mono f-accent">5</text>
</svg>
<figcaption>Magnus Hagander, February 13, 2007. Totals that differ from the order of history are in the accent color.</figcaption>
</figure>

Commits of one day are equal for `order by day`, the database can put them in any order, which depends on how the sort went. With 1MB EXPLAIN says external merge on disk, with 8MB and 64MB it says quicksort in memory. Neither keeps equal rows in the order they came. They leave them in different orders. Compared with the order of history 15,342 rows are off at 1MB, while 8MB and 64MB both give 19,895. A copy of the table loaded in the order of sha gives 22,261 at 1MB.

<figure class="fig">
<svg viewBox="0 0 680 220" role="img" aria-label="Rows of 33,286 where the running total by day differs from the order of history. default frame: 21,312; ROWS, sort, 1MB: 15,342; ROWS, sort, 8MB: 19,895; ROWS, copy by sha: 22,261; ROWS, index: 0; ROWS, day and n: 0.">
  <text x="188.0" y="32.0" text-anchor="end" class="f-mono f-ink">default frame</text>
  <rect x="200" y="16" width="256.1" height="22" style="fill:var(--muted);opacity:0.5;stroke:none"/>
  <text x="464.1" y="32.0" text-anchor="start" class="f-mono f-muted">21,312</text>
  <text x="188.0" y="64.0" text-anchor="end" class="f-mono f-ink">ROWS, sort, 1MB</text>
  <rect x="200" y="48" width="184.4" height="22" style="fill:var(--accent);opacity:0.8;stroke:none"/>
  <text x="392.4" y="64.0" text-anchor="start" class="f-mono f-accent">15,342</text>
  <text x="188.0" y="96.0" text-anchor="end" class="f-mono f-ink">ROWS, sort, 8MB</text>
  <rect x="200" y="80" width="239.1" height="22" style="fill:var(--accent);opacity:0.8;stroke:none"/>
  <text x="447.1" y="96.0" text-anchor="start" class="f-mono f-accent">19,895</text>
  <text x="188.0" y="128.0" text-anchor="end" class="f-mono f-ink">ROWS, copy by sha</text>
  <rect x="200" y="112" width="267.5" height="22" style="fill:var(--accent);opacity:0.8;stroke:none"/>
  <text x="475.5" y="128.0" text-anchor="start" class="f-mono f-accent">22,261</text>
  <text x="188.0" y="160.0" text-anchor="end" class="f-mono f-ink">ROWS, index</text>
  <text x="208.0" y="160.0" text-anchor="start" class="f-mono f-muted">0</text>
  <text x="188.0" y="192.0" text-anchor="end" class="f-mono f-ink">ROWS, day and n</text>
  <text x="208.0" y="192.0" text-anchor="start" class="f-mono f-muted">0</text>
  <line x1="200" y1="10" x2="200" y2="208" class="f-line"/>
</svg>
<figcaption>Rows out of 33,286 whose running total by day differs from the order of history. Server and data are the same in all 6 lines.</figcaption>
</figure>

With an index on (author, day) the count is 0. When the index is built, equal keys are sorted by their place in the table. I had loaded the table in the order of history. I would not rely on that. Running the query twice with the same settings gave 0 differences, so a test on one machine would pass.

The index line is where I made a mistake. The first version of my script passed several `-c` options to psql. In 9.1 psql executes only the last one. The indexes were not created and the line "with index" came out as 15,342, equal to the sort without it. It read as if the index does not matter, until I looked at the next column of the same file, which said Seq Scan.

The default frame that I blamed in the beginning gives the same totals on both copies, 0 rows differ. It answers another question, the total after the whole day, but at least the same way on every run. What helped was `order by day, n`. With a unique key both frames gave the right totals, 0 rows off, so the word ROWS does not change the numbers any more. A timestamp is not enough for this. Ordered by seconds, ROWS on the copy differs from the original in 35 rows.

## What it costs

All numbers are from EXPLAIN (ANALYZE, BUFFERS) with a warm cache and `work_mem` at 1MB. The subquery is the old form of a running total, `select sum(files)` over all the earlier commits of the same committer for every row. Top 3 is the 3 largest commits of each committer.

| query | shared buffers | temp blocks read | time |
|---|---|---|---|
| running total, window | 440 | 153 | 67 ms |
| running total, subquery | 5,782,910 | 0 | 37.3 s |
| top 3, row_number, index | 11,052 | 0 | 21 ms |
| top 3, row_number, seq scan | 438 | 137 | 78 ms |
| top 3, LIMIT 3 per committer | 497 | 0 | 1.3 ms |

The subquery adds up 131,314,239 rows. Of these 125,394,136 belong to Bruce Momjian and Tom Lane, who made 67% of the commits and take 95% of the work. The window reads the table once and I checked its totals against a plain loop in Python, 0 differ.

For top 3 I expected the window to lose and it does. `row_number` goes through all 33,286 rows to return 99. A subquery with LIMIT 3 takes at most 3 rows per committer from the index and stops. But it touched 497 buffers against 438 for the full scan, so only the time shows it, 1.3 ms against 78. `rank()` in place of `row_number` returns 118 rows, because there are ties on the number of files.

Then the part about not pulling data into the application. The running total saves nothing, psql printed 1,240,138 bytes with the total and 1,061,511 without it. Top 3 is 2,278 bytes against 695,365 for the 3 columns needed to do it outside. For streaks, days in a row with at least one commit, the top 10 is 345 bytes against 803,645. The longest is 35 days, Tom Lane from July 30 to September 2, 2004. The same loop in Python found the same 5,422 streaks and the same top 10.

## What I didn't check

One table, one server version and a table that fits in memory, at least after the first read. I did not look at what happens to these orders after UPDATE and VACUUM. The times in the table are single runs. Committer is not author in git and the time of a commit is what the committer's clock said. I also did not check other databases. I think the tie problem is the same there, but I would count it first.
