import { copyFileSync } from "node:fs";
import { build } from "esbuild";
copyFileSync(
  "node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  "public/font.woff2",
);
await build({
  entryPoints: ["client.ts"],
  bundle: true,
  minify: true,
  outfile: "public/app.js",
});
