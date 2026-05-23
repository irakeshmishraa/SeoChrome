/**
 * SEO Dominator Pro - Keyword Research Page
 */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initCommon();
  setupKeywordResearch();
});

function setupKeywordResearch() {
  document.getElementById('btn-search-kw').addEventListener('click', performSearch);
  document.getElementById('kw-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') performSearch();
  });
  document.getElementById('btn-export-kw').addEventListener('click', exportKeywords);
}

async function performSearch() {
  const keyword = document.getElementById('kw-input').value.trim();
  if (!keyword) return;

  // Get data from background
  const data = await chrome.runtime.sendMessage({
    action: 'getKeywordData',
    keyword,
    options: { country: document.getElementById('kw-country').value }
  });

  if (data) renderKeywordResults(data);
}

function renderKeywordResults(data) {
  document.getElementById('kw-results').classList.remove('hidden');

  document.getElementById('kw-volume').textContent = formatNumber(data.searchVolume);
  document.getElementById('kw-cpc').textContent = '$' + data.cpc;
  document.getElementById('kw-difficulty').textContent = data.difficulty + '/100';
  document.getElementById('kw-competition').textContent = data.competition;

  renderTrendChart(data.trend);
  renderRelatedKeywords(data.relatedKeywords);
  renderLongTailKeywords(data.longTailKeywords);
  renderQuestionKeywords(data.questionKeywords);
}

function renderTrendChart(trend) {
  const container = document.getElementById('kw-trend-chart');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const maxVal = Math.max(...trend);

  let html = '<div class="mini-chart" style="height:160px;padding:20px;width:100%;justify-content:space-around;align-items:flex-end">';
  trend.forEach((val, i) => {
    const height = (val / maxVal) * 120;
    html += `<div style="display:flex;flex-direction:column;align-items:center;gap:4px">
      <div class="mini-chart-bar" style="height:${height}px;width:24px" data-tooltip="${months[i]}: ${val}"></div>
      <span style="font-size:9px;color:var(--text-muted)">${months[i]}</span>
    </div>`;
  });
  html += '</div>';
  container.innerHTML = html;
}

function renderRelatedKeywords(keywords) {
  const html = keywords.map(kw => {
    const vol = Math.floor(Math.random() * 5000) + 100;
    const cpc = (Math.random() * 3 + 0.5).toFixed(2);
    const diff = Math.floor(Math.random() * 80) + 10;
    return `<tr>
      <td>${escapeHtml(kw)}</td>
      <td>${formatNumber(vol)}</td>
      <td>$${cpc}</td>
      <td><span class="badge badge-${diff > 60 ? 'danger' : diff > 30 ? 'warning' : 'success'}">${diff}</span></td>
      <td><button class="btn btn-sm btn-secondary" onclick="trackKeyword('${escapeHtml(kw)}')">+ Track</button></td>
    </tr>`;
  }).join('');
  document.getElementById('related-kw-table').innerHTML = html;
}

function renderLongTailKeywords(keywords) {
  const html = keywords.map(kw => {
    const vol = Math.floor(Math.random() * 1000) + 50;
    const cpc = (Math.random() * 2 + 0.3).toFixed(2);
    const diff = Math.floor(Math.random() * 50) + 5;
    return `<tr>
      <td>${escapeHtml(kw)}</td>
      <td>${formatNumber(vol)}</td>
      <td>$${cpc}</td>
      <td><span class="badge badge-${diff > 40 ? 'warning' : 'success'}">${diff}</span></td>
      <td><button class="btn btn-sm btn-secondary" onclick="trackKeyword('${escapeHtml(kw)}')">+ Track</button></td>
    </tr>`;
  }).join('');
  document.getElementById('longtail-kw-table').innerHTML = html;
}

function renderQuestionKeywords(keywords) {
  const html = keywords.map(kw => {
    const vol = Math.floor(Math.random() * 2000) + 100;
    const diff = Math.floor(Math.random() * 60) + 10;
    return `<tr>
      <td>${escapeHtml(kw)}</td>
      <td>${formatNumber(vol)}</td>
      <td><span class="badge badge-${diff > 40 ? 'warning' : 'success'}">${diff}</span></td>
      <td><button class="btn btn-sm btn-secondary" onclick="trackKeyword('${escapeHtml(kw)}')">+ Track</button></td>
    </tr>`;
  }).join('');
  document.getElementById('question-kw-table').innerHTML = html;
}

function trackKeyword(keyword) {
  chrome.runtime.sendMessage({
    action: 'setStorageData',
    data: { trackedKeyword: keyword }
  });
  alert(`"${keyword}" added to tracking list!`);
}

function exportKeywords() {
  alert('Export: Generates CSV/Excel file of keyword research results.');
}
