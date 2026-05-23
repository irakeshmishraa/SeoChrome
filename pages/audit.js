/**
 * SEO Dominator Pro - Site Audit Page
 */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initCommon();
  setupAudit();
});

function setupAudit() {
  document.getElementById('btn-start-audit').addEventListener('click', startAudit);
  document.getElementById('btn-export').addEventListener('click', exportAudit);

  // Auto-fill current tab URL
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]?.url) {
      try {
        const url = new URL(tabs[0].url);
        document.getElementById('audit-url').value = url.origin;
      } catch (e) {}
    }
  });
}

async function startAudit() {
  const url = document.getElementById('audit-url').value.trim();
  if (!url) { alert('Please enter a URL'); return; }

  const maxPages = parseInt(document.getElementById('audit-max-pages').value);

  document.getElementById('audit-input-card').classList.add('hidden');
  document.getElementById('audit-progress-card').classList.remove('hidden');
  document.getElementById('audit-results').classList.add('hidden');

  // Simulate crawl progress
  await simulateCrawl(url, maxPages);
}

async function simulateCrawl(url, maxPages) {
  const pages = Math.min(maxPages, Math.floor(Math.random() * 30) + 10);
  const progressBar = document.getElementById('audit-progress-bar');
  const progressText = document.getElementById('audit-progress-text');

  for (let i = 1; i <= pages; i++) {
    await delay(100);
    const pct = Math.round((i / pages) * 100);
    progressBar.style.width = pct + '%';
    progressText.textContent = `${i}/${pages} pages`;
  }

  await delay(300);
  document.getElementById('audit-progress-card').classList.add('hidden');
  showAuditResults(url, pages);
}

function showAuditResults(url, pagesCount) {
  document.getElementById('audit-results').classList.remove('hidden');

  // Generate mock audit data
  const issues = generateAuditIssues(url, pagesCount);
  const errors = issues.filter(i => i.severity === 'critical').length;
  const warnings = issues.filter(i => i.severity === 'warning').length;
  const notices = issues.filter(i => i.severity === 'info').length;
  const passed = Math.max(0, 30 - errors - warnings);

  const score = Math.max(0, 100 - (errors * 8) - (warnings * 3) - (notices * 1));

  document.getElementById('audit-score').textContent = score;
  document.getElementById('audit-errors').textContent = errors;
  document.getElementById('audit-warnings').textContent = warnings;
  document.getElementById('audit-notices').textContent = notices;
  document.getElementById('audit-passed').textContent = passed;

  const gauge = document.getElementById('audit-score-gauge');
  gauge.className = 'score-gauge ' + (score >= 80 ? 'score-good' : score >= 50 ? 'score-ok' : 'score-bad');

  renderIssues(issues);
  renderPagesTable(url, pagesCount);
}


function generateAuditIssues(url, pagesCount) {
  const issues = [
    { severity: 'critical', category: 'meta', title: 'Pages with missing meta description', desc: `${Math.floor(pagesCount * 0.2)} pages don't have a meta description`, count: Math.floor(pagesCount * 0.2) },
    { severity: 'critical', category: 'content', title: 'Pages with thin content', desc: `${Math.floor(pagesCount * 0.1)} pages have fewer than 300 words`, count: Math.floor(pagesCount * 0.1) },
    { severity: 'warning', category: 'meta', title: 'Title tag too long', desc: `${Math.floor(pagesCount * 0.15)} pages have titles exceeding 60 characters`, count: Math.floor(pagesCount * 0.15) },
    { severity: 'warning', category: 'images', title: 'Images missing alt attributes', desc: `${Math.floor(pagesCount * 0.3)} images found without alt text`, count: Math.floor(pagesCount * 0.3) },
    { severity: 'warning', category: 'links', title: 'Broken internal links', desc: `${Math.floor(pagesCount * 0.05)} broken links detected`, count: Math.floor(pagesCount * 0.05) },
    { severity: 'warning', category: 'performance', title: 'Slow page load times', desc: `${Math.floor(pagesCount * 0.25)} pages take more than 3 seconds to load`, count: Math.floor(pagesCount * 0.25) },
    { severity: 'info', category: 'meta', title: 'Missing canonical tags', desc: `${Math.floor(pagesCount * 0.4)} pages without canonical URL`, count: Math.floor(pagesCount * 0.4) },
    { severity: 'info', category: 'content', title: 'Duplicate H1 tags', desc: `${Math.floor(pagesCount * 0.08)} pages have multiple H1 tags`, count: Math.floor(pagesCount * 0.08) },
    { severity: 'info', category: 'links', title: 'Redirect chains detected', desc: `${Math.floor(pagesCount * 0.03)} redirect chains found`, count: Math.floor(pagesCount * 0.03) },
    { severity: 'info', category: 'images', title: 'Large images not compressed', desc: `${Math.floor(pagesCount * 0.2)} images over 200KB`, count: Math.floor(pagesCount * 0.2) },
    { severity: 'warning', category: 'performance', title: 'Render-blocking resources', desc: `${Math.floor(pagesCount * 0.6)} pages have render-blocking JS/CSS`, count: Math.floor(pagesCount * 0.6) },
    { severity: 'critical', category: 'links', title: 'Orphan pages', desc: `${Math.floor(pagesCount * 0.05)} pages have no internal links pointing to them`, count: Math.floor(pagesCount * 0.05) }
  ];

  return issues.filter(i => i.count > 0);
}

function renderIssues(issues) {
  const allHtml = issues.map(issueToHtml).join('');
  document.getElementById('all-issues-list').innerHTML = allHtml;

  const categories = ['meta', 'content', 'links', 'images', 'performance'];
  categories.forEach(cat => {
    const filtered = issues.filter(i => i.category === cat);
    const el = document.getElementById(`${cat}-issues-list`);
    if (el) {
      el.innerHTML = filtered.length > 0 ? filtered.map(issueToHtml).join('') :
        '<li class="empty-state"><p class="text-muted">No issues in this category</p></li>';
    }
  });
}

function issueToHtml(issue) {
  const icon = issue.severity === 'critical' ? '✕' : issue.severity === 'warning' ? '!' : 'i';
  return `
    <li class="issue-item">
      <div class="issue-icon ${issue.severity}">${icon}</div>
      <div class="issue-content">
        <div class="issue-title">${issue.title}</div>
        <div class="issue-desc">${issue.desc}</div>
      </div>
      <span class="badge badge-${issue.severity === 'critical' ? 'danger' : issue.severity === 'warning' ? 'warning' : 'info'}">${issue.count}</span>
    </li>`;
}

function renderPagesTable(baseUrl, pagesCount) {
  const paths = ['/', '/about', '/contact', '/blog', '/services', '/pricing', '/faq', '/team', '/portfolio', '/terms'];
  let html = '';

  for (let i = 0; i < Math.min(pagesCount, 10); i++) {
    const path = paths[i] || `/page-${i}`;
    const status = Math.random() > 0.9 ? 404 : Math.random() > 0.8 ? 301 : 200;
    const loadTime = (Math.random() * 3 + 0.5).toFixed(2);
    const issueCount = Math.floor(Math.random() * 5);
    const statusClass = status === 200 ? 'success' : status === 301 ? 'warning' : 'danger';

    html += `<tr>
      <td class="truncate" style="max-width:200px">${baseUrl}${path}</td>
      <td><span class="badge badge-${statusClass}">${status}</span></td>
      <td class="truncate" style="max-width:150px">Page Title ${i + 1}</td>
      <td>${loadTime}s</td>
      <td>${issueCount}</td>
    </tr>`;
  }

  document.getElementById('pages-table-body').innerHTML = html;
}

function exportAudit() {
  alert('Export feature: In production, this generates PDF/CSV reports of audit results.');
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
