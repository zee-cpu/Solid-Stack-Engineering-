import { describe, it, expect, mock } from "bun:test";

// Mock the ~/db module before importing the route
mock.module("~/db", () => {
  const tagFn = (_strings: TemplateStringsArray, ..._values: unknown[]) =>
    Promise.resolve([]);
  return {
    sql: () => tagFn,
  };
});

import { renderToString } from "react-dom/server";
import { Leads, handleGetLeads } from "../routes/leads";

describe("Leads page component (SSR HTML structure)", () => {
  const html = renderToString(<Leads />);

  it("renders the page heading", () => {
    expect(html).toContain("Leads");
  });

  it("renders the subheading", () => {
    expect(html).toContain("Contact form submissions from the landing page.");
  });

  it("renders the SolidStack brand link in header", () => {
    expect(html).toContain("SolidStack Engineering");
  });

  it("renders the loading state on initial render", () => {
    expect(html).toContain("Loading leads");
  });

  it("renders a header with a link to home", () => {
    expect(html).toContain('href="/"');
  });

  it("renders a header with a link to /leads", () => {
    expect(html).toContain('href="/leads"');
  });

  it("does NOT render the empty state or table initially (still loading)", () => {
    // The empty state and table only appear after loading finishes,
    // so on SSR render (no effects run) they should not be present
    expect(html).not.toContain("No leads yet.");
    expect(html).not.toContain("<table");
  });
});

describe("handleGetLeads (core logic)", () => {
  it("returns leads array when database has rows", async () => {
    const mockRows = [
      {
        id: 1,
        name: "Alice",
        email: "alice@example.com",
        message: "Hello, I'd like to discuss a project.",
        created_at: new Date("2025-06-01T12:00:00Z"),
      },
    ];

    mock.module("~/db", () => ({
      sql: () =>
        (_strings: TemplateStringsArray, ..._values: unknown[]) =>
          Promise.resolve(mockRows),
    }));

    // Re-import to pick up new mock
    const { handleGetLeads: freshHandler } = await import("../routes/leads");

    const result = await freshHandler();

    expect(result.leads).toBeArray();
    expect(result.leads.length).toBe(1);
    expect(result.leads[0].name).toBe("Alice");
    expect(result.leads[0].email).toBe("alice@example.com");
    expect(result.leads[0].message).toBe(
      "Hello, I'd like to discuss a project.",
    );
    // Timestamps are coerced to strings
    expect(typeof result.leads[0].created_at).toBe("string");
    expect(result.leads[0].created_at).toContain("2025");
  });

  it("returns empty leads array when database has no rows", async () => {
    mock.module("~/db", () => ({
      sql: () =>
        (_strings: TemplateStringsArray, ..._values: unknown[]) =>
          Promise.resolve([]),
    }));

    const { handleGetLeads: freshHandler } = await import("../routes/leads");

    const result = await freshHandler();
    expect(result.leads).toEqual([]);
  });

  it("throws a clear message when DATABASE_URL is not set", async () => {
    mock.module("~/db", () => ({
      sql: () => {
        throw new Error(
          "DATABASE_URL is not set — connect a database (via the database card) before running queries.",
        );
      },
    }));

    const { handleGetLeads: freshHandler } = await import("../routes/leads");

    await expect(freshHandler()).rejects.toThrow(
      "DATABASE_URL is not set — connect a database to view leads.",
    );
  });

  it("re-throws non-DATABASE_URL errors unchanged", async () => {
    mock.module("~/db", () => ({
      sql: () => {
        throw new Error("Connection refused");
      },
    }));

    const { handleGetLeads: freshHandler } = await import("../routes/leads");

    await expect(freshHandler()).rejects.toThrow("Connection refused");
  });
});
