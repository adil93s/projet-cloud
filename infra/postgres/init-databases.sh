#!/bin/sh
# Une base et un utilisateur par microservice ("database per service").
# Exécuté une seule fois par l'image postgres, au premier démarrage (volume vide).
set -eu

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-SQL
    CREATE USER catalog WITH PASSWORD '${CATALOG_DB_PASSWORD}';
    CREATE DATABASE catalog OWNER catalog;
    REVOKE ALL ON DATABASE catalog FROM PUBLIC;

    CREATE USER booking WITH PASSWORD '${BOOKING_DB_PASSWORD}';
    CREATE DATABASE booking OWNER booking;
    REVOKE ALL ON DATABASE booking FROM PUBLIC;
SQL
