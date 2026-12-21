import { cp, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, "..");
const srcDir = path.join(webRoot, "src");
const publicDir = path.join(webRoot, "public");
const outDir = path.join(webRoot, "out");

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

await cp(path.join(srcDir, "index.html"), path.join(outDir, "index.html"));

const publicEntries = await readdir(publicDir);
for (const entry of publicEntries) {
  await cp(path.join(publicDir, entry), path.join(outDir, entry), { recursive: true });
}

await writeFile(path.join(outDir, ".nojekyll"), "", "utf8");

console.log(`Built static SPA -> ${path.relative(process.cwd(), outDir) || outDir}`);
