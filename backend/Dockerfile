FROM php:8.4-apache

RUN apt-get update && apt-get install -y --no-install-recommends \
        libpq-dev \
        libcurl4-openssl-dev \
        libonig-dev \
        libxml2-dev \
        libzip-dev \
        unzip \
    && docker-php-ext-install -j"$(nproc)" curl dom mbstring pdo_mysql pdo_pgsql opcache xml zip \
    && a2enmod rewrite headers \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

ENV APACHE_DOCUMENT_ROOT=/var/www/html/public \
    PORT=10000

WORKDIR /var/www/html

COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --no-scripts --no-progress

COPY . .

RUN composer dump-autoload --no-dev --optimize \
    && printf '%s\n' '<VirtualHost *:80>' '    DocumentRoot ${APACHE_DOCUMENT_ROOT}' '    <Directory ${APACHE_DOCUMENT_ROOT}>' '        AllowOverride All' '        Require all granted' '    </Directory>' '    ErrorLog ${APACHE_LOG_DIR}/error.log' '    CustomLog ${APACHE_LOG_DIR}/access.log combined' '</VirtualHost>' > /etc/apache2/sites-available/000-default.conf \
    && mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint
RUN chmod +x /usr/local/bin/docker-entrypoint

EXPOSE 10000
ENTRYPOINT ["docker-entrypoint"]
CMD ["apache2-foreground"]
