import {
  MeridianApiError,
  MeridianAuthError,
  MeridianError,
  MeridianRateLimitError,
} from "./errors.js";
import type {
  CompareParams,
  CompareResponse,
  ExplainParams,
  ExplainResponse,
  MeridianClientConfig,
  MeridianErrorBody,
  SeriesDataParams,
  SeriesDataResponse,
  SeriesInfo,
  SnapshotParams,
  SnapshotResponse,
} from "./types.js";

const DEFAULT_BASE_URL = "https://api.meridianapi.io";

/**
 * Meridian API client.
 *
 * @example
 * ```ts
 * const client = new MeridianClient({ apiKey: 'mrd_xxx' });
 * const snap = await client.snapshot({ indicators: ['UNRATE'] });
 * ```
 */
export class MeridianClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly _fetch: typeof fetch;

  constructor(config: MeridianClientConfig) {
    if (!config.apiKey) throw new MeridianError("apiKey is required");
    this.apiKey = config.apiKey;
    this.baseUrl = (config.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
    this._fetch = config.fetch ?? globalThis.fetch;
  }

  // ── Public API ──

  /** Get a macro snapshot with optional indicator filter. */
  async snapshot(params?: SnapshotParams): Promise<SnapshotResponse> {
    const query = params?.indicators?.length
      ? `?indicators=${params.indicators.join(",")}`
      : "";
    return this.request<SnapshotResponse>(`/v1/snapshot${query}`);
  }

  /** Explain changes for an indicator over a period. */
  async explain(params: ExplainParams): Promise<ExplainResponse> {
    const sp = new URLSearchParams({ indicator: params.indicator });
    if (params.period) sp.set("period", params.period);
    return this.request<ExplainResponse>(`/v1/explain?${sp}`);
  }

  /** Compare current regime to historical ones. */
  async compare(params: CompareParams): Promise<CompareResponse> {
    const query = `?compareTo=${params.compareTo.join(",")}`;
    return this.request<CompareResponse>(`/v1/compare${query}`);
  }

  /** List all available series. */
  async series(): Promise<SeriesInfo[]> {
    return this.request<SeriesInfo[]>("/v1/series");
  }

  /** Get data points for a specific series. */
  async seriesData(
    seriesId: string,
    params?: SeriesDataParams,
  ): Promise<SeriesDataResponse> {
    const sp = new URLSearchParams();
    if (params?.start) sp.set("start", params.start);
    if (params?.end) sp.set("end", params.end);
    if (params?.limit != null) sp.set("limit", String(params.limit));
    const qs = sp.toString();
    return this.request<SeriesDataResponse>(
      `/v1/series/${encodeURIComponent(seriesId)}${qs ? `?${qs}` : ""}`,
    );
  }

  // ── Internal ──

  private async request<T>(path: string): Promise<T> {
    const url = `${this.baseUrl}${path}`;

    let res: Response;
    try {
      res = await this._fetch(url, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          Accept: "application/json",
        },
      });
    } catch (err) {
      throw new MeridianError(
        `Network error: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    if (!res.ok) {
      let body: MeridianErrorBody | undefined;
      try {
        body = (await res.json()) as MeridianErrorBody;
      } catch {
        /* ignore parse errors */
      }

      if (res.status === 401) throw new MeridianAuthError(body?.message);
      if (res.status === 429)
        throw new MeridianRateLimitError(body?.message);
      throw new MeridianApiError(
        body?.message ?? `HTTP ${res.status}`,
        res.status,
        body,
      );
    }

    return (await res.json()) as T;
  }
}
