const fileInput = document.querySelector('#file-input');
const dialog = document.querySelector('#log-dialog');
let activeLog = '';
let importedEntries = null;
let eventFilter = 'All events';
let periodIndex = 0;
const periods = ['Last 24 hours', 'Last 7 days', 'Last 30 days'];
const previewEntries = [
  { label: 'Health check completed', source: 'system', status: 'Healthy', kind: 'success', time: 'Just now' },
  { label: 'Disk usage above 75%', source: 'disk', status: 'Warning', kind: 'warning', time: '12 min ago' },
  { label: 'Internet connectivity verified', source: 'network', status: 'Healthy', kind: 'success', time: '38 min ago' },
  { label: 'Report delivered to Discord', source: 'discord', status: 'Delivered', kind: 'neutral', time: '1 hr ago' },
];

function openDialog(title, eyebrow, content, html = false) {
  document.querySelector('#dialog-title').textContent = title;
  document.querySelector('#dialog-eyebrow').textContent = eyebrow;
  const body = document.querySelector('#dialog-body');
  body.innerHTML = html ? content : '';
  if (!html) {
    const pre = document.createElement('pre');
    pre.textContent = content;
    body.append(pre);
  }
  dialog.showModal();
}

function activeEntries() {
  return importedEntries || previewEntries;
}

function openAlerts() {
  document.querySelector('#alerts').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

document.querySelector('#import-btn').addEventListener('click', () => fileInput.click());
document.querySelector('#dismiss-banner').addEventListener('click', () => document.querySelector('#demo-banner').remove());
document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
document.querySelector('#view-log').addEventListener('click', () => {
  openDialog('Imported log', 'SYSTEM REPORT', activeLog || 'No log imported yet. Choose “Import log” and select a system_health-*.log file.');
});
fileInput.addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  activeLog = await file.text();
  applyLog(file.name, activeLog);
  fileInput.value = '';
});

function applyLog(name, raw) {
  const disk = raw.match(/Disk usage is normal \((\d+(?:\.\d+)?)%\)/i) || raw.match(/Disk usage is above 80% \((\d+(?:\.\d+)?)%\)/i) || raw.match(/Disk Usage:\s*(\d+(?:\.\d+)?)%/i);
  const cpu = raw.match(/CPU usage:\s*([\d.]+)%/i);
  const online = /Internet:\s*OK/i.test(raw);
  const offline = /Internet:\s*DOWN/i.test(raw);
  const diskThreshold = Number(localStorage.getItem('diskAlertThreshold') || 80);
  if (disk) document.querySelector('#disk-value').innerHTML = `${disk[1]}<span>%</span>`;
  if (cpu) document.querySelector('#cpu-value').innerHTML = `${cpu[1]}<span>%</span>`;
  if (/^\s*Internet:/im.test(raw)) document.querySelector('#internet-value').textContent = online ? 'Online' : offline ? 'Offline' : 'Unknown';
  if (offline) document.querySelector('.status-dot').style.background = 'var(--red)';
  else if (online) document.querySelector('.status-dot').style.background = 'var(--green)';
  document.querySelector('#sync-text').textContent = 'Imported log';
  document.querySelector('.sync-label i').style.background = 'var(--green)';
  document.querySelector('#last-check').textContent = extractTimestamp(name, raw);
  document.querySelector('#log-subtitle').textContent = name;
  document.querySelector('#demo-banner').innerHTML = '<span class="banner-icon">✓</span><span><b style="color:#68d69e">Log imported</b> · CPU, disk, and connectivity reflect this report. Other panels remain illustrative.</span><button id="dismiss-banner" aria-label="Dismiss">×</button>';
  document.querySelector('#dismiss-banner').addEventListener('click', () => document.querySelector('#demo-banner').remove());
  const entries = [];
  if (cpu) entries.push({ label: `CPU usage recorded at ${cpu[1]}%`, source: 'cpu', status: 'Recorded', kind: 'neutral' });
  if (disk) entries.push({ label: `Disk usage measured at ${disk[1]}%`, source: 'disk', status: Number(disk[1]) >= diskThreshold ? 'Warning' : 'Healthy', kind: Number(disk[1]) >= diskThreshold ? 'warning' : 'success' });
  if (online || offline) entries.push({ label: `Internet connectivity ${online ? 'verified' : 'is down'}`, source: 'network', status: online ? 'Healthy' : 'Alert', kind: online ? 'success' : 'warning' });
  const errors = raw.split('\n').filter(line => /error|warning|down/i.test(line) && !/^=/.test(line)).slice(0, 3);
  errors.forEach(line => entries.push({ label: line.trim().slice(0, 100), source: 'system', status: /down|warning/i.test(line) ? 'Warning' : 'Event', kind: /down|warning/i.test(line) ? 'warning' : 'neutral' }));
  importedEntries = entries.map(entry => ({ ...entry, time: 'Imported' }));
  renderEntries();
}

function extractTimestamp(name, raw) {
  const fileStamp = name.match(/system_health-(\d{4})-(\d\d)-(\d\d)_(\d\d)-(\d\d)-(\d\d)/);
  if (fileStamp) return `${fileStamp[1]}-${fileStamp[2]}-${fileStamp[3]} ${fileStamp[4]}:${fileStamp[5]}:${fileStamp[6]}`;
  return raw.match(/^Time:\s*(.+)$/m)?.[1] || 'from imported report';
}

function renderEntries() {
  const body = document.querySelector('#activity-body');
  body.innerHTML = '';
  const entries = activeEntries();
  const rows = entries.length ? entries : [{ label: 'Log imported · no summary metrics recognized', source: 'system', status: 'Imported', kind: 'neutral', time: 'Imported' }];
  const visibleRows = rows.filter(entry => eventFilter === 'All events' || (eventFilter === 'Warnings' ? entry.kind === 'warning' : entry.kind === 'success'));
  if (!visibleRows.length) body.innerHTML = '<tr><td class="empty-row" colspan="4">No events match this filter.</td></tr>';
  for (const entry of visibleRows) {
    const tr = document.createElement('tr');
    const marker = entry.kind === 'success' ? 'success' : entry.kind === 'warning' ? 'warning-marker' : 'neutral-marker';
    const pill = entry.kind === 'success' ? 'success-pill' : entry.kind === 'warning' ? 'warning-pill' : 'delivered-pill';
    tr.innerHTML = `<td><span class="event-marker ${marker}">${entry.kind === 'success' ? '✓' : entry.kind === 'warning' ? '!' : '·'}</span>${escapeHtml(entry.label)}</td><td><span class="source-chip">${escapeHtml(entry.source)}</span></td><td><span class="pill ${pill}">${escapeHtml(entry.status)}</span></td><td>${escapeHtml(entry.time || 'Imported')}</td>`;
    body.append(tr);
  }
  document.querySelector('#event-count').textContent = String(visibleRows.length);
  if (importedEntries) document.querySelector('#alert-list').innerHTML = rows.filter(item => item.kind === 'warning').map(item => `<div class="alert-row"><span class="alert-symbol warning">!</span><div class="alert-copy"><b>${escapeHtml(item.label)}</b><span>Reported in ${escapeHtml(item.source)} section</span><small>${escapeHtml(document.querySelector('#last-check').textContent)} · <i>Needs attention</i></small></div><span class="row-arrow">›</span></div>`).join('') || '<div class="empty-row">No alerts found in this report.</div>';
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

document.querySelector('#refresh-btn').addEventListener('click', () => {
  if (activeLog) applyLog(document.querySelector('#log-subtitle').textContent, activeLog);
  else {
    document.querySelector('#last-check').textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    document.querySelector('#sync-text').textContent = 'Demo data';
  }
});
document.querySelector('#download-log').addEventListener('click', () => {
  const text = activeLog || 'Preview dashboard — these are illustrative events, not live server telemetry.\nImport a system_health-*.log file to export your report.';
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  link.download = activeLog ? 'server-health-report.log' : 'monitoring-preview.txt';
  link.click();
  URL.revokeObjectURL(link.href);
});

document.querySelector('#period-select').addEventListener('click', (event) => {
  periodIndex = (periodIndex + 1) % periods.length;
  event.currentTarget.innerHTML = `${periods[periodIndex]} <span>⌄</span>`;
  document.querySelector('.chart-panel .panel-heading p').textContent = `Average utilization over ${periods[periodIndex].replace('Last ', '')}`;
});

document.querySelector('#event-filter').addEventListener('click', (event) => {
  const filters = ['All events', 'Warnings', 'Healthy'];
  eventFilter = filters[(filters.indexOf(eventFilter) + 1) % filters.length];
  event.currentTarget.innerHTML = `${eventFilter} <span>⌄</span>`;
  renderEntries();
});

document.querySelector('#all-alerts').addEventListener('click', () => {
  const alerts = document.querySelector('#alert-list').innerText.trim() || 'No alerts found.';
  openDialog('All alerts', 'ALERT CENTER', alerts);
});
document.querySelector('#notifications-btn').addEventListener('click', openAlerts);
document.querySelector('#help-button').addEventListener('click', () => openDialog('Dashboard help', 'QUICK GUIDE', 'Import log: select a system_health-*.log file created by health_check.sh.\n\nRefresh: re-read the imported report, or update the preview timestamp.\n\nActivity filters: cycle between all events, warnings, and healthy events.\n\nExport report: download the imported log, or a sample preview when no log is loaded.\n\nLive metrics and Discord delivery continue to be handled by the project’s Bash scripts and cron jobs.'));
document.querySelector('#discord-card').addEventListener('click', () => openDialog('Discord integration', 'WEBHOOK DELIVERY', 'Discord delivery is handled by send_report.sh and health_check.sh using the DISCORD_WEBHOOK_URL environment variable. This browser dashboard does not read or expose that secret.'));

document.querySelectorAll('.nav-item').forEach((item) => item.addEventListener('click', (event) => {
  const panel = item.dataset.panel;
  if (!panel) {
    document.querySelectorAll('.nav-item').forEach(link => link.classList.remove('active'));
    item.classList.add('active');
    return;
  }
  event.preventDefault();
  document.querySelectorAll('.nav-item').forEach(link => link.classList.remove('active'));
  item.classList.add('active');
  if (panel === 'integrations') {
    openDialog('Integrations', 'CONNECTED SERVICES', 'Discord webhook delivery is configured in the shell environment and used by the monitoring scripts. Add DISCORD_WEBHOOK_URL to the environment that runs the scripts. The dashboard never requests or stores the webhook secret.');
  } else {
    const threshold = Number(localStorage.getItem('diskAlertThreshold') || 80);
    openDialog('Monitoring settings', 'ALERT THRESHOLDS', `<form id="settings-form" class="settings-form"><label for="disk-threshold">Disk usage alert threshold</label><div><input id="disk-threshold" type="number" min="1" max="100" value="${threshold}"><span>%</span></div><p>Saved in this browser. The current shell script uses a fixed 80% threshold; update health_check.sh separately to change server-side alerts.</p><button class="button primary" type="submit">Save setting</button></form>`, true);
    document.querySelector('#settings-form').addEventListener('submit', (saveEvent) => {
      saveEvent.preventDefault();
      const value = Math.min(100, Math.max(1, Number(document.querySelector('#disk-threshold').value || 80)));
      localStorage.setItem('diskAlertThreshold', String(value));
      dialog.close();
    });
  }
}));

