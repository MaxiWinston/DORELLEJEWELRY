#!/bin/sh
set -eu
cd /app/backend
python manage.py migrate --noinput
python manage.py ensure_admin
if [ "${LOAD_STOREFRONT_SEED:-0}" = "1" ]; then
  python manage.py initialize_storefront
fi
python manage.py collectstatic --noinput
gunicorn config.wsgi:application --bind 127.0.0.1:8000 --workers 2 &
backend_pid=$!
cd /app/frontend
node node_modules/next/dist/bin/next start -H 0.0.0.0 -p "${PORT:-10000}" &
frontend_pid=$!
trap 'kill "$backend_pid" "$frontend_pid" 2>/dev/null || true' INT TERM EXIT
wait "$frontend_pid"
