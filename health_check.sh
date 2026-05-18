#!/bin/bash

WEBHOOK_URL=$DISCORD_WEBHOOK_URL

mkdir -p logs

TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
LOGFILE="logs/system_health-$TIMESTAMP.log"

ALERT_MSG=""
SUMMARY_MSG=""

echo "===== SYSTEM HEALTH CHECK =====" >> $LOGFILE
echo "Time: $TIMESTAMP" >> $LOGFILE
echo "" >> $LOGFILE

# ===== CPU =====
echo "===== CPU Usage =====" >> $LOGFILE
CPU_INFO=$(top -l 1 | grep "CPU usage")
echo "$CPU_INFO" >> $LOGFILE
SUMMARY_MSG="$SUMMARY_MSG\n🖥️ CPU: $CPU_INFO"
echo "" >> $LOGFILE

# ===== MEMORY =====
echo "===== Memory Usage =====" >> $LOGFILE
vm_stat >> $LOGFILE
echo "" >> $LOGFILE

# ===== DISK =====
echo "===== Disk Usage =====" >> $LOGFILE
df -h >> $LOGFILE
echo "" >> $LOGFILE

# ===== UPTIME =====
echo "===== Uptime =====" >> $LOGFILE
uptime >> $LOGFILE
echo "" >> $LOGFILE

echo "===== Load Average =====" >> $LOGFILE
uptime | awk -F'load averages:' '{print $2}' >> $LOGFILE
echo "" >> $LOGFILE

echo "===== Disk Inode Usage =====" >> $LOGFILE
df -i >> $LOGFILE
echo "" >> $LOGFILE

echo "===== Last Reboot =====" >> $LOGFILE
who -b >> $LOGFILE 2>/dev/null || sysctl kern.boottime >> $LOGFILE
echo "" >> $LOGFILE
# ===== PROCESSES =====
echo "===== Running Processes =====" >> $LOGFILE
ps aux | head -n 10 >> $LOGFILE
echo "" >> $LOGFILE

echo "===== Internet Connectivity =====" >> $LOGFILE

if curl -s --max-time 5 https://www.google.com > /dev/null
then
  echo "Internet: OK" >> $LOGFILE
  SUMMARY_MSG="$SUMMARY_MSG\n🌐 Internet: OK"
else
  echo "Internet: DOWN" >> $LOGFILE
  ALERT_MSG="$ALERT_MSG\n🚨 Internet is DOWN"
  SUMMARY_MSG="$SUMMARY_MSG\n🌐 Internet: DOWN"
fi

echo "" >> $LOGFILE
# ===== TOP CPU =====
echo "===== Top CPU Processes =====" >> $LOGFILE
ps aux | sort -nrk 3 | head -5 >> $LOGFILE
echo "" >> $LOGFILE

# ===== TOP MEMORY =====
echo "===== Top Memory Processes =====" >> $LOGFILE
ps aux | sort -nrk 4 | head -5 >> $LOGFILE
echo "" >> $LOGFILE

# ===== DOCKER =====
echo "===== Docker Status =====" >> $LOGFILE
if command -v docker > /dev/null
then
  docker ps >> $LOGFILE
else
  echo "Docker not installed" >> $LOGFILE
fi
echo "" >> $LOGFILE

# ===== NETWORK =====
echo "===== Active Network Connections =====" >> $LOGFILE
lsof -i -P -n | head -10 >> $LOGFILE
echo "" >> $LOGFILE

# ===== LOG ERRORS =====
echo "===== Recent Errors (last 1h) =====" >> $LOGFILE
log show --predicate 'eventMessage contains "error"' --last 1h | head -10 >> $LOGFILE
echo "" >> $LOGFILE

# ===== DISK ALERT =====
echo "===== Disk Alert Check =====" >> $LOGFILE
DISK_USAGE=$(df / | awk 'NR==2 {print $5}' | sed 's/%//')

if [ "$DISK_USAGE" -gt 80 ]
then
  echo "WARNING: Disk usage is above 80% ($DISK_USAGE%)" >> $LOGFILE
  ALERT_MSG="$ALERT_MSG\n⚠️ Disk usage high: $DISK_USAGE%"
else
  echo "Disk usage is normal ($DISK_USAGE%)" >> $LOGFILE
fi

SUMMARY_MSG="$SUMMARY_MSG\n💾 Disk Usage: $DISK_USAGE%"

echo "" >> $LOGFILE

# ===== FINAL MESSAGE =====
FINAL_MSG="📊 SYSTEM STATUS\n$SUMMARY_MSG"

if [ -n "$ALERT_MSG" ]
then
  FINAL_MSG="$FINAL_MSG\n\n🚨 ALERTS:$ALERT_MSG"
fi

# ===== SEND TO DISCORD =====
curl -H "Content-Type: application/json" \
-d "{\"content\":\"$FINAL_MSG\"}" \
"$WEBHOOK_URL"

# ===== OPTIONAL LOG CLEANUP (keep last 20 logs) =====
ls -t logs | tail -n +21 | xargs -I {} rm -f "logs/{}"

