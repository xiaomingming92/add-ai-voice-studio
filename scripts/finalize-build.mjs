import { copyFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const source = join(root, "dist", "index.html");
const target = join(root, "ai-voice-visual-studio.html");

await copyFile(source, target);
console.log(`Copied ${source} -> ${target}`);
