export async function main(
  rows: { rows: Record<string, unknown>[]; row_count: number },
  query: string
) {
  return {
    query,
    row_count: rows.row_count,
    rows: rows.rows,
    executed_at: new Date().toISOString(),
  };
}
