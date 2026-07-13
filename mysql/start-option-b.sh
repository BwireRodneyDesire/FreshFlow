#!/usr/bin/env bash
set -euo pipefail

project_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
mysql_env="$project_root/mysql/.env"
mysql_env_example="$project_root/mysql/.env.example"
next_env="$project_root/.env.local"
next_env_example="$project_root/.env.option-b.example"
compose_file="$project_root/docker-compose.option-b.yml"

if [[ ! -f "$mysql_env" ]]; then
  cp "$mysql_env_example" "$mysql_env"
  echo "Created mysql/.env from the template. Change its local development passwords if needed."
fi

if [[ ! -f "$next_env" ]]; then
  cp "$next_env_example" "$next_env"
  echo "Created .env.local for the Option B dashboard."
fi

docker compose --env-file "$mysql_env" -f "$compose_file" up -d

echo
echo "Option B MySQL is starting for Dino."
echo "Dashboard: run npm run dev, then open http://localhost:3000/option-b"
echo "Database UI: http://localhost:8080 (server: mysql-option-b; user: dino)"
