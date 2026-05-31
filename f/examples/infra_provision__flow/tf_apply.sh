working_dir="$1"
var_file="$2"

cd "$working_dir"

var_flag=""
if [ -n "$var_file" ]; then
    var_flag="-var-file=$var_file"
fi

terraform apply -input=false -auto-approve $var_flag 2>&1
apply_exit=$?

if [ $apply_exit -ne 0 ]; then
    echo "{\"step\": \"apply\", \"status\": \"failed\", \"exit_code\": $apply_exit}" >&2
    exit $apply_exit
fi

cat << EOF
{
  "step": "apply",
  "working_dir": "$working_dir",
  "status": "ok"
}
EOF
