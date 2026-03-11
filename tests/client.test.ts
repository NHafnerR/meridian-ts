import { describe, it, expect, vi, beforeEach } from "vitest";
import { MeridianClient } from "../src/client.js";
import {
  MeridianAuthError,
  MeridianRateLimitError,
  MeridianApiError,
  MeridianError,
} from "../src/errors.js";

function mockFetch(body: unknown, status = 200): typeof fetch {
  return vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as Response);
}

function client(f: typeof fetch) {
  return new MeridianClient({ apiKey: "mrd_test", fetch: f });
}

describe("MeridianClient", () => {
  it("throws if apiKey is missing", () => {
    expect(() => new MeridianClient({ apiKey: "" })).toThrow("apiKey is required");
  });

  // ── snapshot ──

  it("snapshot sends correct request", async () => {
    const data = { regime: { label: "expansion", confidence: 0.9 }, indicators: [], timestamp: "2026-01-01T00:00:00Z" };
    const f = mockFetch(data);
    const res = await client(f).snapshot({ indicators: ["UNRATE", "CPIAUCSL"] });

    expect(f).toHaveBeenCalledOnce();
    const [url, opts] = (f as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toBe("https://api.meridianapi.io/v1/snapshot?indicators=UNRATE,CPIAUCSL");
    expect(opts.headers.Authorization).toBe("Bearer mrd_test");
    expect(res.regime.label).toBe("expansion");
  });

  it("snapshot with no params", async () => {
    const f = mockFetch({ regime: { label: "contraction", confidence: 0.8 }, indicators: [], timestamp: "" });
    await client(f).snapshot();
    const [url] = (f as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toBe("https://api.meridianapi.io/v1/snapshot");
  });

  // ── explain ──

  it("explain builds query correctly", async () => {
    const f = mockFetch({ indicator: "UNRATE", period: "3m", change: -0.2, changePercent: -1.5, summary: "dropped", timestamp: "" });
    const res = await client(f).explain({ indicator: "UNRATE", period: "3m" });
    const [url] = (f as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toContain("indicator=UNRATE");
    expect(url).toContain("period=3m");
    expect(res.indicator).toBe("UNRATE");
  });

  // ── compare ──

  it("compare builds query correctly", async () => {
    const f = mockFetch({ current: { label: "expansion", confidence: 0.9 }, comparisons: [], timestamp: "" });
    await client(f).compare({ compareTo: ["2008_crisis"] });
    const [url] = (f as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toContain("compareTo=2008_crisis");
  });

  // ── series ──

  it("series lists all", async () => {
    const f = mockFetch([{ id: "UNRATE", name: "Unemployment Rate" }]);
    const res = await client(f).series();
    expect(res).toHaveLength(1);
  });

  // ── seriesData ──

  it("seriesData with params", async () => {
    const f = mockFetch({ id: "UNRATE", name: "Unemployment Rate", data: [{ date: "2020-01-01", value: 3.6 }] });
    const res = await client(f).seriesData("UNRATE", { start: "2020-01-01", limit: 10 });
    const [url] = (f as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toContain("/v1/series/UNRATE?");
    expect(url).toContain("start=2020-01-01");
    expect(url).toContain("limit=10");
    expect(res.data[0].value).toBe(3.6);
  });

  // ── errors ──

  it("throws MeridianAuthError on 401", async () => {
    const f = mockFetch({ error: "unauthorized" }, 401);
    await expect(client(f).snapshot()).rejects.toThrow(MeridianAuthError);
  });

  it("throws MeridianRateLimitError on 429", async () => {
    const f = mockFetch({ error: "rate_limit" }, 429);
    await expect(client(f).snapshot()).rejects.toThrow(MeridianRateLimitError);
  });

  it("throws MeridianApiError on other errors", async () => {
    const f = mockFetch({ error: "not_found", message: "Not found" }, 404);
    await expect(client(f).snapshot()).rejects.toThrow(MeridianApiError);
  });

  it("throws MeridianError on network failure", async () => {
    const f = vi.fn().mockRejectedValue(new Error("DNS failure"));
    await expect(client(f).snapshot()).rejects.toThrow(MeridianError);
  });

  // ── baseUrl ──

  it("respects custom baseUrl", async () => {
    const f = mockFetch([]);
    const c = new MeridianClient({ apiKey: "mrd_test", baseUrl: "https://custom.api/", fetch: f });
    await c.series();
    const [url] = (f as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toBe("https://custom.api/v1/series");
  });
});
