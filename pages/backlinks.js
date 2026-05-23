/**
 * SEO Dominator Pro - Backlink Analysis & Directory Submission
 */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initCommon();
  setupBacklinks();
});

function setupBacklinks() {
  document.getElementById('btn-analyze-bl').addEventListener('click', analyzeBacklinks);
  document.getElementById('bl-domain').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') analyzeBacklinks();
  });
  document.getElementById('btn-submission').addEventListener('click', showSubmissionPanel);
  document.getElementById('btn-close-submission').addEventListener('click', hideSubmissionPanel);
  document.getElementById('btn-find-directories').addEventListener('click', findDirectories);
  document.getElementById('btn-export-bl').addEventListener('click', () => {
    alert('Export: Generates backlink report in CSV/PDF format.');
  });
}

async function analyzeBacklinks() {
  const domain = document.getElementById('bl-domain').value.trim();
  if (!domain) return;

  document.getElementById('bl-results').classList.remove('hidden');
  document.getElementById('submission-panel').classList.add('hidden');

  const data = await chrome.runtime.sendMessage({ action: 'analyzeBacklinks', domain });
  if (data) renderBacklinkResults(data);
}

function renderBacklinkResults(data) {
  document.getElementById('bl-total').textContent = formatNumber(data.totalBacklinks);
  document.getElementById('bl-domains').textContent = formatNumber(data.referringDomains);
  document.getElementById('bl-dofollow').textContent = formatNumber(data.dofollow);
  document.getElementById('bl-nofollow').textContent = formatNumber(data.nofollow);
  document.getElementById('bl-new').textContent = data.newLinks;
  document.getElementById('bl-lost').textContent = data.lostLinks;

  renderBacklinkTable(data);
  renderAnchorTable(data.anchorTexts);
  renderDomainsTable(data);
}


function renderBacklinkTable(data) {
  const sources = [
    'blog.example.com/post-1', 'news.site.org/article', 'directory.io/listing',
    'forum.community.net/thread', 'review.platform.com/p/123', 'wiki.reference.org/topic',
    'social.media.com/share', 'partner.business.com/links', 'edu.university.edu/resources',
    'gov.portal.gov/partners'
  ];
  const anchors = ['click here', 'visit website', data.domain, 'learn more', 'official site', 'best tool', 'review', 'homepage'];

  let html = '';
  for (let i = 0; i < 10; i++) {
    const da = Math.floor(Math.random() * 70) + 10;
    const type = Math.random() > 0.3 ? 'dofollow' : 'nofollow';
    const daysAgo = Math.floor(Math.random() * 90);
    html += `<tr>
      <td class="truncate" style="max-width:200px">https://${sources[i]}</td>
      <td>${anchors[Math.floor(Math.random() * anchors.length)]}</td>
      <td><span class="badge badge-${da > 50 ? 'success' : da > 25 ? 'warning' : 'danger'}">${da}</span></td>
      <td><span class="badge badge-${type === 'dofollow' ? 'success' : 'warning'}">${type}</span></td>
      <td>${daysAgo}d ago</td>
    </tr>`;
  }
  document.getElementById('bl-table-body').innerHTML = html;
}

function renderAnchorTable(anchors) {
  const total = anchors.reduce((s, a) => s + a.count, 0);
  const html = anchors.map(a => `<tr>
    <td>${escapeHtml(a.text)}</td>
    <td>${a.count}</td>
    <td>${((a.count / total) * 100).toFixed(1)}%</td>
  </tr>`).join('');
  document.getElementById('bl-anchors-body').innerHTML = html;
}

function renderDomainsTable(data) {
  const domains = ['blog.example.com', 'news.site.org', 'directory.io', 'forum.community.net', 'review.platform.com'];
  const html = domains.map(d => {
    const links = Math.floor(Math.random() * 20) + 1;
    const da = Math.floor(Math.random() * 80) + 10;
    const type = Math.random() > 0.3 ? 'dofollow' : 'nofollow';
    return `<tr>
      <td>${d}</td>
      <td>${links}</td>
      <td><span class="badge badge-${da > 50 ? 'success' : 'warning'}">${da}</span></td>
      <td><span class="badge badge-${type === 'dofollow' ? 'success' : 'warning'}">${type}</span></td>
    </tr>`;
  }).join('');
  document.getElementById('bl-domains-body').innerHTML = html;
}

// ============================================================
// DIRECTORY SUBMISSION ASSISTANT
// ============================================================

function showSubmissionPanel() {
  document.getElementById('submission-panel').classList.remove('hidden');
  document.getElementById('bl-results').classList.add('hidden');
}

function hideSubmissionPanel() {
  document.getElementById('submission-panel').classList.add('hidden');
}

function findDirectories() {
  const url = document.getElementById('sub-url').value.trim();
  const brand = document.getElementById('sub-brand').value.trim();
  if (!url || !brand) { alert('Please fill in URL and Brand Name'); return; }

  const directories = [
    { name: 'Google Business Profile', url: 'https://business.google.com', type: 'Local Listing', status: 'ready' },
    { name: 'Yelp', url: 'https://biz.yelp.com', type: 'Business Directory', status: 'ready' },
    { name: 'Crunchbase', url: 'https://www.crunchbase.com', type: 'Business Directory', status: 'ready' },
    { name: 'LinkedIn Company', url: 'https://www.linkedin.com/company/setup', type: 'Social Profile', status: 'ready' },
    { name: 'About.me', url: 'https://about.me', type: 'Web 2.0', status: 'ready' },
    { name: 'Medium', url: 'https://medium.com', type: 'Web 2.0', status: 'ready' },
    { name: 'WordPress.com', url: 'https://wordpress.com', type: 'Web 2.0', status: 'ready' },
    { name: 'Tumblr', url: 'https://www.tumblr.com', type: 'Web 2.0', status: 'ready' },
    { name: 'Pinterest Business', url: 'https://business.pinterest.com', type: 'Social Profile', status: 'ready' },
    { name: 'AngelList', url: 'https://angel.co', type: 'Business Directory', status: 'ready' }
  ];

  document.getElementById('directories-list').classList.remove('hidden');
  const html = directories.map((dir, i) => `
    <div class="d-flex align-center justify-between" style="padding:10px 0;border-bottom:1px solid var(--border-color)">
      <div>
        <strong>${dir.name}</strong>
        <span class="badge badge-info ml-2">${dir.type}</span>
      </div>
      <button class="btn btn-sm btn-primary" onclick="openSubmission(${i}, '${dir.url}')">Open & Submit</button>
    </div>`).join('');
  document.getElementById('dir-items').innerHTML = html;
}

function openSubmission(index, dirUrl) {
  // Opens directory in new tab for user to manually submit
  chrome.tabs.create({ url: dirUrl });
  // Log the submission attempt
  chrome.runtime.sendMessage({
    action: 'submitDirectory',
    data: {
      directoryUrl: dirUrl,
      websiteUrl: document.getElementById('sub-url').value,
      brand: document.getElementById('sub-brand').value,
      status: 'opened'
    }
  });
}
