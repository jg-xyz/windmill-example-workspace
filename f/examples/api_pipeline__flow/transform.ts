export async function main(
  raw_data: { url: string; status: number; data: Record<string, unknown>[] },
  field_map: Record<string, string> = {}
) {
  const records = raw_data.data.map((item) => {
    if (Object.keys(field_map).length === 0) {
      // no mapping — pass through as-is
      return item;
    }
    const mapped: Record<string, unknown> = {};
    for (const [src, dst] of Object.entries(field_map)) {
      if (src in item) {
        mapped[dst] = item[src];
      }
    }
    return mapped;
  });

  return {
    record_count: records.length,
    records,
    source_url: raw_data.url,
    transformed_at: new Date().toISOString(),
  };
}
