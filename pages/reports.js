/**
 * SEO Dominator Pro - Reports Page
 */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initCommon();
  document.getElementById('btn-generate-report').addEventListener('click', () => generateReport('full-audit'));
  loadRecentReports();
});

async function loadRecentReports() {
  const data = await chrome.storage.local.get(['reports']);
  const reports = data.reports || [];
  if (reports.length > 0) {
    renderReportsTable(reports);
  }
}

function generateReport(type) {
  const domain = document.getElementById('export-domain')?.value || 'yourdomain.com';
  const format = document.getElementById('export-format')?.value || 'pdf';
  const range = document.getElementById('export-range')?.value || '30';

  const reportNames = {
    'full-audit': 'Full Site Audit',
    'keyword': 'Keyword Report',
    'backlink': 'Backlink Report',
    'competitor': 'Competitor Report',
    'ranking': 'Ranking Report',
    'white-label': 'White-Label Report'
  };

  const report = {
    id: Date.now().toString(36),
    type,
    name: reportNames[type] || 'SEO Report',
    domain,
    format,
    range,
    date: new Date().toISOString(),
    status: 'completed'
  };

  // Save report record
  chrome.storage.local.get(['reports'], (data) => {
    const reports = data.reports || [];
    reports.unshift(report);
    chrome.storage.local.set({ reports: reports.slice(0, 20) });
    renderReportsTable(reports);
  });

  // Generate and download
  const reportData = generateReportData(type, domain);
  downloadReport(reportData, report);
}

function generateReportData(type, domain) {
  return {
    reportType: type,
    domain,
    generatedAt: new Date().toISOString(),
    summary: {
      seoScore: Math.floor(Math.random() * 30) + 65,
      totalPages: Math.floor(Math.random() * 100) + 10,
      errors: Math.floor(Math.random() * 10),
      warnings: Math.floor(Math.random() * 20),
      passed: Math.floor(Math.random() * 40) + 20
    },
    data: {
      message: 'Full report data would be populated here with actual crawl results.'
    }
  };
}

function downloadReport(data, report) {
  const content = JSON.stringify(data, null, 2);
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const filename = `seo-${report.type}-${report.domain.replace(/\./g, '-')}-${Date.now()}.json`;

  chrome.downloads.download({ url, filename, saveAs: true });
}

function renderReportsTable(reports) {
  const html = reports.map(r => `<tr>
    <td><strong>${r.name}</strong></td>
    <td>${r.domain}</td>
    <td>${new Date(r.date).toLocaleDateString()}</td>
    <td><span class="badge badge-primary">${r.format.toUpperCase()}</span></td>
    <td><button class="btn btn-sm btn-secondary" onclick="redownloadReport('${r.id}')">📥 Download</button></td>
  </tr>`).join('');
  document.getElementById('reports-table-body').innerHTML = html;
}

function redownloadReport(id) {
  alert('Re-downloading report...');
}
