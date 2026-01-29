#!/bin/bash
# News Analyzer Cron Script
# Runs every 30 minutes via crontab
# Add to crontab: */30 * * * * /home/greenbanaanas/greenbanaanas/services/news_cron.sh >> /var/log/news_analyzer.log 2>&1

set -e

# Load environment
export ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY:-}"
export DB_HOST="${DB_HOST:-localhost}"
export DB_PORT="${DB_PORT:-5432}"
export DB_NAME="${DB_NAME:-greenbanaanas}"
export DB_USER="${DB_USER:-greenbanaanas}"
export DB_PASSWORD="${DB_PASSWORD:-greenbanaanas2026}"

# Change to project directory
cd /home/greenbanaanas/greenbanaanas

# Timestamp
echo ""
echo "=========================================="
echo "NEWS ANALYZER CRON - $(date)"
echo "=========================================="

# Run analyzer (fetches + analyzes + syncs to PostgreSQL)
python3 -m services.news_analyzer

echo "[DONE] $(date)"
