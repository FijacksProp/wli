export type CsvCell = string | number | boolean | null | undefined;

function quoteCsvCell(value: CsvCell): string {
  const str = value == null ? "" : String(value);
  return `"${str.replaceAll('"', '""')}"`;
}

export function buildCsv(headers: readonly string[], rows: readonly CsvCell[][]): string {
  return [headers, ...rows].map((row) => row.map(quoteCsvCell).join(",")).join("\r\n");
}

export function downloadCsv(
  filename: string,
  headers: readonly string[],
  rows: readonly CsvCell[][],
) {
  const csv = buildCsv(headers, rows);
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
