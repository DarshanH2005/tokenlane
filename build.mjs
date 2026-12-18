import { copyFileSync } from "node:fs";
import { build } from "esbuild";
copyFileSync(
  "node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  "public/font.woff2",
);
await build({
  entryPoints: ["client.ts"],
  bundle: true,
  define: {
    EDGE: JSON.stringify(process.argv.includes("--edge")),
    DEMO: JSON.stringify(process.argv.includes("--demo")),
  },
  minify: true,
  outfile: "public/app.js",
});

if (process.argv.includes("--demo")) {
  const { readFileSync, writeFileSync, cpSync } = await import("node:fs");
  cpSync("public", "dist", { recursive: true });
  writeFileSync(
    "dist/index.html",
    readFileSync("public/index.html", "utf8")
      .replace('<base href="/">', '<base href="./">')
      .replace(
        "Tokenlane by Meterline",
        "Portfolio demo · Reports stored in the link",
      ),
  );
}
