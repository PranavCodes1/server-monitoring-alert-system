#!/bin/bash

WEBHOOK_URL=$DISCORD_WEBHOOK_URL
LOG_DIR="$HOME/monitoring/logs"

# Get latest log file
LATEST_LOG=$(ls -t $LOG_DIR | head -n 1)

# Send file to Discord
curl -F "file=@$LOG_DIR/$LATEST_LOG" "$WEBHOOK_URL"
