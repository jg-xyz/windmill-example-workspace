host="$1"
port="$2"
user="$3"
dbname="$4"
output_dir="${5:-/tmp/pg_backups}"
password="$6"

mkdir -p "$output_dir"
timestamp=$(date +%Y%m%d_%H%M%S)
outfile="$output_dir/${dbname}_${timestamp}.sql.gz"

export PGPASSWORD="$password"
pg_dump -h "$host" -p "$port" -U "$user" "$dbname" | gzip > "$outfile"
unset PGPASSWORD

size=$(du -sh "$outfile" | cut -f1)

cat << EOF
{
  "file": "$outfile",
  "database": "$dbname",
  "host": "$host",
  "size": "$size",
  "timestamp": "$timestamp",
  "status": "ok"
}
EOF
