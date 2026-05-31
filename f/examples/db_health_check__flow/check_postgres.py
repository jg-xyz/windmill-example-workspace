from typing import TypedDict
import psycopg2


class postgresql(TypedDict):
    host: str
    port: int
    user: str
    password: str
    dbname: str
    sslmode: str


def try_connect(name: str, db: postgresql) -> dict:
    try:
        conn = psycopg2.connect(
            host=db["host"],
            port=db["port"],
            user=db["user"],
            password=db["password"],
            dbname=db["dbname"],
            sslmode=db.get("sslmode", "prefer"),
            connect_timeout=5,
        )
        cur = conn.cursor()
        cur.execute("SELECT version()")
        version = cur.fetchone()[0]
        conn.close()
        return {"name": name, "host": db["host"], "status": "ok", "version": version}
    except Exception as e:
        return {"name": name, "host": db["host"], "status": "error", "error": str(e)}


def main(db1: postgresql, db2: postgresql, db3: postgresql, db4: postgresql):
    return {
        "pg_results": [
            try_connect("postgres_db1", db1),
            try_connect("postgres_db2", db2),
            try_connect("postgres_db3", db3),
            try_connect("postgres_db4", db4),
        ]
    }
