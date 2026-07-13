# Dino’s FreshFlow — local MySQL setup

This folder contains a fully local **MySQL 8 + Next.js** demonstration for **Option A · Biscuit line** and **Option B · Juice, water & tomato sauce**. It uses entirely fictional inventory, suppliers, batches, and consumption values.

Once started, you can use:

- **Option B dashboard:** `http://localhost:3000/option-b`
- **Adminer database interface:** `http://localhost:8080`
- **MySQL host port:** `127.0.0.1:3307`

> Both dashboards now use the same MySQL database: open `/` for **Option A · Biscuit line demo** and `/option-b` for **Option B · Juice, water & tomato sauce demo**.

## What you need

1. [Docker Desktop](https://www.docker.com/products/docker-desktop/) running.
2. Node.js 20 or later.
3. The project opened in VS Code.

The scripts target **MySQL 8.0.16+** and use InnoDB, `DECIMAL`, foreign keys, row locking, stored procedures, views, and enforced check constraints. They are not PostgreSQL/SQLite scripts.

## Fastest setup — Windows / PowerShell

From the VS Code terminal at the project root:

```powershell
.\mysql\start-option-b.ps1
npm install
npm run dev
```

Then open:

```text
http://localhost:3000/option-b
```

The PowerShell helper creates these local files if they do not exist:

- `mysql/.env` — Docker/MySQL configuration
- `.env.local` — Next.js-to-MySQL connection configuration

The generated passwords are strictly local development values. Change them if the database is exposed outside your computer.

## Fastest setup — macOS / Linux

```bash
bash mysql/start-option-b.sh
npm install
npm run dev
```

Then open `http://localhost:3000/option-b`.

## Manual setup

If you prefer to run every step yourself:

```bash
# Windows PowerShell
Copy-Item mysql/.env.example mysql/.env
Copy-Item .env.option-b.example .env.local

# macOS / Linux
cp mysql/.env.example mysql/.env
cp .env.option-b.example .env.local

# All operating systems
npm install
docker compose --env-file mysql/.env -f docker-compose.option-b.yml up -d
npm run dev
```

Docker imports the schema plus both Option A and Option B sample datasets automatically the **first time** that the named database volume is created.

> If you started the earlier Option B-only Docker setup before this update, reset the local demo once so Option A is seeded too:
>
> ```bash
> docker compose --env-file mysql/.env -f docker-compose.option-b.yml down -v
> docker compose --env-file mysql/.env -f docker-compose.option-b.yml up -d
> ```

## Confirm Docker is ready

```bash
docker compose --env-file mysql/.env -f docker-compose.option-b.yml ps
```

Wait until `dino-option-b-mysql` reports `healthy`. If it is still starting, view its logs:

```bash
docker compose --env-file mysql/.env -f docker-compose.option-b.yml logs -f mysql-option-b
```

## Verify Option B data without changing it

Run the read-only verifier after the container becomes healthy:

```bash
docker compose --env-file mysql/.env -f docker-compose.option-b.yml exec -T mysql-option-b sh -c 'mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE"' < mysql/04_verify_option_b.sql
```

It should report one **Option B** scenario, **8 materials**, **3 products**, the three product recipes, FIFO-sorted batches, the stock-health forecast, and active alerts. This command does not perform a production run or change any quantities.

## Use the Option B interface

1. Open `http://localhost:3000/option-b`.
2. Confirm the workspace says **Option B · Juice, water & tomato sauce demo** and **Dino**.
3. Click **Record production**.
4. Keep the sample 300-bottle Mango Nectar order or enter another number.
5. Click **Confirm Option B FIFO run**.

The MySQL stored procedure `sp_record_fifo_production` then:

- starts a database transaction;
- locks eligible batches in received-date/batch-number FIFO order with `FOR UPDATE`;
- consumes material quantities from the oldest batches first;
- writes an auditable `inventory_transactions` row per batch allocation;
- evaluates low-stock and near-expiry alert observers;
- commits everything or rolls everything back if any ingredient is short.

## Open Adminer (MySQL interface)

Open `http://localhost:8080` and use:

| Field | Value |
| --- | --- |
| System | MySQL |
| Server | `mysql-option-b` |
| Username | `dino` |
| Password | the `MYSQL_PASSWORD` value in `mysql/.env` |
| Database | `dino_freshflow_demo` |

Useful query:

```sql
SELECT
  material_name,
  unit,
  on_hand,
  safety_stock,
  projected_days_cover,
  predicted_runout_date,
  oldest_batch_rul_days,
  stock_status
FROM vw_material_health
WHERE scenario_code = 'B'
ORDER BY material_name;
```

## Files

| File | Purpose |
| --- | --- |
| `01_schema.sql` | Shared MySQL schema, health view, alert evaluator, and atomic FIFO procedure. |
| `02_seed_option_a_biscuit_line.sql` | Option A seed data for manual MySQL demonstrations. |
| `03_seed_option_b_beverage_sauce_line.sql` | Option B seed data loaded by the Docker stack. |
| `start-option-b.ps1` | Windows starter helper. |
| `start-option-b.sh` | macOS/Linux starter helper. |
| `../docker-compose.option-b.yml` | Local MySQL and Adminer containers. |
| `../.env.option-b.example` | Next.js Option B connection template. |

## Manual MySQL import

If you already have a MySQL 8 server and do not want Docker:

```bash
mysql -u root -p < mysql/01_schema.sql
mysql -u root -p < mysql/03_seed_option_b_beverage_sauce_line.sql
```

Set `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER`, and `MYSQL_PASSWORD` in `.env.local`, then run `npm run dev` and open `/option-b`.

## Direct SQL FIFO test

This changes the local demo inventory. Use it from Adminer’s SQL command page or a MySQL terminal:

```sql
USE dino_freshflow_demo;

CALL sp_record_fifo_production(
  'B',
  'JUI-MANGO-1L',
  300.000,
  'Dino',
  'Option B portfolio FIFO test'
);
```

Other Option B recipes:

```sql
CALL sp_record_fifo_production('B', 'SAU-TOM-500', 150.000, 'Dino', 'Tomato sauce FIFO test');
CALL sp_record_fifo_production('B', 'WAT-PURE-500', 500.000, 'Dino', 'Water FIFO test');
```

## Reset Option B back to its original sample data

This permanently removes the **local Docker demo volume**, then re-imports schema and seed data on the next start:

```bash
docker compose --env-file mysql/.env -f docker-compose.option-b.yml down -v
docker compose --env-file mysql/.env -f docker-compose.option-b.yml up -d
```

Do not use this command against a real factory database.

## Stop the local services

```bash
docker compose --env-file mysql/.env -f docker-compose.option-b.yml down
```
