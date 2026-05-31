# Windmill Workspace

Config-as-code workspace for the self-hosted Windmill instance. Managed via `wmill` CLI and synced with `mise` tasks.

## Structure

```
windmill-workspace/
├── wmill.yaml              # sync config (includes, excludes, workspace bindings)
├── mise.toml               # task runner
├── f/
│   ├── databases/          # DB resource definitions
│   │   ├── postgres_db1.resource.json
│   │   ├── postgres_db2.resource.json
│   │   ├── postgres_db3.resource.json
│   │   ├── postgres_db4.resource.json
│   │   ├── mysql_main.resource.json
│   │   ├── mssql_main.resource.json
│   │   └── redis_main.resource.json
│   └── monitoring/
│       └── signoz_main.resource.json
```

Everything under `f/` is a shared folder — accessible to all workspace users.

---

## Tasks

```bash
mise run pull          # pull remote → local
mise run push          # push local → remote
mise run pull-dry      # preview pull diff
mise run push-dry      # preview push diff
mise run lint          # lint + dry-run push
mise run resources     # list remote resources
mise run resource-types  # list resource types
mise run vars          # list remote variables
mise run status        # list workspace profiles
```

---

## Resources

Resources store connection credentials for external services. Files follow the pattern:

```
{path}.resource.json
```

### File format

```json
{
  "description": "Human-readable description",
  "resource_type": "postgresql",
  "value": {
    "host": "db.example.com",
    "port": 5432,
    "user": "myuser",
    "password": "$var:g/all/my_password",
    "dbname": "mydb",
    "sslmode": "prefer"
  }
}
```

### Adding a new resource

1. Create the file under `f/` (or a subfolder):
   ```bash
   # example: f/databases/postgres_db5.resource.json
   ```

2. Set `resource_type` to a valid type. Check available types:
   ```bash
   mise run resource-types
   ```
   Common types: `postgresql`, `mysql`, `ms_sql_server`, `redis`, `signoz`, `http`, `smtp`

3. Reference secrets via variables — never hardcode passwords:
   ```json
   "password": "$var:g/all/my_secret_name"
   ```

4. Create the corresponding secret in Windmill UI or via CLI:
   ```bash
   wmill variable add "mysecretvalue" g/all/my_secret_name --secret
   ```

5. Push:
   ```bash
   mise run push
   ```

### Variable reference formats

| Format | Scope |
|---|---|
| `$var:g/all/name` | Global (all users) |
| `$var:u/username/name` | User-scoped |
| `$var:f/folder/name` | Folder-scoped |

### Current resources and their secrets

| Resource | Secret variable |
|---|---|
| `f/databases/postgres_db1` | `g/all/postgres_db1_password` |
| `f/databases/postgres_db2` | `g/all/postgres_db2_password` |
| `f/databases/postgres_db3` | `g/all/postgres_db3_password` |
| `f/databases/postgres_db4` | `g/all/postgres_db4_password` |
| `f/databases/mysql_main` | `g/all/mysql_main_password` |
| `f/databases/mssql_main` | `g/all/mssql_main_password` |
| `f/databases/redis_main` | `g/all/redis_main_password` |
| `f/monitoring/signoz_main` | `g/all/signoz_api_key` |

All `host`, `user`, `dbname`, and `baseUrl` fields are set to `PLACEHOLDER` — replace before pushing.

---

## Scripts

Scripts live under `f/` (shared) or `u/<username>/` (user-owned). File extensions determine runtime:

| Extension | Runtime |
|---|---|
| `.ts` | Bun (default) |
| `.py` | Python 3 |
| `.go` | Go |
| `.sh` | Bash |
| `.sql` | PostgreSQL / MySQL / MSSQL (depends on resource type) |

Each script needs a metadata sidecar with the same name + `.yaml`:

```yaml
# f/databases/query_users.ts.yaml
summary: Query users table
description: Returns all active users
schema:
  type: object
  properties:
    limit:
      type: integer
      default: 100
  required: []
```

### Adding a new script

1. Create the script file, e.g. `f/databases/query_users.ts`
2. Export a `main` function — Windmill calls this as the entrypoint:
   ```typescript
   import { Client } from "pg";

   export async function main(db: RT.Postgresql, limit: number = 100) {
     const client = new Client({
       host: db.host, port: db.port, user: db.user,
       password: db.password, database: db.dbname,
     });
     await client.connect();
     const res = await client.query("SELECT * FROM users LIMIT $1", [limit]);
     await client.end();
     return res.rows;
   }
   ```
3. Create the `.yaml` metadata sidecar
4. `mise run push`

---

## Flows

Flows are multi-step pipelines. They live as directories:

```
f/my_flow__flow/
├── flow.yaml         # flow definition (steps, error handlers, etc.)
└── step_0.ts         # inline script for step 0 (if inline)
```

### Adding a new flow

Use the Windmill UI to build the flow visually, then pull it down:

```bash
mise run pull
```

Or create the directory and `flow.yaml` manually — see Windmill flow YAML reference.

---

## Schedules

Schedules are not synced by default. To enable:

```yaml
# wmill.yaml
includeSchedules: true
```

Then pull to get existing schedules as `*.schedule.yaml` files.

---

## Workflow

```
edit files locally
       ↓
mise run lint        # validate
       ↓
mise run push-dry    # preview changes
       ↓
mise run push        # apply
```

To pick up changes made in the UI:

```bash
mise run pull
git add -A && git commit -m "sync from UI"
```
