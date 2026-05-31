hostname=$(hostname)
os=$(uname -s)
kernel=$(uname -r)
arch=$(uname -m)
uptime_sec=$(awk '{print int($1)}' /proc/uptime 2>/dev/null || echo 0)
cpu_count=$(nproc 2>/dev/null || sysctl -n hw.ncpu 2>/dev/null || echo 0)
mem_total_kb=$(grep MemTotal /proc/meminfo 2>/dev/null | awk '{print $2}' || echo 0)
mem_free_kb=$(grep MemAvailable /proc/meminfo 2>/dev/null | awk '{print $2}' || echo 0)
disk_usage=$(df -h / 2>/dev/null | tail -1 | awk '{print $5}' || echo "unknown")
load=$(cat /proc/loadavg 2>/dev/null | awk '{print $1, $2, $3}' || echo "unknown")

cat << EOF
{
  "hostname": "$hostname",
  "os": "$os",
  "kernel": "$kernel",
  "arch": "$arch",
  "uptime_seconds": $uptime_sec,
  "cpu_count": $cpu_count,
  "memory_total_mb": $(( mem_total_kb / 1024 )),
  "memory_free_mb": $(( mem_free_kb / 1024 )),
  "disk_usage_root": "$disk_usage",
  "load_average": "$load"
}
EOF
