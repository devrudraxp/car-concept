#!/bin/sh
# Render injects $PORT (default 10000); point Apache at it, optionally run
# tracked migrations, then serve. Without this the container binds :80 and
# Render health checks fail.
set -e

PORT="${PORT:-10000}"
export PORT

sed -i -E "s/^Listen [0-9]+/Listen ${PORT}/" /etc/apache2/ports.conf
sed -i -E "s/<VirtualHost \*:[0-9]+>/<VirtualHost *:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# Writable runtime dirs (ephemeral on Render — see README notes)
mkdir -p /var/www/html/uploads/cars /var/www/html/storage/logs /var/www/html/storage/ratelimit
chown -R www-data:www-data /var/www/html/uploads /var/www/html/storage || true

if [ "${RUN_MIGRATIONS:-false}" = "true" ]; then
  echo "Running database migrations..."
  php database/migrate.php
fi

# Only enable for the very first deploy (seed upserts overwrite admin edits).
if [ "${RUN_SEED:-false}" = "true" ]; then
  echo "Seeding database..."
  php database/seed.php
fi

a2enmod rewrite >/dev/null 2>&1 || true

exec apache2-foreground
