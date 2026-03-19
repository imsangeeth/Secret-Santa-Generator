"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.readTextFile = readTextFile;
exports.writeTextFile = writeTextFile;
const node_fs_1 = require("node:fs");
async function readTextFile(path) {
    return await node_fs_1.promises.readFile(path, "utf8");
}
async function writeTextFile(path, content) {
    await node_fs_1.promises.writeFile(path, content, "utf8");
}
