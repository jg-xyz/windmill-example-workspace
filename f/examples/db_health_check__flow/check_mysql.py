from typing import TypedDict
import pymysql


class mysql(TypedDict):
    host: str
    port: int
    user: str
    password: str
    database: str


def main(db: mysql):
    try:
        conn = pymysql.connect(
            host=db["host"],
            port=db["port"],
            user=db["user"],
            password=db["password"],
            database=db["database"],
            connect_timeout=5,
        )
        cur = conn.cursor()
        cur.execute("SELECT VERSION()")
        version = cur.fetchone()[0]
        conn.close()
        return {"host": db["host"], "status": "ok", "version": version}
    except Exception as e:
        return {"host": db["host"], "status": "error", "error": str(e)}
