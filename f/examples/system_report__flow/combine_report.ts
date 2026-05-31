export async function main(
  sysinfo: Record<string, unknown>,
  health: { hostname: string; checks: Record<string, unknown>; checked_at: string }
) {
  return {
    generated_at: new Date().toISOString(),
    system: sysinfo,
    health_checks: health,
    summary: {
      hostname: sysinfo.hostname,
      os: sysinfo.os,
      kernel: sysinfo.kernel,
      cpu_count: sysinfo.cpu_count,
      memory_free_mb: sysinfo.memory_free_mb,
      disk_usage_root: sysinfo.disk_usage_root,
      dns_ok: (health.checks as any).dns_ok,
      ps_version: (health.checks as any).powershell_version,
    },
  };
}
