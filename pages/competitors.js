/**
 * SEO Dominator Pro - Competitor Analysis Page
 */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initCommon();
  setupCompetitorAnalysis();
});

function setupCompetitorAnalysis() {
  document.getElementById('btn-analyze-comp').addEventListener('click', analyzeCompetitor);
  document.getElementById('comp-domain').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') analyzeCompetitor();
  });
}

async function analyzeCompetitor() {
  const domain = document.getElementById('comp-domain').value.trim();
  if (!domain) return;

  const data = await chrome.runtime.sendMessage({ action: 'analyzeCompetitor', domain });
  if (data) renderCompetitorResults(data);
}

function renderCompetitorResults(data) {
  document.getElementById('comp-results').classList.remove('hidden');
  document.getElementById('comp-traffic').textContent = formatNumber(data.estimatedTraffic);
  document.getElementById('comp-keywords').textContent = formatNumber(data.organicKeywords);
  document.getElementById('comp-domains').textContent = formatNumber(data.referringDomains);

  // Top Keywords
  const kwHtml = data.topKeywords.map(kw => `<tr>
    <td>${escapeHtml(kw.keyword)}</td>
    <td><span class="badge badge-${kw.position <= 5 ? 'success' : 'warning'}">#${kw.position}</span></td>
    <td>${formatNumber(kw.volume)}</td>
    <td>${formatNumber(Math.floor(kw.volume * 0.3 / kw.position))}</td>
  </tr>`).join('');
  document.getElementById('comp-keywords-table').innerHTML = kwHtml;

  // Top Pages
  const pagesHtml = data.topPages.map(p => `<tr>
    <td class="truncate" style="max-width:250px">${escapeHtml(p.url)}</td>
    <td>${formatNumber(p.traffic)}</td>
    <td>${Math.floor(Math.random() * 50) + 5}</td>
  </tr>`).join('');
  document.getElementById('comp-pages-table').innerHTML = pagesHtml;

  // Keyword Gaps
  const gapKeywords = [
    { keyword: `${data.domain} alternative`, position: 5, volume: 2400, difficulty: 35 },
    { keyword: `best ${data.domain.split('.')[0]} tools`, position: 3, volume: 1800, difficulty: 45 },
    { keyword: `${data.domain.split('.')[0]} tutorial`, position: 8, volume: 3200, difficulty: 28 },
    { keyword: `${data.domain.split('.')[0]} vs competitors`, position: 2, volume: 900, difficulty: 22 },
    { keyword: `${data.domain.split('.')[0]} pricing`, position: 1, volume: 4500, difficulty: 15 },
  ];
  const gapsHtml = gapKeywords.map(kw => `<tr>
    <td>${escapeHtml(kw.keyword)}</td>
    <td><span class="badge badge-success">#${kw.position}</span></td>
    <td>${formatNumber(kw.volume)}</td>
    <td><span class="badge badge-${kw.difficulty > 40 ? 'warning' : 'success'}">${kw.difficulty}</span></td>
  </tr>`).join('');
  document.getElementById('comp-gaps-table').innerHTML = gapsHtml;
}
