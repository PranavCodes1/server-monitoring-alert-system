# 🖥️ Server Monitoring & Alerting System

A lightweight server monitoring and alerting system built using Bash scripting, Cron jobs, and Discord webhooks.

This project monitors system health, stores logs locally with timestamps, and sends real-time alerts and status updates to Discord.

---

# 🚀 Features

* CPU usage monitoring
* Memory usage monitoring
* Disk usage monitoring
* Load average monitoring
* Uptime monitoring
* Internet connectivity checks
* Running process monitoring
* Top CPU-consuming processes
* Top memory-consuming processes
* Docker container status monitoring
* Network connection monitoring
* Disk inode usage checks
* Last reboot information
* Basic system log/error monitoring
* Timestamped log generation
* Discord webhook integration
* Cron job automation
* Automated log cleanup

---

# 🛠️ Technologies Used

* Bash Scripting
* Cron Jobs
* Discord Webhooks
* Linux/macOS System Commands

---

# 📁 Project Structure

```text
server-monitoring-alert-system/
├── health_check.sh
├── send_report.sh
├── README.md
├── .gitignore
├── logs/
│   └── .gitkeep
└── screenshots/
```

---

# ⚙️ Setup Instructions

## 1️⃣ Clone Repository

```bash
git clone https://github.com/PranavCodes1/server-monitoring-alert-system.git

cd server-monitoring-alert-system
```

---

## 2️⃣ Make Scripts Executable

```bash
chmod +x health_check.sh
chmod +x send_report.sh
```

---

## 3️⃣ Configure Discord Webhook

Create a Discord webhook and export it as an environment variable:

```bash
export DISCORD_WEBHOOK_URL="YOUR_WEBHOOK_URL"
```

---

# ⏱️ Cron Job Setup

Open crontab editor:

```bash
crontab -e
```

Add:

```bash
*/5 * * * * /bin/bash /Users/YOUR_USERNAME/server-monitoring-alert-system/health_check.sh >> /Users/YOUR_USERNAME/server-monitoring-alert-system/cron.log 2>&1

0 9 * * * /bin/bash /Users/YOUR_USERNAME/server-monitoring-alert-system/send_report.sh >> /Users/YOUR_USERNAME/server-monitoring-alert-system/cron.log 2>&1

30 16 * * * /bin/bash /Users/YOUR_USERNAME/server-monitoring-alert-system/send_report.sh >> /Users/YOUR_USERNAME/server-monitoring-alert-system/cron.log 2>&1
```

---

# 🧠 Cron Syntax Explanation

```text
* * * * *
| | | | |
| | | | └── Day of week
| | | └──── Month
| | └────── Day of month
| └──────── Hour
└────────── Minute
```

### Examples

| Cron Expression | Meaning              |
| --------------- | -------------------- |
| `*/5 * * * *`   | Every 5 minutes      |
| `0 9 * * *`     | Every day at 9:00 AM |
| `30 16 * * *`   | Every day at 4:30 PM |

---

# 📜 Command Explanations

## File & Directory Commands

### `mkdir -p logs`

Creates the logs directory if it does not already exist.

### `echo`

Prints text or output to terminal/file.

### `>>`

Appends output to a file without overwriting existing content.

---

## System Monitoring Commands

### `top -l 1`

Displays CPU/system usage information once.

### `grep "CPU usage"`

Filters only the CPU usage line from command output.

### `vm_stat`

Displays memory statistics on macOS.

### `df -h`

Shows disk usage in human-readable format.

### `df -i`

Shows inode usage information.

### `uptime`

Displays system uptime and load average.

### `ps aux`

Lists all running processes.

### `head -n 10`

Displays first 10 lines of output.

### `sort -nrk 3`

Sorts output numerically in reverse order using column 3 (CPU usage).

### `sort -nrk 4`

Sorts output numerically in reverse order using column 4 (memory usage).

### `lsof -i -P -n`

Displays active network connections.

### `who -b`

Shows last system reboot time.

### `sysctl kern.boottime`

Alternative command for checking boot time on macOS.

---

## Networking & Alerting Commands

### `curl`

Used to:

* check internet connectivity
* send Discord webhook alerts
* upload log files

### `curl -H`

Adds HTTP headers.

### `curl -d`

Sends JSON data in HTTP request.

### `curl -F`

Uploads files using multipart form data.

---

## Text Processing Commands

### `awk`

Processes and extracts specific columns/text from output.

Example:

```bash
awk 'NR==2 {print $5}'
```

Gets disk usage percentage from `df`.

### `sed`

Edits/replaces text.

Example:

```bash
sed 's/%//'
```

Removes `%` symbol.

---

## Docker Command

### `docker ps`

Displays running Docker containers.

---

## Log Monitoring

### `log show`

Displays macOS system logs.

Example:

```bash
log show --predicate 'eventMessage contains "error"' --last 1h
```

Shows logs containing "error" from last 1 hour.

---

# ▶️ Run Manually

```bash
./health_check.sh
```

---

# 📊 Example Monitoring Data

The script collects:

* CPU usage
* Memory usage
* Disk usage
* Uptime
* Load average
* Internet connectivity
* Active processes
* Docker container status
* Network connections
* System logs/errors

---

# 🖥️ Dashboard UI

The `ui/` folder contains a lightweight browser dashboard for reviewing a health report. It runs without a framework or build step.

Start a local web server from the project folder:

```bash
cd ui
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). Choose **Import log** and select a `system_health-*.log` file from the `logs/` folder. The dashboard reads the report in your browser and updates the CPU, disk, connectivity, activity, and alert sections it can identify.

The overview chart and memory card are preview data. The current Bash script does not expose a live API, and its `vm_stat` output is not converted into a memory percentage. The dashboard does not read the Discord webhook or send alerts; the existing scripts and cron jobs continue to handle monitoring and Discord delivery.

Dashboard controls include activity filters, a selectable display period, alert and help panels, Discord integration details, and a browser-local disk alert threshold preference. The threshold preference affects dashboard interpretation only; the script's server-side alert threshold remains configured in `health_check.sh`.

---

# 📁 Logs

Logs are stored locally inside:

```text
logs/
```

Example filename:

```text
system_health-2026-05-19_16-30-00.log
```

---

# 🧠 What I Learned

* Bash scripting fundamentals
* Cron job scheduling
* Linux/macOS monitoring commands
* Webhook-based alerting
* Automation concepts
* Log management
* Basic DevOps monitoring workflow

---

# ⚠️ Notes

* Designed and tested on macOS
* Some service monitoring commands differ from Linux
* Docker monitoring works only if Docker is installed

---
