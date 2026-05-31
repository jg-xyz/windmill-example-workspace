export async function main(
  postgres_results: { pg_results: Array<{ name: string; host: string; status: string; version?: string; error?: string }> },
  mysql_result: { host: string; status: string; version?: string; error?: string },
  mssql_result: { host: string; port: number; status: string; error?: string },
  redis_result: { host: string; port: number; status: string }
) {
  const all = [
    ...postgres_results.pg_results,
    { name: "mysql_main", ...mysql_result },
    { name: "mssql_main", ...mssql_result },
    { name: "redis_main", ...redis_result },
  ];

  const healthy = all.filter((r) => r.status === "ok" || r.status === "reachable");
  const unhealthy = all.filter((r) => r.status !== "ok" && r.status !== "reachable");

  return {
    total: all.length,
    healthy: healthy.length,
    unhealthy: unhealthy.length,
    all_healthy: unhealthy.length === 0,
    results: all,
  };
}
