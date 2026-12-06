// THE DAILY FRONT PAGE — Monday 7 December 2026
// A one-page newspaper front image, drawn entirely in code.
// Pure Node stdlib: the PNG encoder, the CRC32 and the bitmap font
// below are all implemented here from scratch. No network, no files,
// no dependencies. Run with: node main.ts   ->  /output/entry.png

import * as fs from "node:fs";
import * as zlib from "node:zlib";

const W = 1024;
const H = 1024;

// ---------------------------------------------------------------- paper
const PAPER: [number, number, number] = [246, 241, 227];
const INK: [number, number, number] = [20, 20, 20];
const RED: [number, number, number] = [166, 30, 30];
const GREY: [number, number, number] = [90, 86, 76];
const BLUE: [number, number, number] = [31, 68, 120];
const GOLD: [number, number, number] = [176, 138, 38];
const GREEN: [number, number, number] = [32, 110, 60];

const img = new Uint8Array(W * H * 3);
for (let i = 0; i < W * H; i++) {
  img[i * 3] = PAPER[0];
  img[i * 3 + 1] = PAPER[1];
  img[i * 3 + 2] = PAPER[2];
}

function px(x: number, y: number, c: [number, number, number]): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const o = (y * W + x) * 3;
  img[o] = c[0];
  img[o + 1] = c[1];
  img[o + 2] = c[2];
}

function fillRect(x: number, y: number, w: number, h: number, c: [number, number, number]): void {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) px(xx, yy, c);
  }
}

function hline(x: number, y: number, w: number, c: [number, number, number], t = 1): void {
  fillRect(x, y, w, t, c);
}

function vline(x: number, y: number, h: number, c: [number, number, number], t = 1): void {
  fillRect(x, y, t, h, c);
}

function frame(x: number, y: number, w: number, h: number, c: [number, number, number], t = 1): void {
  hline(x, y, w, c, t);
  hline(x, y + h - t, w, c, t);
  vline(x, y, h, c, t);
  vline(x + w - t, y, h, c, t);
}

// ------------------------------------------------------- 5x7 bitmap font
// Each glyph is 7 rows of 5 bits, written as strings so the shapes are
// easy to read and check. One space of padding is added after each glyph.
const FONT: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ";": ["00000", "01100", "01100", "00000", "01100", "00100", "01000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  '"': ["01010", "01010", "01010", "00000", "00000", "00000", "00000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  $: ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "*": ["00000", "10101", "01110", "11111", "01110", "10101", "00000"],
  "#": ["01010", "01010", "11111", "01010", "11111", "01010", "01010"],
};

function drawChar(ch: string, x: number, y: number, s: number, c: [number, number, number]): void {
  const g = FONT[ch.toUpperCase()] || FONT["?"] || FONT[" "];
  for (let r = 0; r < 7; r++) {
    for (let col = 0; col < 5; col++) {
      if (g[r][col] === "1") fillRect(x + col * s, y + r * s, s, s, c);
    }
  }
}

// Advance of one character at scale s (5px glyph + 1px gap).
function textW(text: string, s: number): number {
  return text.length * 6 * s - s;
}

function drawText(text: string, x: number, y: number, s: number, c: [number, number, number]): void {
  for (let i = 0; i < text.length; i++) {
    drawChar(text[i], x + i * 6 * s, y, s, c);
  }
}

function drawCentred(text: string, cx: number, y: number, s: number, c: [number, number, number]): void {
  drawText(text, Math.round(cx - textW(text, s) / 2), y, s, c);
}

// Greedy word wrap: returns lines that fit inside maxW pixels at scale s.
function wrap(text: string, maxW: number, s: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const trial = cur ? cur + " " + w : w;
    if (textW(trial, s) <= maxW || !cur) {
      cur = trial;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

// Draw a wrapped paragraph; returns the y just below the last line.
function paragraph(text: string, x: number, y: number, maxW: number, s: number, c: [number, number, number], leading?: number): number {
  const lines = wrap(text, maxW, s);
  const lh = leading ?? 7 * s + 4;
  for (let i = 0; i < lines.length; i++) {
    drawText(lines[i], x, y + i * lh, s, c);
  }
  return y + lines.length * lh;
}

// ------------------------------------------------------------ PNG encoder
const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}

function encodePNG(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    raw.set(img.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------- small scenes
// Every scene is simple flat geometry: a skyline, a chart, a ballot box,
// a dome, a pitch. They sit under each story so the page reads at a glance.

function sceneParliament(x: number, y: number, w: number, h: number): void {
  // Knesset-style building: white columns on a dark base, dome, flag.
  const baseY = y + Math.round(h * 0.42);
  const baseH = y + h - Math.round(h * 0.16) - baseY;
  // dome above the entablature
  const dw = Math.min(w * 0.45, 110);
  const dx = x + (w - dw) / 2;
  const domeH = Math.round(h * 0.3);
  for (let r = 0; r < domeH; r++) {
    const rw = dw * (0.35 + 0.65 * (r / domeH));
    fillRect(Math.round(dx + (dw - rw) / 2), baseY - domeH + r, Math.round(rw), 2, BLUE);
  }
  // flag pole and flag on the dome
  vline(Math.round(x + w / 2), baseY - domeH - 12, 12, INK, 2);
  fillRect(Math.round(x + w / 2) + 2, baseY - domeH - 12, 20, 10, BLUE);
  fillRect(Math.round(x + w / 2) + 2, baseY - domeH - 9, 20, 2, PAPER);
  // entablature + dark base
  fillRect(x + 6, baseY, w - 12, 10, INK);
  fillRect(x + 6, baseY + 10, w - 12, baseH - 10, INK);
  // white columns on the dark base
  const colW = 12;
  const n = 5;
  for (let i = 0; i < n; i++) {
    const cx = Math.round(x + 22 + i * ((w - 44 - colW) / (n - 1)));
    fillRect(cx, baseY + 14, colW, baseH - 18, PAPER);
  }
  // steps
  fillRect(x + 2, y + h - 12, w - 4, 5, GREY);
  fillRect(x + 8, y + h - 19, w - 16, 5, GREY);
  // sun
  fillRect(x + w - 30, y + 6, 16, 16, GOLD);
}

function sceneChart(x: number, y: number, w: number, h: number): void {
  // Falling bars then a small recovery, with a baseline.
  hline(x, y + h - 6, w, INK, 2);
  const bars = [62, 52, 40, 26, 34, 44];
  const bw = Math.floor((w - 20) / bars.length);
  for (let i = 0; i < bars.length; i++) {
    const bh = Math.round((bars[i] / 70) * (h - 16));
    const bx = x + 10 + i * bw;
    fillRect(bx + 2, y + h - 6 - bh, bw - 5, bh, i < 4 ? RED : GREEN);
  }
  if (h >= 50) drawText("FRI", x + 10, y + h - 22, 1, GREY);
}

function sceneGlobe(x: number, y: number, w: number, h: number): void {
  // A blue disc ringed with gold stars, for Europe.
  const cx = x + Math.round(w / 2);
  const cy = y + Math.round(h / 2);
  const r = Math.min(w, h) / 2 - 2;
  for (let dy = -Math.floor(r); dy <= Math.floor(r); dy++) {
    const half = Math.floor(Math.sqrt(r * r - dy * dy));
    fillRect(cx - half, cy + dy, half * 2, 1, BLUE);
  }
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const sx = Math.round(cx + (r - 7) * Math.cos(a));
    const sy = Math.round(cy + (r - 7) * Math.sin(a));
    fillRect(sx - 2, sy - 2, 4, 4, GOLD);
  }
  fillRect(cx - 2, cy - 2, 4, 4, PAPER);
}

function sceneBallot(x: number, y: number, w: number, h: number): void {
  // Ballot box with a marble dropping in: Gambia votes with marbles.
  const lidY = y + h - 30;
  const boxY = y + h - 24;
  const boxH = 22;
  fillRect(x + 14, boxY, w - 28, boxH, INK);
  fillRect(x + 14, lidY, w - 28, 5, RED);
  fillRect(x + Math.round(w / 2) - 8, lidY - 3, 16, 3, INK);
  // marble above the slot
  const mx = x + Math.round(w / 2);
  fillRect(mx - 5, y + 2, 10, 10, BLUE);
  fillRect(mx - 2, y + 4, 3, 3, PAPER);
  drawText("VOTE", x + 20, boxY + 4, 2, PAPER);
}

function sceneDome(x: number, y: number, w: number, h: number): void {
  // US Capitol dome in silhouette, sized to the box it is given.
  const baseH = Math.max(6, Math.round(h * 0.2));
  const domeH = Math.max(8, h - baseH - 12);
  const domeW = Math.min(w * 0.55, 120);
  fillRect(x + 10, y + h - baseH, w - 20, baseH, INK);
  for (let r = 0; r < domeH; r++) {
    const rw = domeW * (0.3 + 0.7 * (1 - r / domeH));
    fillRect(Math.round(x + w / 2 - rw / 2), y + h - baseH - domeH + r, Math.round(rw), 2, INK);
  }
  const topY = y + h - baseH - domeH;
  vline(Math.round(x + w / 2), topY - 8, 8, INK, 2);
  fillRect(Math.round(x + w / 2) - 3, topY - 12, 7, 5, RED);
}

function scenePitch(x: number, y: number, w: number, h: number): void {
  // A football pitch seen from above, with the ball on the spot.
  fillRect(x, y, w, h, GREEN);
  frame(x + 4, y + 4, w - 8, h - 8, PAPER, 2);
  vline(x + Math.round(w / 2), y + 4, h - 8, PAPER, 2);
  const cx = x + Math.round(w / 2);
  const cy = y + Math.round(h / 2);
  for (let a = 0; a < 360; a += 4) {
    const rad = (a * Math.PI) / 180;
    px(Math.round(cx + 12 * Math.cos(rad)), Math.round(cy + 12 * Math.sin(rad)), PAPER);
  }
  fillRect(cx - 5, cy - 5, 10, 10, PAPER);
  fillRect(cx - 3, cy - 3, 6, 6, INK);
}

// -------------------------------------------------------------- the page
const MX = 28; // side margin
const CW = W - MX * 2; // content width

function masthead(): void {
  frame(12, 12, W - 24, H - 24, INK, 3);
  hline(12, 15, W - 24, INK, 1);
  drawCentred("THE DAILY FRONT PAGE", W / 2, 34, 7, INK);
  hline(MX, 96, CW, RED, 3);
  drawCentred("MONDAY, 7 DECEMBER 2026  -  THE WORLD IN ONE PAGE", W / 2, 108, 2, INK);
  hline(MX, 128, CW, INK, 2);
  drawText("EST. 2026", MX, 138, 2, GREY);
  drawText("PRICE: FREE", W - MX - textW("PRICE: FREE", 2), 138, 2, GREY);
  hline(MX, 158, CW, INK, 1);
}

function leadStory(): void {
  const y0 = 172;
  drawText("LEAD STORY - ISRAEL", MX, y0, 2, RED);
  drawText("EISENKOT SET TO TAKE POWER", MX, y0 + 24, 4, INK);
  drawText("AS ISRAEL AWAITS A NEW GOVERNMENT", MX, y0 + 56, 4, INK);
  hline(MX, y0 + 92, CW, INK, 1);
  // body on the left, parliament scene on the right
  const bodyW = 600;
  const body =
    "Former army chief Gadi Eisenkot aims to be sworn in as prime minister today, " +
    "ending Benjamin Netanyahu's long tenure. Eisenkot was expected to tell President " +
    "Isaac Herzog before Sunday's midnight deadline that he had formed a government, " +
    "with a Knesset vote to follow this week.";
  const yEnd = paragraph(body, MX, y0 + 106, bodyW, 2, INK);
  drawText("SOURCE: AP / REUTERS - MON 7 DEC 2026", MX, yEnd + 8, 2, GREY);
  const sx = MX + bodyW + 24;
  const sw = W - MX - sx;
  frame(sx, y0 + 106, sw, 190, INK, 2);
  sceneParliament(sx + 6, y0 + 112, sw - 12, 178);
  hline(MX, 478, CW, INK, 2);
}

// One smaller story box. Headline scale 3, body scale 2, source scale 2.
function smallStory(
  x: number,
  y: number,
  w: number,
  h: number,
  tag: string,
  headline: string,
  body: string,
  source: string,
  scene: (x: number, y: number, w: number, h: number) => void,
): void {
  frame(x, y, w, h, INK, 1);
  drawText(tag, x + 10, y + 10, 2, RED);
  const hy = paragraph(headline, x + 10, y + 32, w - 20, 3, INK, 25);
  const by = paragraph(body, x + 10, hy + 6, w - 20, 2, INK, 18);
  drawText(source, x + 10, by + 4, 2, GREY);
  const sh = h >= 240 ? 44 : 36;
  scene(x + 10, y + h - sh - 8, w - 20, sh);
}

function numbersBox(x: number, y: number, w: number, h: number): void {
  frame(x, y, w, h, INK, 1);
  fillRect(x, y, w, 34, INK);
  drawText("BY THE NUMBERS", x + 10, y + 10, 2, PAPER);
  const rows: [string, string][] = [
    ["S+P 500", "7,297  -1.5% FRI"],
    ["BITCOIN", "ABOUT $46,000"],
    ["GOLD", "$3,783 AN OUNCE"],
    ["EURO INFLATION", "3.7% IN NOV"],
    ["GAMBIA TURNOUT", "68.8%"],
  ];
  let yy = y + 46;
  for (const [k, v] of rows) {
    drawText(k, x + 10, yy, 2, INK);
    drawText(v, x + 10, yy + 15, 2, GREY);
    yy += 34;
  }
}

function footer(): void {
  hline(MX, 992, CW, INK, 1);
  drawCentred("SOURCES: AP, REUTERS, BBC SPORT, EUROSTAT, IEC - MONDAY 7 DECEMBER 2026", W / 2, 998, 1, GREY);
}

function buildPage(): void {
  masthead();
  leadStory();
  // Row 1: three stories.
  const row1Y = 492;
  const row1H = 252;
  const gap = 14;
  const w3 = Math.floor((CW - gap * 2) / 3);
  smallStory(
    MX, row1Y, w3, row1H,
    "MARKETS",
    "FED HIKE LOOMS AS BITCOIN SINKS",
    "Traders put a quarter-point Fed hike on Wednesday at about 95%. Bitcoin fell below $50,000, its worst week since 2022.",
    "REUTERS - 7 DEC 2026",
    sceneChart,
  );
  smallStory(
    MX + w3 + gap, row1Y, w3, row1H,
    "EUROPE",
    "EURO INFLATION EASES TO 3.7%",
    "Eurozone inflation eased to 3.7% in November, down from 4.0%, and markets price an ECB rise on 17 December.",
    "REUTERS - 7 DEC 2026",
    sceneGlobe,
  );
  smallStory(
    MX + 2 * (w3 + gap), row1Y, w3, row1H,
    "AFRICA",
    "BARROW WINS THIRD TERM",
    "Barrow won re-election in Gambia with 39.25%, ahead of Darboe on 34.50%.",
    "IEC / REUTERS - 6 DEC",
    sceneBallot,
  );
  // Row 2: two stories plus the numbers box.
  const row2Y = 758;
  const row2H = 224;
  const w2 = Math.floor((CW - gap * 2) / 3);
  smallStory(
    MX, row2Y, w2, row2H,
    "UNITED STATES",
    "SCHUMER WILL NOT RUN IN 2028",
    "Senate Democratic leader Chuck Schumer said on Sunday he will not seek re-election in 2028.",
    "AP - 6 DEC 2026",
    sceneDome,
  );
  smallStory(
    MX + w2 + gap, row2Y, w2, row2H,
    "SPORT",
    "MAN UTD IN RELEGATION FIGHT",
    "Manchester United sit second from bottom of the Premier League and have not won since August.",
    "BBC SPORT - 7 DEC 2026",
    scenePitch,
  );
  numbersBox(MX + 2 * (w2 + gap), row2Y, w2, row2H);
  footer();
}

function main(): void {
  buildPage();
  const png = encodePNG();
  fs.mkdirSync("/output", { recursive: true });
  fs.writeFileSync("/output/entry.png", png);
  console.log(`wrote /output/entry.png (${png.length} bytes, ${W}x${H})`);
}

main();
