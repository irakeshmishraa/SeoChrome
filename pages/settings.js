/**
 * SEO Dominator Pro - Settings Page
 */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initCommon();
  loadSettings();
  setupSettingsEvents();
});

async function loadSettings() {
  const data = await chrome.storage.local.get(['settings']);
  const settings = data.settings || {};

  if (settings.theme) document.getElementById('setting-theme').value = settings.theme;
  if (settings.language) document.getElementById('setting-language').value = settings.language;
  if (settings.country) document.getElementById('setting-country').value = settings.country;
  if (settings.exportFormat) document.getElementById('setting-export').value = settings.exportFormat;
  if (settings.autoAudit !== undefined) document.getElementById('setting-auto-audit').value = String(settings.autoAudit);
  if (settings.auditFrequency) document.getElementById('setting-audit-freq').value = settings.auditFrequency;
  if (settings.notifications !== undefined) document.getElementById('setting-notifications').value = String(settings.notifications);
  if (settings.apiKey) document.getElementById('setting-api-key').value = settings.apiKey;
  if (settings.backendUrl) document.getElementById('setting-backend-url').value = settings.backendUrl;
}

function setupSettingsEvents() {
  document.getElementById('btn-save-settings').addEventListener('click', saveSettings);
  document.getElementById('btn-upgrade').addEventListener('click', () => {
    alert('Premium upgrade: This would redirect to the payment page in production.');
  });
  document.getElementById('btn-connect-gsc').addEventListener('click', () => connectIntegration('Google Search Console'));
  document.getElementById('btn-connect-ga').addEventListener('click', () => connectIntegration('Google Analytics'));
  document.getElementById('btn-connect-gmail').addEventListener('click', () => connectIntegration('Gmail'));
  document.getElementById('btn-connect-firebase').addEventListener('click', () => connectIntegration('Firebase'));
  document.getElementById('btn-export-data').addEventListener('click', exportAllData);
  document.getElementById('btn-import-data').addEventListener('click', importData);
  document.getElementById('btn-clear-data').addEventListener('click', clearAllData);

  // Theme live preview
  document.getElementById('setting-theme').addEventListener('change', (e) => {
    document.documentElement.setAttribute('data-theme', e.target.value === 'auto' ? 'dark' : e.target.value);
  });
}

async function saveSettings() {
  const settings = {
    theme: document.getElementById('setting-theme').value,
    language: document.getElementById('setting-language').value,
    country: document.getElementById('setting-country').value,
    exportFormat: document.getElementById('setting-export').value,
    autoAudit: document.getElementById('setting-auto-audit').value === 'true',
    auditFrequency: document.getElementById('setting-audit-freq').value,
    notifications: document.getElementById('setting-notifications').value === 'true',
    rankFrequency: document.getElementById('setting-rank-freq').value,
    apiKey: document.getElementById('setting-api-key').value,
    backendUrl: document.getElementById('setting-backend-url').value
  };

  await chrome.storage.local.set({ settings });
  alert('Settings saved successfully!');
}

function connectIntegration(name) {
  alert(`${name}: OAuth connection would be initiated here. This requires setting up OAuth credentials in the Chrome Developer Console.`);
}

async function exportAllData() {
  const data = await chrome.storage.local.get(null);
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  chrome.downloads.download({ url, filename: `seo-dominator-backup-${Date.now()}.json`, saveAs: true });
}

function importData() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const text = await file.text();
    try {
      const data = JSON.parse(text);
      await chrome.storage.local.set(data);
      alert('Data imported successfully! Reload the extension to see changes.');
    } catch (err) {
      alert('Invalid JSON file.');
    }
  };
  input.click();
}

async function clearAllData() {
  if (!confirm('Are you sure? This will delete ALL stored data including rankings, keywords, and reports.')) return;
  await chrome.storage.local.clear();
  alert('All data cleared. Extension will reinitialize on next use.');
}
