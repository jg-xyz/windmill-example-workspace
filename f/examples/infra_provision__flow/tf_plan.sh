working_dir="$1"
var_file="$2"

cd "$working_dir"

plan_file="/tmp/tfplan_$(date +%s)"
var_flag=""
if [ -n "$var_file" ]; then
    var_flag="-var-file=$var_file"
fi

terraform plan -input=false -out="$plan_file" $var_flag 2>&1
plan_exit=$?

if [ $plan_exit -ne 0 ]; then
    echo "{\"step\": \"plan\", \"status\": \"failed\", \"exit_code\": $plan_exit}" >&2
    exit $plan_exit
fi

cat << EOF
{
  "step": "plan",
  "working_dir": "$working_dir",
  "plan_file": "$plan_file",
  "status": "ok"
}
EOF
