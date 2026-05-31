from typing import TypedDict, Any
import psycopg2
import psycopg2.extras


class postgresql(TypedDict):
    host: str
    port: int
    user: str
    password: str
    dbname: str
    sslmode: str


def main(db: postgresql, query: str, params: list = None):
    conn = psycopg2.connect(
        host=db["host"],
        port=db["port"],
        user=db["user"],
        password=db["password"],
        dbname=db["dbname"],
        sslmode=db.get("sslmode", "prefer"),
    )
    try:
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute(query, params or [])
        if cur.description:
            rows = [dict(r) for r in cur.fetchall()]
        else:
            conn.commit()
            rows = []
        return {"rows": rows, "row_count": len(rows)}
    finally:
        conn.close()
