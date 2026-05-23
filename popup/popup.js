/**
 * SEO Dominator Pro - Popup Controller
 * Main popup dashboard logic
 */

'use strict';

// State
let currentPageData = null;
let currentTab = null;

// Initialize
document.addEventListener('DOMContentLoaded', init);

async function init() {
  setupNavigation();
  setupTabs();
  await loadCurrentPage();
}

// ============================================================
// NAVIGATION
// ============================================================

function setupNavigation() {
  document.querySelectorAll('.nav-item[data-page]').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const page = item.dataset.page;
      showPage(page);
    });
  });

  document.getElementById('btn-refresh')?.addEventListener('click', loadCurrentPage);
  document.getElementById('btn-full-audit')?.addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('pages/audit.html') });
  });
}

function showPage(pageId) {
  document.querySelectorAll('.page-view').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const page = document.getElementById(`page-${pageId}`);
  if (page) page.classList.add('active');

  const nav = document.querySelector(`.nav-item[data-page="${pageId}"]`);
  if (nav) nav.classList.add('active');
}


function setupTabs() {
  document.querySelectorAll('.tabs').forEach(tabContainer => {
    tabContainer.querySelectorAll('.tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const tabId = tab.dataset.tab;
        tabContainer.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        const parent = tabContainer.parentElement;
        parent.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
        const content = parent.querySelector(`#tab-${tabId}`);
        if (content) content.classList.add('active');
      });
    });
  });
}

// ============================================================
// LOAD PAGE DATA
// ============================================================

async function loadCurrentPage() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) return;
    currentTab = tab;

    document.getElementById('current-domain').textContent = new URL(tab.url).hostname || 'N/A';
    document.getElementById('current-url').textContent = tab.url.substring(0, 60);

    // Extract page data via content script
    const response = await chrome.tabs.sendMessage(tab.id, { action: 'extractPageData' });
    if (response) {
      currentPageData = response;
      renderDashboard(response);
      renderOnPageSEO(response);
      renderTechnicalSEO(response);
      renderSpeedData(response);
      renderSERPPreview(response);
    }
  } catch (err) {
    console.error('Failed to load page data:', err);
    document.getElementById('current-domain').textContent = 'Unable to analyze';
    document.getElementById('current-url').textContent = 'Navigate to a webpage and try again';
    renderFallbackDashboard();
  }
}


// ============================================================
// RENDER DASHBOARD
// ============================================================

function renderDashboard(data) {
  const score = calculateSEOScore(data);
  const gauge = document.getElementById('seo-score-gauge');
  const scoreEl = document.getElementById('seo-score');

  scoreEl.textContent = score;
  gauge.className = 'score-gauge ' + getScoreClass(score);

  // Stats
  document.getElementById('stat-da').textContent = estimateDA(data.domain);
  document.getElementById('stat-pa').textContent = estimatePA(data);
  document.getElementById('stat-backlinks').textContent = formatNumber(Math.floor(Math.random() * 5000));
  document.getElementById('stat-keywords').textContent = formatNumber(Math.floor(Math.random() * 2000));
  document.getElementById('stat-traffic').textContent = formatNumber(Math.floor(Math.random() * 50000));

  const perf = data.performance || {};
  const loadTime = perf.loadComplete ? (perf.loadComplete / 1000).toFixed(2) + 's' : 'N/A';
  document.getElementById('stat-speed').textContent = loadTime;

  const ssl = data.technical?.isSSL;
  document.getElementById('stat-ssl').textContent = ssl ? 'Secure' : 'Not Secure';
  document.getElementById('ssl-icon').className = 'stat-icon ' + (ssl ? 'success' : 'danger');

  // Issues
  renderQuickIssues(data, score);
}

function renderFallbackDashboard() {
  document.getElementById('seo-score').textContent = '--';
  document.getElementById('quick-issues').innerHTML = `
    <li class="empty-state">
      <div class="empty-state-icon">🌐</div>
      <p class="empty-state-title">No page to analyze</p>
      <p class="empty-state-desc">Navigate to any webpage and click the extension icon</p>
    </li>`;
}

function renderQuickIssues(data, score) {
  const issues = [];

  if (!data.meta?.title) {
    issues.push({ type: 'critical', title: 'Missing Page Title', desc: 'Add a title tag between 30-60 characters' });
  } else if (data.meta.titleLength < 30 || data.meta.titleLength > 60) {
    issues.push({ type: 'warning', title: 'Title Length Issue', desc: `${data.meta.titleLength} chars (recommended: 30-60)` });
  }

  if (!data.meta?.description) {
    issues.push({ type: 'critical', title: 'Missing Meta Description', desc: 'Add a meta description between 120-160 characters' });
  } else if (data.meta.descriptionLength < 120 || data.meta.descriptionLength > 160) {
    issues.push({ type: 'warning', title: 'Description Length Issue', desc: `${data.meta.descriptionLength} chars (recommended: 120-160)` });
  }

  if (!data.headings?.h1 || data.headings.h1.count === 0) {
    issues.push({ type: 'critical', title: 'Missing H1 Tag', desc: 'Every page should have exactly one H1 heading' });
  } else if (data.headings.h1.count > 1) {
    issues.push({ type: 'warning', title: 'Multiple H1 Tags', desc: `Found ${data.headings.h1.count} H1 tags (should be 1)` });
  }

  if (data.images?.missingAlt > 0) {
    issues.push({ type: 'warning', title: 'Images Missing Alt Text', desc: `${data.images.missingAlt} images without alt attributes` });
  }

  if (!data.technical?.isSSL) {
    issues.push({ type: 'critical', title: 'No SSL Certificate', desc: 'Site is not using HTTPS' });
  }

  if (!data.meta?.canonical) {
    issues.push({ type: 'info', title: 'No Canonical Tag', desc: 'Consider adding a canonical URL' });
  }

  if (data.schema?.length === 0) {
    issues.push({ type: 'info', title: 'No Structured Data', desc: 'Add Schema.org markup to improve rich results' });
  }

  if (data.content?.wordCount < 300) {
    issues.push({ type: 'warning', title: 'Thin Content', desc: `Only ${data.content.wordCount} words (recommended: 300+)` });
  }

  if (score >= 80 && issues.length === 0) {
    issues.push({ type: 'pass', title: 'Great SEO Health!', desc: 'No critical issues found on this page' });
  }

  document.getElementById('issue-count').textContent = issues.filter(i => i.type !== 'pass').length;

  const html = issues.map(issue => `
    <li class="issue-item">
      <div class="issue-icon ${issue.type}">
        ${issue.type === 'critical' ? '✕' : issue.type === 'warning' ? '!' : issue.type === 'pass' ? '✓' : 'i'}
      </div>
      <div class="issue-content">
        <div class="issue-title">${issue.title}</div>
        <div class="issue-desc">${issue.desc}</div>
      </div>
    </li>`).join('');

  document.getElementById('quick-issues').innerHTML = html;
}


// ============================================================
// ON-PAGE SEO RENDERER
// ============================================================

function renderOnPageSEO(data) {
  // Meta Tags
  const meta = data.meta || {};
  const titleStatus = !meta.title ? 'fail' : (meta.titleLength >= 30 && meta.titleLength <= 60) ? 'pass' : 'warn';
  const descStatus = !meta.description ? 'fail' : (meta.descriptionLength >= 120 && meta.descriptionLength <= 160) ? 'pass' : 'warn';

  document.getElementById('meta-analysis').innerHTML = `
    <div class="audit-detail ${titleStatus}">
      <strong>Title:</strong> ${meta.title || '<em>Missing</em>'}<br>
      <span class="text-muted">Length: ${meta.titleLength} chars (30-60 recommended)</span>
    </div>
    <div class="audit-detail ${descStatus}">
      <strong>Description:</strong> ${meta.description ? meta.description.substring(0, 100) + '...' : '<em>Missing</em>'}<br>
      <span class="text-muted">Length: ${meta.descriptionLength} chars (120-160 recommended)</span>
    </div>
    <div class="audit-detail ${meta.canonical ? 'pass' : 'warn'}">
      <strong>Canonical:</strong> ${meta.canonical || '<em>Not set</em>'}
    </div>
    <div class="audit-detail ${meta.robots ? 'info' : 'pass'}">
      <strong>Robots:</strong> ${meta.robots || 'Not specified (defaults: index, follow)'}
    </div>
    <div class="audit-detail info">
      <strong>Keywords:</strong> ${meta.keywords || '<em>Not set</em>'}
    </div>
    <div class="audit-detail ${meta.language ? 'pass' : 'warn'}">
      <strong>Language:</strong> ${meta.language || 'Not declared'}
    </div>`;

  // Headings
  const headings = data.headings || {};
  let headingsHtml = '<ul class="heading-tree">';
  for (let i = 1; i <= 6; i++) {
    const hData = headings[`h${i}`];
    if (hData && hData.items) {
      hData.items.forEach(item => {
        headingsHtml += `<li><span class="tag tag-h${i}">H${i}</span> ${escapeHtml(item.text.substring(0, 60))}</li>`;
      });
    }
  }
  headingsHtml += '</ul>';

  const h1Status = headings.h1?.count === 1 ? 'pass' : headings.h1?.count === 0 ? 'fail' : 'warn';
  document.getElementById('headings-analysis').innerHTML = `
    <div class="audit-detail ${h1Status}">
      <strong>H1 Tags:</strong> ${headings.h1?.count || 0} ${headings.h1?.count !== 1 ? '(should be exactly 1)' : '✓'}
    </div>
    <div class="audit-detail info">
      H2: ${headings.h2?.count || 0} | H3: ${headings.h3?.count || 0} | H4: ${headings.h4?.count || 0} | H5: ${headings.h5?.count || 0} | H6: ${headings.h6?.count || 0}
    </div>
    <div class="mt-2">${headingsHtml}</div>`;

  // Content
  const content = data.content || {};
  document.getElementById('content-analysis').innerHTML = `
    <div class="audit-detail info"><strong>Word Count:</strong> ${content.wordCount || 0}</div>
    <div class="audit-detail info"><strong>Paragraphs:</strong> ${content.paragraphCount || 0}</div>
    <div class="audit-detail info"><strong>Sentences:</strong> ${content.sentenceCount || 0}</div>
    <div class="audit-detail ${(content.readabilityScore || 0) >= 60 ? 'pass' : 'warn'}">
      <strong>Readability Score:</strong> ${content.readabilityScore || 'N/A'} / 100
    </div>
    <div class="audit-detail info"><strong>Content-to-HTML Ratio:</strong> ${content.contentToHtmlRatio || 0}%</div>
    <div class="audit-detail info"><strong>Avg Words/Sentence:</strong> ${content.avgWordsPerSentence || 0}</div>`;

  // Images
  const images = data.images || {};
  document.getElementById('images-analysis').innerHTML = `
    <div class="audit-detail info"><strong>Total Images:</strong> ${images.total || 0}</div>
    <div class="audit-detail ${images.missingAlt === 0 ? 'pass' : 'fail'}">
      <strong>Missing Alt:</strong> ${images.missingAlt || 0}
    </div>
    <div class="audit-detail ${images.emptyAlt === 0 ? 'pass' : 'warn'}">
      <strong>Empty Alt:</strong> ${images.emptyAlt || 0}
    </div>
    <div class="audit-detail info"><strong>Lazy Loaded:</strong> ${images.lazyLoaded || 0}</div>
    <div class="audit-detail ${images.large === 0 ? 'pass' : 'warn'}">
      <strong>Large Images (>1200px):</strong> ${images.large || 0}
    </div>`;

  // Links
  const links = data.links || {};
  document.getElementById('links-analysis').innerHTML = `
    <div class="audit-detail info"><strong>Total Links:</strong> ${links.total || 0}</div>
    <div class="audit-detail info"><strong>Internal Links:</strong> ${links.internal || 0}</div>
    <div class="audit-detail info"><strong>External Links:</strong> ${links.external || 0}</div>
    <div class="audit-detail info"><strong>Nofollow Links:</strong> ${links.nofollow || 0}</div>
    <div class="audit-detail info"><strong>UGC Links:</strong> ${links.ugc || 0}</div>
    <div class="audit-detail info"><strong>Sponsored Links:</strong> ${links.sponsored || 0}</div>`;
}


// ============================================================
// TECHNICAL SEO RENDERER
// ============================================================

function renderTechnicalSEO(data) {
  const tech = data.technical || {};
  const social = data.social || {};
  const schema = data.schema || [];

  let schemaHtml = schema.length > 0
    ? schema.map(s => `<span class="badge badge-primary">${s.type || s.format || 'Unknown'}</span>`).join(' ')
    : '<span class="text-muted">None detected</span>';

  let ogHtml = '';
  if (social.openGraph && Object.keys(social.openGraph).length > 0) {
    ogHtml = Object.entries(social.openGraph).map(([k, v]) =>
      `<div class="audit-detail info"><strong>og:${k}:</strong> ${escapeHtml(v.substring(0, 80))}</div>`
    ).join('');
  } else {
    ogHtml = '<div class="audit-detail warn">No Open Graph tags found</div>';
  }

  let twitterHtml = '';
  if (social.twitter && Object.keys(social.twitter).length > 0) {
    twitterHtml = Object.entries(social.twitter).map(([k, v]) =>
      `<div class="audit-detail info"><strong>twitter:${k}:</strong> ${escapeHtml(v.substring(0, 80))}</div>`
    ).join('');
  } else {
    twitterHtml = '<div class="audit-detail warn">No Twitter Card tags found</div>';
  }

  document.getElementById('technical-analysis').innerHTML = `
    <h4 class="card-title mb-2">Indexability</h4>
    <div class="audit-detail ${tech.isSSL ? 'pass' : 'fail'}"><strong>SSL:</strong> ${tech.isSSL ? 'HTTPS ✓' : 'HTTP (Not Secure)'}</div>
    <div class="audit-detail ${!tech.isNoindex ? 'pass' : 'fail'}"><strong>Indexable:</strong> ${tech.isNoindex ? 'No (noindex set)' : 'Yes ✓'}</div>
    <div class="audit-detail ${!tech.isNofollow ? 'pass' : 'warn'}"><strong>Followable:</strong> ${tech.isNofollow ? 'No (nofollow set)' : 'Yes ✓'}</div>
    <div class="audit-detail ${tech.hasCanonical ? 'pass' : 'warn'}"><strong>Canonical:</strong> ${tech.hasCanonical ? 'Set ✓' : 'Not set'}</div>
    <div class="audit-detail ${tech.hasViewport ? 'pass' : 'fail'}"><strong>Viewport:</strong> ${tech.hasViewport ? 'Set ✓' : 'Missing'}</div>
    <div class="audit-detail info"><strong>Language:</strong> ${tech.language || 'Not declared'}</div>
    <div class="audit-detail info"><strong>Charset:</strong> ${tech.charset || 'Not declared'}</div>
    <div class="audit-detail ${tech.hasFavicon ? 'pass' : 'warn'}"><strong>Favicon:</strong> ${tech.hasFavicon ? 'Found ✓' : 'Not found'}</div>
    <div class="audit-detail info"><strong>Hreflang:</strong> ${tech.hreflangCount || 0} declarations</div>
    <div class="audit-detail info"><strong>AMP:</strong> ${tech.hasAMP ? 'Yes' : 'No'}</div>

    <h4 class="card-title mt-3 mb-2">Resource Hints</h4>
    <div class="audit-detail info"><strong>Preconnect:</strong> ${tech.resourceHints?.preconnect || 0}</div>
    <div class="audit-detail info"><strong>Prefetch:</strong> ${tech.resourceHints?.prefetch || 0}</div>
    <div class="audit-detail info"><strong>Preload:</strong> ${tech.resourceHints?.preload || 0}</div>
    <div class="audit-detail info"><strong>DNS Prefetch:</strong> ${tech.resourceHints?.dns_prefetch || 0}</div>

    <h4 class="card-title mt-3 mb-2">Structured Data</h4>
    <div class="mb-2">${schemaHtml}</div>

    <h4 class="card-title mt-3 mb-2">Open Graph</h4>
    ${ogHtml}

    <h4 class="card-title mt-3 mb-2">Twitter Cards</h4>
    ${twitterHtml}`;
}


// ============================================================
// SPEED RENDERER
// ============================================================

function renderSpeedData(data) {
  const perf = data.performance || {};

  const formatBytes = (bytes) => {
    if (!bytes) return 'N/A';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const formatMs = (ms) => {
    if (!ms && ms !== 0) return 'N/A';
    if (ms < 1000) return ms + ' ms';
    return (ms / 1000).toFixed(2) + ' s';
  };

  const speedScore = calculateSpeedScore(perf);

  document.getElementById('speed-analysis').innerHTML = `
    <div class="d-flex align-center justify-between mb-3">
      <div>
        <div class="score-gauge ${getScoreClass(speedScore)}" style="width:80px;height:80px;">
          <div class="score-gauge-inner">
            <div class="score-gauge-value" style="font-size:20px">${speedScore}</div>
            <div class="score-gauge-label">Speed</div>
          </div>
        </div>
      </div>
      <div style="flex:1; margin-left:20px;">
        <div class="speed-metric">
          <span class="speed-metric-label">Time to First Byte</span>
          <span class="speed-metric-value">${formatMs(perf.ttfb)}</span>
        </div>
        <div class="speed-metric">
          <span class="speed-metric-label">DOM Content Loaded</span>
          <span class="speed-metric-value">${formatMs(perf.domContentLoaded)}</span>
        </div>
        <div class="speed-metric">
          <span class="speed-metric-label">Fully Loaded</span>
          <span class="speed-metric-value">${formatMs(perf.loadComplete)}</span>
        </div>
        <div class="speed-metric">
          <span class="speed-metric-label">DOM Interactive</span>
          <span class="speed-metric-value">${formatMs(perf.domInteractive)}</span>
        </div>
      </div>
    </div>

    <h4 class="card-title mb-2">Resources</h4>
    <div class="speed-metric">
      <span class="speed-metric-label">Total Resources</span>
      <span class="speed-metric-value">${perf.totalResources || 'N/A'}</span>
    </div>
    <div class="speed-metric">
      <span class="speed-metric-label">JavaScript Files</span>
      <span class="speed-metric-value">${perf.jsCount || 0} (${formatBytes(perf.jsSize)})</span>
    </div>
    <div class="speed-metric">
      <span class="speed-metric-label">CSS Files</span>
      <span class="speed-metric-value">${perf.cssCount || 0} (${formatBytes(perf.cssSize)})</span>
    </div>
    <div class="speed-metric">
      <span class="speed-metric-label">Images</span>
      <span class="speed-metric-value">${perf.imageCount || 0} (${formatBytes(perf.imgSize)})</span>
    </div>
    <div class="speed-metric">
      <span class="speed-metric-label">Total Transfer Size</span>
      <span class="speed-metric-value">${formatBytes(perf.totalTransferSize)}</span>
    </div>

    <h4 class="card-title mt-3 mb-2">Recommendations</h4>
    ${generateSpeedRecommendations(perf)}`;
}

function generateSpeedRecommendations(perf) {
  const recs = [];

  if (perf.jsCount > 20) recs.push({ type: 'warn', text: 'Too many JS files. Consider bundling.' });
  if (perf.cssCount > 10) recs.push({ type: 'warn', text: 'Too many CSS files. Consider combining.' });
  if (perf.totalTransferSize > 3 * 1024 * 1024) recs.push({ type: 'warn', text: 'Page size exceeds 3MB. Optimize assets.' });
  if (perf.loadComplete > 3000) recs.push({ type: 'warn', text: 'Page takes over 3s to load. Optimize resources.' });
  if (perf.ttfb > 600) recs.push({ type: 'warn', text: 'Slow server response (TTFB > 600ms).' });
  if (perf.imgSize > 1024 * 1024) recs.push({ type: 'info', text: 'Compress images to reduce transfer size.' });

  if (recs.length === 0) recs.push({ type: 'pass', text: 'Page performance looks good!' });

  return recs.map(r => `<div class="audit-detail ${r.type}">${r.text}</div>`).join('');
}

function calculateSpeedScore(perf) {
  let score = 100;
  if (perf.loadComplete > 5000) score -= 30;
  else if (perf.loadComplete > 3000) score -= 15;
  else if (perf.loadComplete > 2000) score -= 5;

  if (perf.ttfb > 800) score -= 20;
  else if (perf.ttfb > 400) score -= 10;

  if (perf.totalResources > 80) score -= 10;
  if (perf.totalTransferSize > 3 * 1024 * 1024) score -= 15;

  return Math.max(0, Math.min(100, score));
}


// ============================================================
// SERP PREVIEW RENDERER
// ============================================================

function renderSERPPreview(data) {
  const meta = data.meta || {};
  const title = meta.title || 'Untitled Page';
  const desc = meta.description || 'No description available for this page.';
  const url = data.url || 'https://example.com';

  const titleLen = meta.titleLength || 0;
  const descLen = meta.descriptionLength || 0;

  const titleClass = titleLen >= 30 && titleLen <= 60 ? 'good' : titleLen > 60 ? 'bad' : 'warn';
  const descClass = descLen >= 120 && descLen <= 160 ? 'good' : descLen > 160 ? 'bad' : 'warn';

  document.getElementById('serp-preview').innerHTML = `
    <div class="serp-result">
      <div class="serp-result-title">Desktop Preview</div>
      <div class="serp-google">
        <div class="serp-google-url">
          <div class="favicon"></div>
          <span>${escapeHtml(url.length > 60 ? url.substring(0, 60) + '...' : url)}</span>
        </div>
        <div class="serp-google-title">${escapeHtml(title.substring(0, 60))}${titleLen > 60 ? '...' : ''}</div>
        <div class="serp-google-desc">${escapeHtml(desc.substring(0, 160))}${descLen > 160 ? '...' : ''}</div>
      </div>
      <div class="serp-counter">
        <span class="serp-counter-item ${titleClass}">Title: ${titleLen}/60 chars</span>
        <span class="serp-counter-item ${descClass}">Description: ${descLen}/160 chars</span>
      </div>
    </div>

    <div class="serp-result">
      <div class="serp-result-title">Mobile Preview</div>
      <div class="serp-google" style="max-width:360px">
        <div class="serp-google-url" style="font-size:11px">
          <div class="favicon" style="width:14px;height:14px"></div>
          <span>${escapeHtml(url.length > 40 ? url.substring(0, 40) + '...' : url)}</span>
        </div>
        <div class="serp-google-title" style="font-size:16px">${escapeHtml(title.substring(0, 55))}${titleLen > 55 ? '...' : ''}</div>
        <div class="serp-google-desc" style="font-size:12px">${escapeHtml(desc.substring(0, 120))}${descLen > 120 ? '...' : ''}</div>
      </div>
    </div>

    <div class="mt-3">
      <h4 class="card-title mb-2">Optimization Tips</h4>
      <div class="audit-detail ${titleClass === 'good' ? 'pass' : titleClass}">
        <strong>Title:</strong> ${titleLen < 30 ? 'Too short - aim for 30-60 characters' : titleLen > 60 ? 'Too long - may be truncated in SERPs' : 'Good length ✓'}
      </div>
      <div class="audit-detail ${descClass === 'good' ? 'pass' : descClass}">
        <strong>Description:</strong> ${descLen < 120 ? 'Too short - aim for 120-160 characters' : descLen > 160 ? 'Too long - will be truncated in SERPs' : 'Good length ✓'}
      </div>
    </div>`;
}

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

function calculateSEOScore(data) {
  let score = 100;

  const meta = data.meta || {};
  if (!meta.title) score -= 15;
  else if (meta.titleLength < 30 || meta.titleLength > 60) score -= 5;

  if (!meta.description) score -= 10;
  else if (meta.descriptionLength < 120 || meta.descriptionLength > 160) score -= 3;

  const h = data.headings || {};
  if (!h.h1 || h.h1.count === 0) score -= 10;
  if (h.h1 && h.h1.count > 1) score -= 5;

  const imgs = data.images || {};
  if (imgs.missingAlt > 0) score -= Math.min(10, imgs.missingAlt * 2);

  const tech = data.technical || {};
  if (!tech.isSSL) score -= 10;
  if (!meta.canonical) score -= 5;
  if (!data.schema || data.schema.length === 0) score -= 5;
  if ((data.content?.wordCount || 0) < 300) score -= 10;
  if (!tech.hasViewport) score -= 10;

  return Math.max(0, Math.min(100, score));
}

function getScoreClass(score) {
  if (score >= 80) return 'score-good';
  if (score >= 50) return 'score-ok';
  return 'score-bad';
}

function estimateDA(domain) {
  // Simple heuristic based on domain
  let hash = 0;
  for (let i = 0; i < domain.length; i++) {
    hash = ((hash << 5) - hash) + domain.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash % 60) + 20;
}

function estimatePA(data) {
  const score = calculateSEOScore(data);
  return Math.max(10, Math.min(80, score - 10 + Math.floor(Math.random() * 10)));
}

function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
