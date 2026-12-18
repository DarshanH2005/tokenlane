import sharp from "sharp";
import { writeFileSync } from "node:fs";
const chars = "$0123456789,.";
const svg =
  '<svg width="600" height="500" xmlns="http://www.w3.org/2000/svg"><rect width="600" height="500" fill="black"/><g font-family="sans-serif" fill="white"><text x="35" y="55" font-weight="bold" font-size="26">Tokenlane / Meterline</text><text x="35" y="255" font-size="30">Potential annual LLM savings</text>' +
  [...chars]
    .map(
      (c, i) =>
        '<text x="' +
        (i * 45 + 22) +
        '" y="390" font-size="60" font-weight="bold" text-anchor="middle">' +
        c +
        "</text>",
    )
    .join("") +
  "</g></svg>";
const bitmap = await sharp(Buffer.from(svg)).greyscale().raw().toBuffer();
let runs = [];
for (let i = 0; i < bitmap.length;) {
  let v = bitmap[i] >> 4,
    j = i + 1;
  while (j < bitmap.length && bitmap[j] >> 4 === v && j - i < 65535) j++;
  runs.push(j - i, v);
  i = j;
}
writeFileSync("sprite.ts", "export const runs=" + JSON.stringify(runs));
