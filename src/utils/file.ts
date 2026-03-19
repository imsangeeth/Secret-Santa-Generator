import { promises as fs } from "node:fs";

export async function readTextFile(path: string): Promise<string> {
  return await fs.readFile(path, "utf8");
}

export async function writeTextFile(path: string, content: string): Promise<void> {
  await fs.writeFile(path, content, "utf8");
}

