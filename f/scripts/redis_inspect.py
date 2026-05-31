from typing import TypedDict
import redis as redis_lib


class redis(TypedDict):
    host: str
    port: int
    password: str
    db: int


def main(db: redis, pattern: str = "*", sample_count: int = 20):
    r = redis_lib.Redis(
        host=db["host"],
        port=db["port"],
        password=db.get("password") or None,
        db=db.get("db", 0),
        decode_responses=True,
        socket_connect_timeout=5,
    )

    info = r.info("all")
    keys = r.keys(pattern)
    sample = keys[:sample_count]

    key_details = []
    for key in sample:
        try:
            ktype = r.type(key)
            ttl = r.ttl(key)
            size = r.memory_usage(key) or 0
            key_details.append({"key": key, "type": ktype, "ttl": ttl, "memory_bytes": size})
        except Exception:
            key_details.append({"key": key, "type": "error"})

    return {
        "total_keys": len(keys),
        "pattern": pattern,
        "sample": key_details,
        "memory": {
            "used_mb": round(info.get("used_memory", 0) / 1024 / 1024, 2),
            "peak_mb": round(info.get("used_memory_peak", 0) / 1024 / 1024, 2),
            "max_mb": round(info.get("maxmemory", 0) / 1024 / 1024, 2) or "unlimited",
        },
        "stats": {
            "connected_clients": info.get("connected_clients"),
            "uptime_days": info.get("uptime_in_days"),
            "hits": info.get("keyspace_hits"),
            "misses": info.get("keyspace_misses"),
            "evicted_keys": info.get("evicted_keys"),
        },
    }
