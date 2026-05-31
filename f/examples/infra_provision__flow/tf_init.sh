working_dir="$1"

if [ ! -d "$working_dir" ]; then
    echo "Error: working_dir '$working_dir' does not exist" >&2
    exit 1
fi

cd "$working_dir"
terraform init -input=false 2>&1

cat << EOF
{
  "step": "init",
  "working_dir": "$working_dir",
  "status": "ok"
}
EOF
