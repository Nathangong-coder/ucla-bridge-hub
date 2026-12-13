import { describe, expect, it } from "vitest";
import { sheetEmbedUrl } from "./sheets";

const ID = "1AbC-d_EfGhIjKlMnOpQrStUvWxYz0123456789";

describe("sheetEmbedUrl", () => {
  it("turns a share link into a minimal-chrome embed", () => {
    expect(sheetEmbedUrl(`https://docs.google.com/spreadsheets/d/${ID}/edit?usp=sharing`)).toBe(
      `https://docs.google.com/spreadsheets/d/${ID}/edit?rm=minimal`,
    );
  });

  it("keeps the tab the link pointed at", () => {
    expect(sheetEmbedUrl(`https://docs.google.com/spreadsheets/d/${ID}/edit#gid=42`)).toBe(
      `https://docs.google.com/spreadsheets/d/${ID}/edit?rm=minimal&gid=42#gid=42`,
    );
  });

  it("accepts multi-account links", () => {
    expect(sheetEmbedUrl(`https://docs.google.com/spreadsheets/u/1/d/${ID}/edit`)).toBe(
      `https://docs.google.com/spreadsheets/d/${ID}/edit?rm=minimal`,
    );
  });

  it("rejects anything that isn't a Google Sheet", () => {
    expect(sheetEmbedUrl(`https://docs.google.com/document/d/${ID}/edit`)).toBeNull();
    expect(sheetEmbedUrl("https://evil.example/spreadsheets/d/abc/edit")).toBeNull();
    expect(sheetEmbedUrl("not a url")).toBeNull();
    expect(sheetEmbedUrl(null)).toBeNull();
  });
});
