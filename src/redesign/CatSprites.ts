// 8-bit cat sprites. The sitting cat is sampled from "8-bit Cat" by Yaamin Mohamed on LottieFiles
// (Lottie Simple License). Run, sleep and stretch poses are original pixel art in the same palette.
export const PAL: Record<string, string> = {
  a: "#232323", c: "#343434", b: "#cd5b72", d: "#eb8997", e: "#f9e350", f: "#8b8b8b",
  n: "#9a9a9a", h: "#4e4e4e", i: "#81170e", j: "#b9261a",
};
const SIT: string[] = ["...........aa...aa.....", "..........aaba.aaba....", ".........accdccccda....", ".........acccccccccc...", "........accccaaaaccc...", "........accaeaaaaeac...", "........ffcaeaaaaeacf..", "........accccccdcccc...", "........ffcccchchcccf..", ".........ccccccccccc...", ".........iiccccccccc...", ".......aaaaiiijjjic....", "aa....acccccccaecc.....", "aaa..acccccccccccc.....", ".aa..acccccccccccc.....", ".aa.accccccccccccc.....", ".aa.accccccccccccc.....", ".aa.accccccccccccc.....", ".aa.accccccccccccc.....", ".aa.accccccacccacc.....", ".aaaacccccaacccaacc...."];
type Grid = string[];
const mk = (w: number, h: number) => Array.from({ length: h }, () => Array<string>(w).fill("."));
const toStr = (g: string[][]) => g.map((r) => r.join(""));
const stamp = (g: string[][], s: Grid, x: number, y: number) => s.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== "." && g[y + j]?.[x + i] !== undefined) g[y + j][x + i] = ch; }));
const rect = (g: string[][], x: number, y: number, w: number, h: number, ch: string) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (g[y + j]?.[x + i] !== undefined) g[y + j][x + i] = ch; };
const HEAD: Grid = SIT.slice(0, 12).map((r) => r.slice(8, 22));
const closeEyes = (s: Grid) => s.map((r, j) => (j < 10 ? r.replace(/e/g, j === 5 ? "c" : "a") : r));
export const sit = (blink = false): Grid => (blink ? closeEyes(SIT) : SIT);

// running side view facing right, 6-frame gait, phase 0..5
export const run = (phase: number): Grid => {
  const g = mk(32, 20);
  const p = (phase % 6) / 6 * Math.PI * 2;
  stamp(g, HEAD, 18, 3 + (phase % 3 === 0 ? 1 : 0));
  rect(g, 4, 9, 19, 7, "c"); rect(g, 4, 9, 19, 1, "a"); rect(g, 3, 10, 1, 5, "a");
  const sw = Math.round(Math.sin(p) * 2);
  rect(g, 2, 10, 2, 2, "a");
  [[1, 9], [1, 8], [0 + (sw > 0 ? 1 : 0), 7], [0, 6 - (sw > 0 ? 1 : 0)], [1, 5 - (sw > 0 ? 2 : 0)]].forEach(([x, y]) => rect(g, x, y, 2, 1, "a"));
  const leg = (x: number, off: number, col: string) => {
    const ang = p + off, dx = Math.round(Math.sin(ang) * 3.5), up = Math.cos(ang) > 0.35;
    const y = up ? 15 : 16;
    rect(g, x, 15, 3, 2, col);
    rect(g, x + Math.round(dx / 2), y, 3, up ? 2 : 3, col);
    rect(g, x + dx, up ? 17 : 18, 3, up ? 1 : 2, col);
    rect(g, x + dx, up ? 18 : 19, 3, 1, "n");
  };
  leg(5, 0, "a"); leg(9, Math.PI, "c");
  leg(17, Math.PI, "a"); leg(20, 0, "c");
  return toStr(g);
};
export const sleep = (): Grid => [
  ".....................aa...aa...",
  "....................abba.abba..",
  "...........aaaaaaaaaccccccccca.",
  "........aaacccccccccccccccccca.",
  ".......acccccccccccccccccccccca",
  "......acccccccccccccccaaccaacca",
  "......acccccccccccccccccccdccca",
  "......acccccccccccccccccccccca.",
  "...aaaaccccccccccccccccccccca..",
  "aaaaaaaaaaaaaaaaaaaaaaaaaaaaa..",
  "aa.........................nn..",
];
// play-bow stretch used when waking up
export const bow = (): Grid => {
  const g = mk(32, 20);
  stamp(g, HEAD, 17, 8);
  rect(g, 3, 4, 18, 9, "c"); rect(g, 3, 4, 18, 1, "a"); rect(g, 19, 8, 4, 8, "c");
  rect(g, 3, 13, 3, 7, "a"); rect(g, 8, 13, 3, 7, "c"); rect(g, 3, 19, 8, 1, "n");
  rect(g, 22, 17, 9, 3, "c"); rect(g, 29, 18, 3, 2, "n");
  rect(g, 0, 3, 3, 2, "a"); rect(g, 0, 5, 2, 3, "a");
  return toStr(g);
};

// happy: squinted eyes, pink cheeks, little open smile
export const happy = (): Grid => {
  const g = SIT.map((r) => [...r]);
  // eyes become ^ ^ arcs: raise a dark cell above, drop the yellow
  [12, 17].forEach((x) => { g[5][x] = "a"; g[6][x] = "a"; g[4][x] = "a"; });
  g[5][11] = "a"; g[5][13] = "a"; g[5][16] = "a"; g[5][18] = "a";
  g[7][10] = "d"; g[7][19] = "d"; g[7][14] = "b"; g[7][15] = "b";
  g[8][14] = "i"; g[8][15] = "i";
  return toStr(g);
};
// eat: head dipped toward the ground in front of the chest
export const eat = (): Grid => {
  const g = mk(26, 21);
  stamp(g, SIT.slice(12).map((r) => r.slice(0, 22)), 0, 12);
  const head = SIT.slice(0, 12).map((r) => r.slice(8, 22).replace(/e/g, "a"));
  stamp(g, head, 11, 7);
  return toStr(g);
};
