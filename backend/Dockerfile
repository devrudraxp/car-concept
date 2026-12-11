FROM php:8.3-apache

RUN apt-get update && apt-get install -y \
    libpq-dev \
    && docker-php-ext-install pdo pdo_pgsql pgsql \
    && a2enmod rewrite headers \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /var/www/html

COPY . /var/www/html

RUN mkdir -p /var/www/html/uploads/cars /var/www/html/storage/logs /var/www/html/storage/ratelimit \
    && chown -R www-data:www-data /var/www/html/uploads /var/www/html/storage \
    && chmod +x /var/www/html/docker-entrypoint.sh

RUN sed -i 's/AllowOverride None/AllowOverride All/g' /etc/apache2/apache2.conf

# Bake in the front-controller vhost (FallbackResource -> /index.php) so
# /api/* reaches PHP even if .htaccess overrides are ignored in-container.
COPY apache-vhost.conf /etc/apache2/sites-available/000-default.conf

# Render sets $PORT at runtime (default 10000); docker-entrypoint.sh rebinds
# Apache Listen/VirtualHost to it. 80 is only the local-docker default here.
EXPOSE 10000

ENTRYPOINT ["/var/www/html/docker-entrypoint.sh"]
