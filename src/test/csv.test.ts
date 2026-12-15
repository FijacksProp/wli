import { describe, expect, it } from "vitest";

import { buildCsv } from "@/lib/csv";

describe("CSV export builder", () => {
  it("quotes cells and escapes embedded double quotes with CRLF rows", () => {
    const csv = buildCsv(
      ["Full Name", "Address", "Age"],
      [["Chidi \"Ace\" Okafor", "14 Adeola Odeku, Lagos", 16]],
    );
    expect(csv).toBe(
      '"Full Name","Address","Age"\r\n"Chidi ""Ace"" Okafor","14 Adeola Odeku, Lagos","16"',
    );
  });

  it("renders null and undefined cells as empty quoted fields", () => {
    const csv = buildCsv(["Name", "Notes"], [["Ada", null], ["Bola", undefined]]);
    expect(csv).toBe('"Name","Notes"\r\n"Ada",""\r\n"Bola",""');
  });
});
