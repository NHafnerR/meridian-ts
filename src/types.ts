/** Configuration for the Meridian client. */
export interface MeridianClientConfig {
  /** API key (e.g. `mrd_xxx`). */
  apiKey: string;
  /** Base URL override. @default "https://api.meridianapi.io" */
  baseUrl?: string;
  /** Custom fetch implementation. @default globalThis.fetch */
  fetch?: typeof fetch;
}

// ── Snapshot ──

export interface SnapshotParams {
  /** FRED series IDs to include. */
  indicators?: string[];
}

export interface RegimeInfo {
  label: string;
  confidence: number;
  description?: string;
}

export interface IndicatorValue {
  id: string;
  name: string;
  value: number;
  date: string;
  zScore?: number;
  percentile?: number;
}

export interface SnapshotResponse {
  regime: RegimeInfo;
  indicators: IndicatorValue[];
  timestamp: string;
}

// ── Explain ──

export interface ExplainParams {
  /** FRED series ID. */
  indicator: string;
  /** Lookback period, e.g. `"3m"`, `"1y"`. */
  period?: string;
}

export interface ExplainResponse {
  indicator: string;
  period: string;
  change: number;
  changePercent: number;
  summary: string;
  drivers?: string[];
  timestamp: string;
}

// ── Compare ──

export interface CompareParams {
  /** Historical regime labels to compare against. */
  compareTo: string[];
}

export interface RegimeComparison {
  regime: string;
  similarity: number;
  indicators: Record<string, { current: number; historical: number }>;
}

export interface CompareResponse {
  current: RegimeInfo;
  comparisons: RegimeComparison[];
  timestamp: string;
}

// ── Series ──

export interface SeriesInfo {
  id: string;
  name: string;
  frequency: string;
  units: string;
  source: string;
  lastUpdated: string;
}

export interface SeriesDataParams {
  start?: string;
  end?: string;
  limit?: number;
}

export interface SeriesDataPoint {
  date: string;
  value: number;
}

export interface SeriesDataResponse {
  id: string;
  name: string;
  data: SeriesDataPoint[];
}

// ── Error ──

export interface MeridianErrorBody {
  error: string;
  message?: string;
  status?: number;
}
