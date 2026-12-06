# The Daily Front Page — Monday 7 December 2026

A one-page newspaper front image that sums up the world news of
Monday 7 December 2026. Built for the make.fun bounty
"Today's News in One Image".

## What is on the page

- **Lead story — Israel:** former army chief Gadi Eisenkot aims to be
  sworn in as prime minister today, ending Benjamin Netanyahu's long
  tenure, after telling President Isaac Herzog he had formed a
  government before Sunday's midnight deadline. (AP / Reuters)
- **Markets:** traders price a quarter-point Fed hike on Wednesday at
  about 95%; Bitcoin fell below $50,000 in its worst week since 2022.
  (Reuters / CME FedWatch)
- **Europe:** eurozone inflation eased to 3.7% in November, down from
  4.0%, and markets price an ECB rise on 17 December. (Reuters)
- **Africa:** Adama Barrow won re-election in Gambia with 39.25% of
  the vote, ahead of Ousainou Darboe on 34.50%. Results were published
  on Sunday 6 December and are labelled as such. (IEC / Reuters)
- **United States:** Senate Democratic leader Chuck Schumer said on
  Sunday he will not seek re-election in 2028. (AP, 6 Dec)
- **Sport:** Manchester United sit second from bottom of the Premier
  League and have not won since August. (BBC Sport)
- **By the numbers:** the S&P 500, Bitcoin, gold, euro inflation and
  Gambia turnout at a glance.

Every story names its source and its date on the page. Stories from
Sunday 6 December are labelled with that date; everything else is
dated Monday 7 December 2026.

## How it is drawn

`main.ts` is pure Node.js with no dependencies and no network access.
It contains:

- a 5x7 bitmap font written by hand, used to rasterise all text;
- a small 2D drawing layer (rectangles, lines, frames, wrapped text);
- six flat geometric scenes (parliament building, market chart,
  European stars, ballot box, capitol dome, football pitch);
- a PNG encoder written from scratch on `node:zlib` (deflate) plus a
  hand-rolled CRC32, so the output is a standard PNG.

The output is deterministic: running the program twice produces
byte-identical files.

## How to run

```sh
node main.ts
```

This writes a 1024x1024 PNG to `/output/entry.png` (about 23 KB,
well under the 1 MiB cap).

## Licence

MIT — see `LICENSE`.
