#!/usr/bin/env bash
set -euo pipefail

DEPLOY_DIR="/var/www/bict.com/bict2026_projects/finalyearprojects/echotask"
BACKEND_DIR="$DEPLOY_DIR/backend"
FRONTEND_DIR="$DEPLOY_DIR/frontend"
VENV_DIR="$DEPLOY_DIR/venv"
SYSTEMD_SERVICE="echotask-backend"
NGINX_CONF="echotask"
SERVER_IP="192.168.5.20"
SSH_USER="ictlab"

echo "=== EchoTask Deployment ==="

# ── 1. FIREWALL (UFW) ──────────────────────────────────────────────────
echo "[1/4] Configuring UFW..."
sudo ufw allow 7171/tcp comment 'EchoTask Frontend'
sudo ufw allow 7272/tcp comment 'EchoTask Backend API'
sudo ufw reload
sudo ufw status numbered

# ── 2. POSTGRESQL DATABASE ─────────────────────────────────────────────
echo "[2/4] Setting up PostgreSQL..."
sudo -u postgres psql -c "CREATE DATABASE echotask;"
sudo -u postgres psql -c "CREATE USER ictlab WITH PASSWORD 'Mzuni#2025';"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE echotask TO ictlab;"
sudo -u postgres psql -c "ALTER DATABASE echotask OWNER TO ictlab;"
sudo -u postgres psql -d echotask -c "GRANT ALL ON SCHEMA public TO ictlab;"

# Prepare .env with production database URL
sed -i '/^DATABASE_URL=/d' "$BACKEND_DIR/.env" 2>/dev/null || true
echo 'DATABASE_URL=postgres://ictlab:Mzuni%232025@localhost:5432/echotask' >> "$BACKEND_DIR/.env"

# Run migrations
cd "$BACKEND_DIR"
source "$VENV_DIR/bin/activate"
python manage.py makemigrations
python manage.py migrate
python manage.py collectstatic --noinput
deactivate

# ── 3. SYSTEMD & GUNICORN ──────────────────────────────────────────────
echo "[3/4] Setting up systemd service..."
sudo cp "$DEPLOY_DIR/infra/deployment/echotask-backend.service" /etc/systemd/system/echotask-backend.service
sudo systemctl daemon-reload
sudo systemctl start echotask-backend
sudo systemctl enable echotask-backend
sudo systemctl status echotask-backend --no-pager

# ── 4. NGINX ───────────────────────────────────────────────────────────
echo "[4/4] Configuring Nginx..."
sudo cp "$DEPLOY_DIR/infra/nginx/echotask.conf" /etc/nginx/sites-available/echotask.conf
sudo ln -sf /etc/nginx/sites-available/echotask.conf /etc/nginx/sites-enabled/echotask.conf
sudo nginx -t
sudo systemctl restart nginx

echo "=== Deployment complete ==="
echo "Frontend : http://$SERVER_IP:7171"
echo "Backend  : http://$SERVER_IP:7272"
