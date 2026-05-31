max_age_days="${1:-7}"
dry_run="${2:-true}"

before=$(df -h / | tail -1 | awk '{print $4}')

removed_files=0
freed_bytes=0

targets=("/tmp" "/var/tmp")

for dir in "${targets[@]}"; do
  if [ ! -d "$dir" ]; then continue; fi
  while IFS= read -r file; do
    size=$(stat -c%s "$file" 2>/dev/null || echo 0)
    freed_bytes=$((freed_bytes + size))
    removed_files=$((removed_files + 1))
    if [ "$dry_run" != "true" ]; then
      rm -f "$file" 2>/dev/null
    fi
  done < <(find "$dir" -maxdepth 3 -type f -mtime +"$max_age_days" 2>/dev/null)
done

after=$(df -h / | tail -1 | awk '{print $4}')
freed_mb=$(echo "scale=2; $freed_bytes / 1048576" | bc 2>/dev/null || echo "unknown")

cat << EOF
{
  "dry_run": $dry_run,
  "max_age_days": $max_age_days,
  "files_found": $removed_files,
  "freed_mb": "$freed_mb",
  "disk_free_before": "$before",
  "disk_free_after": "$after"
}
EOF
