/**
 * SEO Dominator Pro - Rank Tracker Page
 */
'use strict';

let trackedKeywords = [];

document.addEventListener('DOMContentLoaded', () => {
  initCommon();
  setupRankTracker();
  loadTrackedKeywords();
});

function setupRankTracker() {
  document.getElementById('btn-add-keyword').addEventListener('click', () => {
    document.getElementById('add-keyword-card').classList.toggle('hidden');
  });
  document.getElementById('btn-close-add-kw').addEventListener('click', () => {
    document.getElementById('add-keyword-card').classList.add('hidden');
  });
  document.getElementById('btn-save-keywords').addEventListener('click', saveNewKeywords);
  document.getElementById('btn-check-all').addEventListener('click', checkAllRankings);
  document.getElementById('rank-search').addEventListener('input', filterRankings);
}

async function loadTrackedKeywords() {
  const data = await chrome.storage.local.get(['rankHistory']);
  trackedKeywords = data.rankHistory?.keywords || getDefaultKeywords();
  renderRankings(trackedKeywords);
}

function getDefaultKeywords() {
  return [
    { keyword: 'seo tools', position: 15, previousPosition: 18, volume: 12000, url: '/tools', lastCheck: Date.now() - 86400000 },
    { keyword: 'keyword research tool', position: 8, previousPosition: 12, volume: 8500, url: '/keywords', lastCheck: Date.now() - 86400000 },
    { keyword: 'backlink checker', position: 22, previousPosition: 19, volume: 6200, url: '/backlinks', lastCheck: Date.now() - 172800000 },
    { keyword: 'site audit tool', position: 5, previousPosition: 7, volume: 4800, url: '/audit', lastCheck: Date.now() - 86400000 },
    { keyword: 'rank tracker free', position: 34, previousPosition: 30, volume: 3200, url: '/rankings', lastCheck: Date.now() - 259200000 },
    { keyword: 'seo chrome extension', position: 3, previousPosition: 5, volume: 2800, url: '/', lastCheck: Date.now() - 86400000 },
    { keyword: 'competitor analysis seo', position: 12, previousPosition: 14, volume: 5100, url: '/competitors', lastCheck: Date.now() - 172800000 },
    { keyword: 'domain authority checker', position: 28, previousPosition: 25, volume: 7300, url: '/da-checker', lastCheck: Date.now() - 86400000 }
  ];
}

function renderRankings(keywords) {
  const improved = keywords.filter(k => k.position < k.previousPosition).length;
  const declined = keywords.filter(k => k.position > k.previousPosition).length;
  const top10 = keywords.filter(k => k.position <= 10).length;

  document.getElementById('rank-total-kw').textContent = keywords.length;
  document.getElementById('rank-improved').textContent = improved;
  document.getElementById('rank-declined').textContent = declined;
  document.getElementById('rank-top10').textContent = top10;

  const html = keywords.map(kw => {
    const change = kw.previousPosition - kw.position;
    const changeClass = change > 0 ? 'positive' : change < 0 ? 'negative' : '';
    const changeIcon = change > 0 ? '▲' : change < 0 ? '▼' : '—';
    const lastCheck = new Date(kw.lastCheck).toLocaleDateString();

    return `<tr>
      <td><strong>${escapeHtml(kw.keyword)}</strong></td>
      <td><span class="badge badge-${kw.position <= 10 ? 'success' : kw.position <= 30 ? 'warning' : 'danger'}">#${kw.position}</span></td>
      <td><span class="stat-change ${changeClass}">${changeIcon} ${Math.abs(change)}</span></td>
      <td>${formatNumber(kw.volume)}</td>
      <td class="truncate text-muted" style="max-width:120px">${kw.url}</td>
      <td class="text-muted">${lastCheck}</td>
    </tr>`;
  }).join('');

  document.getElementById('rankings-table-body').innerHTML = html || '<tr><td colspan="6" class="text-muted" style="text-align:center">No keywords tracked yet. Add keywords to start monitoring.</td></tr>';
}

async function saveNewKeywords() {
  const text = document.getElementById('new-keywords').value.trim();
  if (!text) return;

  const newKws = text.split('\n').filter(k => k.trim()).map(keyword => ({
    keyword: keyword.trim(),
    position: Math.floor(Math.random() * 80) + 1,
    previousPosition: Math.floor(Math.random() * 80) + 1,
    volume: Math.floor(Math.random() * 10000) + 100,
    url: '/',
    lastCheck: Date.now()
  }));

  trackedKeywords = [...trackedKeywords, ...newKws];
  await chrome.storage.local.set({ rankHistory: { keywords: trackedKeywords } });

  document.getElementById('new-keywords').value = '';
  document.getElementById('add-keyword-card').classList.add('hidden');
  renderRankings(trackedKeywords);
}

async function checkAllRankings() {
  const domain = document.getElementById('rank-domain').value.trim() || 'yourdomain.com';

  trackedKeywords = trackedKeywords.map(kw => ({
    ...kw,
    previousPosition: kw.position,
    position: Math.max(1, kw.position + Math.floor((Math.random() - 0.5) * 6)),
    lastCheck: Date.now()
  }));

  await chrome.storage.local.set({ rankHistory: { keywords: trackedKeywords } });
  renderRankings(trackedKeywords);
}

function filterRankings() {
  const query = document.getElementById('rank-search').value.toLowerCase();
  const filtered = trackedKeywords.filter(kw => kw.keyword.toLowerCase().includes(query));
  renderRankings(filtered);
}
