/**
 * SEO Dominator Pro - Side Panel Controller
 */
'use strict';

document.addEventListener('DOMContentLoaded', init);

async function init() {
  setupButtons();
  await analyzeCurrentTab();

  // Re-analyze when tab changes
  chrome.tabs.onActivated.addListener(analyzeCurrentTab);
  chrome.tabs.onUpdated.addListener((tabId, info) => {
    if (info.status === 'complete') analyzeCurrentTab();
  });
}

function setupButtons() {
  document.getElementById('btn-panel-audit').addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('pages/audit.html') });
  });
  document.getElementById('btn-panel-overlay').addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab) chrome.tabs.sendMessage(tab.id, { action: 'toggleOverlay' });
  });
  document.getElementById('btn-panel-headings').addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab) {
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => window.postMessage({ type: 'SEO_DOMINATOR_OVERLAY', action: 'showHeadings' }, '*')
      });
    }
  });
}

async function analyzeCurrentTab() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.url || tab.url.startsWith('chrome://')) {
      document.getElementById('panel-url').textContent = 'Navigate to a page to analyze';
      return;
    }

    document.getElementById('panel-url').textContent = tab.url.substring(0, 80);

    const data = await chrome.tabs.sendMessage(tab.id, { action: 'extractPageData' });
    if (data) renderPanelData(data);
  } catch (e) {
    document.getElementById('panel-url').textContent = 'Unable to analyze this page';
  }
}

function renderPanelData(data) {
  const score = calculateScore(data);
  const gauge = document.querySelector('.score-gauge');
  document.getElementById('panel-score').textContent = score;
  gauge.className = 'score-gauge ' + (score >= 80 ? 'score-good' : score >= 50 ? 'score-ok' : 'score-bad');

  document.getElementById('p-title-len').textContent = data.meta?.titleLength ? `${data.meta.titleLength} chars` : 'Missing';
  document.getElementById('p-desc-len').textContent = data.meta?.descriptionLength ? `${data.meta.descriptionLength} chars` : 'Missing';
  document.getElementById('p-canonical').textContent = data.meta?.canonical ? 'Set' : 'Missing';

  document.getElementById('p-words').textContent = data.content?.wordCount || '0';
  const totalH = Object.values(data.headings || {}).reduce((s, h) => s + (h.count || 0), 0);
  document.getElementById('p-headings').textContent = totalH;
  document.getElementById('p-images').textContent = `${data.images?.total || 0} (${data.images?.missingAlt || 0} no alt)`;
  document.getElementById('p-links').textContent = `${data.links?.internal || 0} int / ${data.links?.external || 0} ext`;

  document.getElementById('p-ssl').textContent = data.technical?.isSSL ? '✓ Secure' : '✕ Not Secure';
  document.getElementById('p-mobile').textContent = data.technical?.hasViewport ? '✓ Ready' : '✕ No viewport';
  document.getElementById('p-schema').textContent = (data.schema?.length || 0) + ' found';
}

function calculateScore(data) {
  let score = 100;
  if (!data.meta?.title) score -= 15;
  else if (data.meta.titleLength < 30 || data.meta.titleLength > 60) score -= 5;
  if (!data.meta?.description) score -= 10;
  else if (data.meta.descriptionLength < 120 || data.meta.descriptionLength > 160) score -= 3;
  if (!data.headings?.h1 || data.headings.h1.count === 0) score -= 10;
  if (data.headings?.h1?.count > 1) score -= 5;
  if ((data.images?.missingAlt || 0) > 0) score -= Math.min(10, data.images.missingAlt * 2);
  if (!data.technical?.isSSL) score -= 10;
  if (!data.meta?.canonical) score -= 5;
  if (!data.schema || data.schema.length === 0) score -= 5;
  if ((data.content?.wordCount || 0) < 300) score -= 10;
  if (!data.technical?.hasViewport) score -= 10;
  return Math.max(0, Math.min(100, score));
}
