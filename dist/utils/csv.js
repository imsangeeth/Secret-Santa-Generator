"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseCsv = parseCsv;
exports.toCsv = toCsv;
const sync_1 = require("csv-parse/sync");
const errors_1 = require("./errors");
function parseCsv(content) {
    try {
        const records = (0, sync_1.parse)(content, {
            columns: true,
            skip_empty_lines: true,
            trim: true
        });
        if (!Array.isArray(records)) {
            throw new errors_1.CsvFormatError("CSV parsing returned unexpected result.");
        }
        return records;
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        throw new errors_1.CsvFormatError(`Invalid CSV format: ${msg}`);
    }
}
function toCsv(headers, rows) {
    const escapeCell = (value) => {
        const needsQuotes = /[",\r\n]/.test(value);
        const escaped = value.replace(/"/g, '""');
        return needsQuotes ? `"${escaped}"` : escaped;
    };
    const lines = [];
    lines.push(headers.map(escapeCell).join(","));
    for (const row of rows) {
        lines.push(row.map((v) => escapeCell(v ?? "")).join(","));
    }
    return lines.join("\r\n") + "\r\n";
}
