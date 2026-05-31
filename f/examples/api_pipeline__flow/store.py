from typing import TypedDict, Any
import psycopg2
import psycopg2.extras
import json


class postgresql(TypedDict):
    host: str
    port: int
    user: str
    password: str
    dbname: str
    sslmode: str


def main(
    db: postgresql,
    records: dict,  # {record_count, records, source_url, transformed_at}
    table: str = "imported_data",
):
    rows = records.get("records", [])
    if not rows:
        return {"inserted": 0, "table": table}

    conn = psycopg2.connect(
        host=db["host"],
        port=db["port"],
        user=db["user"],
        password=db["password"],
        dbname=db["dbname"],
        sslmode=db.get("sslmode", "prefer"),
    )
    try:
        cur = conn.cursor()
        # Store each record as a JSONB row — table must exist with a `data` jsonb column
        # CREATE TABLE IF NOT EXISTS imported_data (id SERIAL PRIMARY KEY, data JSONB, imported_at TIMESTAMPTZ DEFAULT NOW())
        inserted = 0
        for row in rows:
            cur.execute(
                f"INSERT INTO {table} (data) VALUES (%s)",
                [psycopg2.extras.Json(row)],
            )
            inserted += 1
        conn.commit()
        return {
            "inserted": inserted,
            "table": table,
            "source_url": records.get("source_url"),
        }
    finally:
        conn.close()
