host="$1"
port="$2"

if redis-cli -h "$host" -p "$port" --no-auth-warning PING 2>/dev/null | grep -q "PONG"; then
    echo "{\"host\": \"$host\", \"port\": $port, \"status\": \"ok\"}"
else
    # fallback: TCP check
    if timeout 5 bash -c "echo > /dev/tcp/$host/$port" 2>/dev/null; then
        echo "{\"host\": \"$host\", \"port\": $port, \"status\": \"reachable_no_auth\"}"
    else
        echo "{\"host\": \"$host\", \"port\": $port, \"status\": \"unreachable\"}"
    fi
fi
