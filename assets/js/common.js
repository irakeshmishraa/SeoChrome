/**
 * SEO Dominator Pro - Common Utilities
 * Shared functions across all pages
 */
'use strict';

// ============================================================
// INITIALIZATION
// ============================================================

function initCommon() {
  loadTheme();
  setupTabs();
}

// ============================================================
// THEME
// ============================================================

async function loadTheme() {
  try {
    const data = await chrome.storage.local.get(['settings']);
    const theme = data.settings?.theme || 'dark';
    applyTheme(theme);
  } catch (e) {
    applyTheme('dark');
  }
}

function applyTheme(theme) {
  if (theme === 'auto') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
  } else {
    document.documentElement.setAttribute('data-theme', theme);
  }
}

// ============================================================
// TABS
// ============================================================

function setupTabs() {
  document.querySelectorAll('.tabs').forEach(tabContainer => {
    tabContainer.querySelectorAll('.tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const tabId = tab.dataset.tab;
        tabContainer.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        // Find sibling tab-content elements
        const parent = tabContainer.parentElement;
        parent.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
        const content = parent.querySelector(`#tab-${tabId}`);
        if (content) content.classList.add('active');
      });
    });
  });
}

// ============================================================
// FORMATTING UTILITIES
// ============================================================

function formatNumber(num) {
  if (num === null || num === undefined) return '--';
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

function formatBytes(bytes) {
  if (!bytes) return 'N/A';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  });
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function truncateText(str, maxLen) {
  if (!str) return '';
  return str.length > maxLen ? str.substring(0, maxLen) + '...' : str;
}

// ============================================================
// STORAGE HELPERS
// ============================================================

async function getStorage(keys) {
  return await chrome.storage.local.get(keys);
}

async function setStorage(data) {
  return await chrome.storage.local.set(data);
}

// ============================================================
// NOTIFICATION HELPERS
// ============================================================

function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed; bottom: 20px; right: 20px; z-index: 10000;
    padding: 12px 20px; border-radius: 8px; font-size: 13px; font-weight: 500;
    box-shadow: 0 10px 30px rgba(0,0,0,0.3); animation: fadeIn 0.3s ease;
    background: ${type === 'success' ? 'var(--success)' : type === 'error' ? 'var(--danger)' : 'var(--accent-primary)'};
    color: #fff;
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ============================================================
// EXPORT HELPERS
// ============================================================

function downloadJSON(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadCSV(rows, filename) {
  const csv = rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ============================================================
// CHART HELPERS (Simple SVG/CSS charts)
// ============================================================

function createBarChart(container, data, options = {}) {
  const maxVal = Math.max(...data.map(d => d.value));
  const height = options.height || 120;

  let html = `<div style="display:flex;align-items:flex-end;gap:${options.gap || 4}px;height:${height}px;padding:10px">`;
  data.forEach(item => {
    const barHeight = (item.value / maxVal) * (height - 20);
    html += `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px">
      <div style="width:100%;height:${barHeight}px;background:${options.color || 'var(--accent-primary)'};border-radius:3px 3px 0 0;opacity:0.8" data-tooltip="${item.label}: ${item.value}"></div>
      ${options.showLabels ? `<span style="font-size:9px;color:var(--text-muted)">${item.label}</span>` : ''}
    </div>`;
  });
  html += '</div>';

  if (typeof container === 'string') {
    document.getElementById(container).innerHTML = html;
  } else {
    container.innerHTML = html;
  }
}

// ============================================================
// DELAY UTILITY
// ============================================================

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
