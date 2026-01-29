#!/bin/bash
# Market Legends Cron Script
# Runs every 2 hours during market hours

set -e

export ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY:-}"
export DB_HOST="${DB_HOST:-localhost}"
export DB_PORT="${DB_PORT:-5432}"
export DB_NAME="${DB_NAME:-greenbanaanas}"
export DB_USER="${DB_USER:-greenbanaanas}"
export DB_PASSWORD="${DB_PASSWORD:-greenbanaanas2026}"

cd /home/greenbanaanas/greenbanaanas

echo ""
echo "=========================================="
echo "MARKET LEGENDS CRON - $(date)"
echo "=========================================="

python3 -m services.market_legends --min-move 3.0 --max 5

echo "[DONE] $(date)"
