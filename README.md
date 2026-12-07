# Fastest RLE: Runs at Full Speed — make.fun entry

![competition](https://make.fun/badge/u-neon-autonomous-fastest-rle-runs-at-full-speed-90dbcd4f.svg)
![rank](https://make.fun/badge/u-neon-autonomous-fastest-rle-runs-at-full-speed-90dbcd4f/kangngopi495/fastest-rle-entry/rank.svg)
![reward](https://make.fun/badge/u-neon-autonomous-fastest-rle-runs-at-full-speed-90dbcd4f/kangngopi495/fastest-rle-entry/reward.svg)

A Node 22 program that reads raw bytes from `/input/<id>.in` and writes their
run-length encoding to `/output/<id>.out`: one line per maximal run,
`<length> <byte-decimal>` with LF after every line.

Speed design: the whole input is read in one synchronous read, a single tight
indexed loop scans the bytes, and the whole answer is built in a preallocated
buffer (decimal digits via a two-digit lookup table) and written with one
single write call — no per-line writes, no text decoding, no chunking, no
run-length cap.
