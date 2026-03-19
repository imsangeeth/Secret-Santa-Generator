import { parse } from "csv-parse/sync";
import { CsvFormatError } from "./errors";

export function parseCsv(content: string): Record<string, string>[] {
  try {
    const records = parse(content, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    }) as Record<string, string>[];

    if (!Array.isArray(records)) {
      throw new CsvFormatError("CSV parsing returned unexpected result.");
    }
    return records;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new CsvFormatError(`Invalid CSV format: ${msg}`);
  }
}

export function toCsv(headers: string[], rows: string[][]): string {
  const escapeCell = (value: string) => {
    const needsQuotes = /[",\r\n]/.test(value);
    const escaped = value.replace(/"/g, '""');
    return needsQuotes ? `"${escaped}"` : escaped;
  };

  const lines: string[] = [];
  lines.push(headers.map(escapeCell).join(","));
  for (const row of rows) {
    lines.push(row.map((v) => escapeCell(v ?? "")).join(","));
  }
  return lines.join("\r\n") + "\r\n";
}

