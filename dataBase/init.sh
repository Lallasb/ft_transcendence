
#!/bin/bash

set -eu

create_service_database() {
  local DB_NAME="$1"
  local DB_USER="$2"
  local DB_PASSWORD="$3"

  echo "Creating database ${DB_NAME} for ${DB_USER}..."

  psql \
    --username "$POSTGRES_USER" \
    --dbname "$POSTGRES_DB" \
    --set=ON_ERROR_STOP=1 \
    --set=db_name="$DB_NAME" \
    --set=db_user="$DB_USER" \
    --set=db_password="$DB_PASSWORD" <<'SQL'

-- Create service user if it doesn't exist
SELECT format(
    'CREATE ROLE %I LOGIN PASSWORD %L',
    :'db_user',
    :'db_password'
)
WHERE NOT EXISTS (
    SELECT 1 FROM pg_roles WHERE rolname = :'db_user'
)
\gexec

-- Update password, including for an existing role
SELECT format(
    'ALTER ROLE %I WITH LOGIN PASSWORD %L',
    :'db_user',
    :'db_password'
)
\gexec

-- Create service database if it doesn't exist
SELECT format(
    'CREATE DATABASE %I OWNER %I',
    :'db_name',
    :'db_user'
)
WHERE NOT EXISTS (
    SELECT 1 FROM pg_database WHERE datname = :'db_name'
)
\gexec

SQL

  echo "Database ${DB_NAME} ready!"
}

create_service_database "user_db" "$USER_DB_USER" "$USER_DB_PASSWORD"

create_service_database "game_db" "$GAME_DB_USER" "$GAME_DB_PASSWORD"

create_service_database "chat_db" "$CHAT_DB_USER" "$CHAT_DB_PASSWORD"

create_service_database "friends_db" "$FRIENDS_DB_USER" "$FRIENDS_DB_PASSWORD"

echo "All databases created successfully."
