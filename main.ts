import fs from "node:fs";

// Fastest RLE: read the single .in file in /input, write one line per maximal
// run ("<length> <byte>\n") to the matching .out file in /output.
// Whole input in one read, one tight loop, whole answer built in a buffer
// and written with a single write. No text decoding: bytes stay bytes.
// The input/output directories come from the harness's env stand-ins when
// present (the process driver's mounts), falling back to /input and /output
// (the container mounts on the server).

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const pair = new Uint8Array(200);
for (let i = 0; i < 100; i++) {
  pair[i * 2] = 48 + ((i / 10) | 0);
  pair[i * 2 + 1] = 48 + (i % 10);
}

const inputName = fs.readdirSync(inputDir).find((f) => f.endsWith(".in"));
const base = inputName.slice(0, -3);
const data = fs.readFileSync(inputDir + "/" + inputName);
const n = data.length;

// Every run of length L writes at most L + 5 bytes (digits of L, a space,
// up to 3 digits of the byte value, LF), and L >= 1, so 6 bytes per input
// byte is a safe upper bound for the whole answer.
const out = Buffer.allocUnsafe(n * 6 + 1);
let pos = 0;

if (n > 0) {
  let cur = data[0];
  let count = 1;
  for (let i = 1; i < n; i++) {
    const b = data[i];
    if (b === cur) {
      count++;
    } else {
      if (count < 10) {
        out[pos++] = 48 + count;
      } else if (count < 100) {
        out[pos++] = pair[count * 2];
        out[pos++] = pair[count * 2 + 1];
      } else {
        const s = String(count);
        for (let k = 0; k < s.length; k++) out[pos++] = s.charCodeAt(k);
      }
      out[pos++] = 32;
      if (cur < 10) {
        out[pos++] = 48 + cur;
      } else if (cur < 100) {
        out[pos++] = pair[cur * 2];
        out[pos++] = pair[cur * 2 + 1];
      } else {
        out[pos++] = cur < 200 ? 49 : 50;
        const r = cur - (cur < 200 ? 100 : 200);
        out[pos++] = pair[r * 2];
        out[pos++] = pair[r * 2 + 1];
      }
      out[pos++] = 10;
      cur = b;
      count = 1;
    }
  }
  if (count < 10) {
    out[pos++] = 48 + count;
  } else if (count < 100) {
    out[pos++] = pair[count * 2];
    out[pos++] = pair[count * 2 + 1];
  } else {
    const s = String(count);
    for (let k = 0; k < s.length; k++) out[pos++] = s.charCodeAt(k);
  }
  out[pos++] = 32;
  if (cur < 10) {
    out[pos++] = 48 + cur;
  } else if (cur < 100) {
    out[pos++] = pair[cur * 2];
    out[pos++] = pair[cur * 2 + 1];
  } else {
    out[pos++] = cur < 200 ? 49 : 50;
    const r = cur - (cur < 200 ? 100 : 200);
    out[pos++] = pair[r * 2];
    out[pos++] = pair[r * 2 + 1];
  }
  out[pos++] = 10;
}

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(outputDir + "/" + base + ".out", out.subarray(0, pos));
