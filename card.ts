import { runs } from "./sprite.ts";
const template = new Uint8Array(600 * 500);
for (let i = 0, pos = 0; i < runs.length; i += 2) {
  template.fill(runs[i + 1], pos, pos + runs[i]);
  pos += runs[i];
}
function u32(n: number) {
  return new Uint8Array([n >>> 24, n >>> 16, n >>> 8, n]);
}
function chunk(type: string, bytes: Uint8Array) {
  const buf = new Uint8Array(bytes.length + 12);
  buf.set(u32(bytes.length));
  buf.set(new TextEncoder().encode(type), 4);
  buf.set(bytes, 8);
  let crc = -1;
  for (let i = 4; i < buf.length - 4; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  buf.set(u32(~crc), buf.length - 4);
  return buf;
}
export async function card(amount: number) {
  const bitmap = new Uint8Array(601 * 315);
  for (let y = 0; y < 315; y++)
    bitmap.set(template.subarray(y * 600, y * 600 + 600), y * 601 + 1);
  const value = "$" + Math.round(amount).toLocaleString("en-US");

  const w = Math.min(45, Math.floor(535 / value.length));
  for (let j = 0; j < value.length; j++) {
    const offset = "$0123456789,.".indexOf(value[j]) * 45;
    for (let y = 0; y < 80; y++) {
      const src = (y + 330) * 600 + offset,
        dst = (y + 117) * 601 + 32 + j * w;
      if (w === 45) bitmap.set(template.subarray(src, src + 45), dst);
      else
        for (let x = 0; x < w; x++)
          bitmap[dst + x] = template[src + Math.floor((x * 45) / w)];
    }
  }
  const palette = new Uint8Array(48);
  for (let i = 0; i < 16; i++)
    for (let c = 0; c < 3; c++) {
      const base = [21, 37, 61][c];
      palette[3 * i + c] = base + ((255 - base) * i) / 15;
    }
  const compressed = await new Response(
    new Blob([bitmap]).stream().pipeThrough(new CompressionStream("deflate")),
  ).arrayBuffer();
  return new Response(
    new Blob([
      new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk("IHDR", new Uint8Array([...u32(600), ...u32(315), 8, 3, 0, 0, 0])),
      chunk("PLTE", palette),
      chunk("IDAT", new Uint8Array(compressed)),
      chunk("IEND", new Uint8Array()),
    ]),
    {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=86400",
      },
    },
  );
}
