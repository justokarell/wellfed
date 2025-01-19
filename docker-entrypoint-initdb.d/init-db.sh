#!/bin/bash
set -e

echo "Initializing database extensions..."

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    -- First create the extensions
    CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
    CREATE EXTENSION IF NOT EXISTS postgis;

    -- Verify PostGIS is installed
    SELECT PostGIS_Version();
EOSQL

echo "Database extensions initialized successfully"
