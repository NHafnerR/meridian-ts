# Meridian TypeScript SDK

Official TypeScript/Node.js SDK for the [Meridian](https://meridianapi.io) macroeconomic data API.

## Installation

```bash
npm install @meridian/sdk
```

## Quick Start

```typescript
import { MeridianClient } from '@meridian/sdk';

const client = new MeridianClient({ apiKey: 'mrd_xxx' });

// Get macro snapshot
const snapshot = await client.snapshot({ indicators: ['UNRATE', 'CPIAUCSL'] });
console.log(snapshot.regime.label); // "expansion"

// Explain changes
const change = await client.explain({ indicator: 'UNRATE', period: '3m' });

// Compare regimes
const comparison = await client.compare({ compareTo: ['2008_crisis'] });

// List available series
const series = await client.series();

// Get series data
const data = await client.seriesData('UNRATE', { start: '2020-01-01' });
```

## API Reference

### `new MeridianClient(config)`

| Option | Type | Required | Default |
|--------|------|----------|---------|
| `apiKey` | `string` | ✅ | — |
| `baseUrl` | `string` | — | `https://api.meridianapi.io` |

### Methods

| Method | Description |
|--------|-------------|
| `snapshot(params?)` | Get macro snapshot with optional indicator filter |
| `explain(params)` | Explain changes for an indicator over a period |
| `compare(params)` | Compare current regime to historical ones |
| `series()` | List all available series |
| `seriesData(id, params?)` | Get data points for a specific series |

### Error Handling

```typescript
import { MeridianAuthError, MeridianRateLimitError } from '@meridian/sdk';

try {
  await client.snapshot();
} catch (err) {
  if (err instanceof MeridianAuthError) { /* 401 */ }
  if (err instanceof MeridianRateLimitError) { /* 429 */ }
}
```

## Requirements

- Node.js ≥ 18 (uses native `fetch`)
- TypeScript ≥ 5.0

## License

MIT
