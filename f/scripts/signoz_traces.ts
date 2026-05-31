export async function main(
  signoz: RT.Signoz,
  service_name: string = "",
  limit: number = 20,
  lookback_minutes: number = 60
) {
  const end = Date.now();
  const start = end - lookback_minutes * 60 * 1000;

  const params = new URLSearchParams({
    start: String(start * 1_000_000), // nanoseconds
    end: String(end * 1_000_000),
    limit: String(limit),
    ...(service_name ? { service: service_name } : {}),
  });

  const res = await fetch(`${signoz.baseUrl}/api/v1/traces?${params}`, {
    headers: {
      "SIGNOZ-API-KEY": signoz.apiKey,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    throw new Error(`SigNoz API error ${res.status}: ${await res.text()}`);
  }

  const data = await res.json();
  const traces = data.traces ?? data.data ?? data ?? [];

  return {
    count: traces.length,
    lookback_minutes,
    service_name: service_name || "all",
    traces: traces.slice(0, limit),
  };
}
