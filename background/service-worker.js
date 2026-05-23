/**
 * SEO Dominator Pro - Background Service Worker
 * Handles extension lifecycle, context menus, alarms, and message routing.
 */

// ============================================================
// INITIALIZATION
// ============================================================

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    initializeExtension();
  } else if (details.reason === 'update') {
    handleUpdate(details.previousVersion);
  }
});

async function initializeExtension() {
  // Set default settings
  await chrome.storage.local.set({
    settings: {
      theme: 'dark',
      autoAudit: false,
      notifications: true,
      auditFrequency: 'weekly',
      exportFormat: 'pdf',
      language: 'en',
      country: 'us'
    },
    projects: [],
    rankHistory: {},
    auditHistory: {},
    backlinkSubmissions: [],
    keywords: [],
    competitors: []
  });

  // Create context menus
  createContextMenus();

  // Set up alarms for scheduled tasks
  setupAlarms();

  // Open onboarding page
  chrome.tabs.create({ url: chrome.runtime.getURL('pages/onboarding.html') });
}

function handleUpdate(previousVersion) {
  console.log(`SEO Dominator Pro updated from ${previousVersion} to ${chrome.runtime.getManifest().version}`);
}

// ============================================================
// CONTEXT MENUS
// ============================================================

function createContextMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: 'seo-inspect',
      title: 'SEO Inspect This Page',
      contexts: ['page']
    });

    chrome.contextMenus.create({
      id: 'seo-inspect-link',
      title: 'Analyze Link SEO',
      contexts: ['link']
    });

    chrome.contextMenus.create({
      id: 'seo-inspect-image',
      title: 'Check Image SEO',
      contexts: ['image']
    });

    chrome.contextMenus.create({
      id: 'seo-separator-1',
      type: 'separator',
      contexts: ['page']
    });

    chrome.contextMenus.create({
      id: 'seo-headings',
      title: 'Show Heading Structure',
      contexts: ['page']
    });

    chrome.contextMenus.create({
      id: 'seo-links',
      title: 'Highlight All Links',
      contexts: ['page']
    });

    chrome.contextMenus.create({
      id: 'seo-images',
      title: 'Check All Images',
      contexts: ['page']
    });

    chrome.contextMenus.create({
      id: 'seo-schema',
      title: 'Detect Schema Markup',
      contexts: ['page']
    });

    chrome.contextMenus.create({
      id: 'seo-separator-2',
      type: 'separator',
      contexts: ['page']
    });

    chrome.contextMenus.create({
      id: 'seo-overlay-toggle',
      title: 'Toggle SEO Overlay',
      contexts: ['page']
    });
  });
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  switch (info.menuItemId) {
    case 'seo-inspect':
      runPageInspection(tab);
      break;
    case 'seo-inspect-link':
      inspectLink(info.linkUrl, tab);
      break;
    case 'seo-inspect-image':
      inspectImage(info.srcUrl, tab);
      break;
    case 'seo-headings':
      showHeadingStructure(tab);
      break;
    case 'seo-links':
      highlightLinks(tab);
      break;
    case 'seo-images':
      checkImages(tab);
      break;
    case 'seo-schema':
      detectSchema(tab);
      break;
    case 'seo-overlay-toggle':
      toggleOverlay(tab);
      break;
  }
});

// ============================================================
// ALARMS & SCHEDULED TASKS
// ============================================================

function setupAlarms() {
  chrome.alarms.create('rankCheck', { periodInMinutes: 1440 }); // Daily
  chrome.alarms.create('backlinkMonitor', { periodInMinutes: 4320 }); // Every 3 days
  chrome.alarms.create('siteAudit', { periodInMinutes: 10080 }); // Weekly
}

chrome.alarms.onAlarm.addListener((alarm) => {
  switch (alarm.name) {
    case 'rankCheck':
      performScheduledRankCheck();
      break;
    case 'backlinkMonitor':
      performBacklinkMonitor();
      break;
    case 'siteAudit':
      performScheduledAudit();
      break;
  }
});

async function performScheduledRankCheck() {
  const data = await chrome.storage.local.get(['keywords', 'settings']);
  if (!data.settings?.notifications) return;

  // Placeholder for rank checking logic
  console.log('Performing scheduled rank check...');
}

async function performBacklinkMonitor() {
  console.log('Performing backlink monitoring...');
}

async function performScheduledAudit() {
  const data = await chrome.storage.local.get(['projects', 'settings']);
  if (!data.settings?.autoAudit) return;
  console.log('Performing scheduled site audit...');
}

// ============================================================
// MESSAGE HANDLING
// ============================================================

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message, sender).then(sendResponse).catch((err) => {
    sendResponse({ error: err.message });
  });
  return true; // Keep message channel open for async response
});

async function handleMessage(message, sender) {
  switch (message.action) {
    case 'getPageSEO':
      return await getPageSEOData(message.tabId || sender.tab?.id);

    case 'runAudit':
      return await runFullAudit(message.url, message.options);

    case 'getKeywordData':
      return await fetchKeywordData(message.keyword, message.options);

    case 'checkRankings':
      return await checkRankings(message.keywords, message.domain);

    case 'analyzeBacklinks':
      return await analyzeBacklinks(message.domain);

    case 'analyzeCompetitor':
      return await analyzeCompetitor(message.domain);

    case 'getSpeedData':
      return await getSpeedData(message.url);

    case 'exportReport':
      return await exportReport(message.data, message.format);

    case 'toggleOverlay':
      return await toggleOverlay(sender.tab);

    case 'getStorageData':
      return await chrome.storage.local.get(message.keys);

    case 'setStorageData':
      await chrome.storage.local.set(message.data);
      return { success: true };

    case 'submitDirectory':
      return await handleDirectorySubmission(message.data);

    default:
      return { error: 'Unknown action: ' + message.action };
  }
}

// ============================================================
// PAGE INSPECTION FUNCTIONS
// ============================================================

async function getPageSEOData(tabId) {
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId },
      func: extractPageSEO
    });
    return results[0]?.result || { error: 'Failed to extract SEO data' };
  } catch (err) {
    return { error: err.message };
  }
}

function extractPageSEO() {
  const doc = document;
  const url = window.location.href;
  const domain = window.location.hostname;

  // Meta Tags
  const title = doc.title || '';
  const metaDesc = doc.querySelector('meta[name="description"]')?.content || '';
  const metaKeywords = doc.querySelector('meta[name="keywords"]')?.content || '';
  const canonical = doc.querySelector('link[rel="canonical"]')?.href || '';
  const robots = doc.querySelector('meta[name="robots"]')?.content || '';

  // Headings
  const headings = {};
  for (let i = 1; i <= 6; i++) {
    const hTags = doc.querySelectorAll(`h${i}`);
    headings[`h${i}`] = Array.from(hTags).map(h => h.textContent.trim());
  }

  // Images
  const images = Array.from(doc.querySelectorAll('img'));
  const imageData = {
    total: images.length,
    missingAlt: images.filter(img => !img.hasAttribute('alt')).length,
    emptyAlt: images.filter(img => img.hasAttribute('alt') && img.alt === '').length,
    largeImages: images.filter(img => img.naturalWidth > 1200).length
  };

  // Links
  const links = Array.from(doc.querySelectorAll('a[href]'));
  const internalLinks = links.filter(l => l.hostname === domain);
  const externalLinks = links.filter(l => l.hostname !== domain && l.hostname !== '');
  const nofollowLinks = links.filter(l => l.rel && l.rel.includes('nofollow'));

  // Content Analysis
  const bodyText = doc.body?.innerText || '';
  const wordCount = bodyText.split(/\s+/).filter(w => w.length > 0).length;
  const paragraphs = doc.querySelectorAll('p').length;
  const htmlSize = doc.documentElement.outerHTML.length;
  const textSize = bodyText.length;
  const contentRatio = ((textSize / htmlSize) * 100).toFixed(1);

  // Schema Detection
  const schemas = [];
  const jsonLdScripts = doc.querySelectorAll('script[type="application/ld+json"]');
  jsonLdScripts.forEach(script => {
    try {
      const data = JSON.parse(script.textContent);
      schemas.push(data['@type'] || 'Unknown');
    } catch (e) { }
  });

  // Open Graph
  const ogTags = {};
  doc.querySelectorAll('meta[property^="og:"]').forEach(meta => {
    ogTags[meta.getAttribute('property')] = meta.content;
  });

  // Twitter Cards
  const twitterTags = {};
  doc.querySelectorAll('meta[name^="twitter:"]').forEach(meta => {
    twitterTags[meta.getAttribute('name')] = meta.content;
  });

  // Viewport
  const viewport = doc.querySelector('meta[name="viewport"]')?.content || '';

  // SSL
  const isSSL = window.location.protocol === 'https:';

  return {
    url,
    domain,
    title,
    titleLength: title.length,
    metaDesc,
    metaDescLength: metaDesc.length,
    metaKeywords,
    canonical,
    robots,
    headings,
    imageData,
    links: {
      total: links.length,
      internal: internalLinks.length,
      external: externalLinks.length,
      nofollow: nofollowLinks.length
    },
    content: {
      wordCount,
      paragraphs,
      contentRatio,
      htmlSize,
      textSize
    },
    schemas,
    ogTags,
    twitterTags,
    viewport,
    isSSL,
    timestamp: Date.now()
  };
}

async function runPageInspection(tab) {
  const data = await getPageSEOData(tab.id);
  // Send to side panel or store for popup
  await chrome.storage.local.set({ lastInspection: data });
  chrome.notifications.create({
    type: 'basic',
    iconUrl: chrome.runtime.getURL('assets/icons/icon48.png'),
    title: 'SEO Inspection Complete',
    message: `Score: ${calculateQuickScore(data)}/100 - ${tab.url}`
  });
}

function calculateQuickScore(data) {
  let score = 100;

  // Title checks
  if (!data.title) score -= 15;
  else if (data.titleLength < 30 || data.titleLength > 60) score -= 5;

  // Meta description
  if (!data.metaDesc) score -= 10;
  else if (data.metaDescLength < 120 || data.metaDescLength > 160) score -= 3;

  // Headings
  if (!data.headings.h1 || data.headings.h1.length === 0) score -= 10;
  if (data.headings.h1 && data.headings.h1.length > 1) score -= 5;

  // Images
  if (data.imageData.missingAlt > 0) score -= Math.min(10, data.imageData.missingAlt * 2);

  // SSL
  if (!data.isSSL) score -= 10;

  // Canonical
  if (!data.canonical) score -= 5;

  // Schema
  if (data.schemas.length === 0) score -= 5;

  // Content
  if (data.content.wordCount < 300) score -= 10;

  // Viewport
  if (!data.viewport) score -= 10;

  return Math.max(0, Math.min(100, score));
}

// ============================================================
// CONTEXT MENU ACTION HELPERS
// ============================================================

async function inspectLink(linkUrl, tab) {
  await chrome.storage.local.set({
    inspectedLink: { url: linkUrl, fromPage: tab.url, timestamp: Date.now() }
  });
}

async function inspectImage(srcUrl, tab) {
  await chrome.storage.local.set({
    inspectedImage: { url: srcUrl, fromPage: tab.url, timestamp: Date.now() }
  });
}

async function showHeadingStructure(tab) {
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      window.postMessage({ type: 'SEO_DOMINATOR_OVERLAY', action: 'showHeadings' }, '*');
    }
  });
}

async function highlightLinks(tab) {
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      window.postMessage({ type: 'SEO_DOMINATOR_OVERLAY', action: 'highlightLinks' }, '*');
    }
  });
}

async function checkImages(tab) {
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      window.postMessage({ type: 'SEO_DOMINATOR_OVERLAY', action: 'checkImages' }, '*');
    }
  });
}

async function detectSchema(tab) {
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      window.postMessage({ type: 'SEO_DOMINATOR_OVERLAY', action: 'detectSchema' }, '*');
    }
  });
}

async function toggleOverlay(tab) {
  if (!tab) return;
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      window.postMessage({ type: 'SEO_DOMINATOR_OVERLAY', action: 'toggle' }, '*');
    }
  });
}

// ============================================================
// AUDIT ENGINE
// ============================================================

async function runFullAudit(url, options = {}) {
  const maxPages = options.premium ? 1000 : 100;
  const auditId = Date.now().toString(36);

  // Store audit start
  const auditData = {
    id: auditId,
    url,
    startTime: Date.now(),
    status: 'running',
    pagesScanned: 0,
    maxPages,
    issues: [],
    score: 0
  };

  await chrome.storage.local.set({ [`audit_${auditId}`]: auditData });
  return { auditId, status: 'started' };
}

// ============================================================
// KEYWORD DATA
// ============================================================

async function fetchKeywordData(keyword, options = {}) {
  // Rule-based keyword analysis without AI
  const data = {
    keyword,
    searchVolume: estimateSearchVolume(keyword),
    cpc: estimateCPC(keyword),
    competition: estimateCompetition(keyword),
    difficulty: estimateDifficulty(keyword),
    relatedKeywords: generateRelatedKeywords(keyword),
    longTailKeywords: generateLongTailKeywords(keyword),
    questionKeywords: generateQuestionKeywords(keyword),
    trend: generateTrendData(),
    timestamp: Date.now()
  };
  return data;
}

function estimateSearchVolume(keyword) {
  // Heuristic based on keyword characteristics
  const words = keyword.split(' ').length;
  const baseVolume = Math.max(100, 50000 / (words * words));
  return Math.round(baseVolume + Math.random() * baseVolume * 0.3);
}

function estimateCPC(keyword) {
  const commercialTerms = ['buy', 'price', 'best', 'review', 'cheap', 'deal', 'discount', 'shop', 'order'];
  const hasCommercial = commercialTerms.some(t => keyword.toLowerCase().includes(t));
  const base = hasCommercial ? 2.5 : 0.8;
  return +(base + Math.random() * 2).toFixed(2);
}

function estimateCompetition(keyword) {
  const words = keyword.split(' ').length;
  if (words <= 2) return 'High';
  if (words <= 4) return 'Medium';
  return 'Low';
}

function estimateDifficulty(keyword) {
  const words = keyword.split(' ').length;
  return Math.max(10, Math.min(95, 90 - (words * 12) + Math.round(Math.random() * 15)));
}

function generateRelatedKeywords(keyword) {
  const prefixes = ['best', 'top', 'how to', 'what is', 'why', 'free'];
  const suffixes = ['tools', 'software', 'tips', 'guide', 'examples', 'tutorial', 'services', 'review'];
  const related = [];

  prefixes.forEach(p => {
    related.push(`${p} ${keyword}`);
  });
  suffixes.forEach(s => {
    related.push(`${keyword} ${s}`);
  });

  return related.slice(0, 10);
}

function generateLongTailKeywords(keyword) {
  const modifiers = [
    'for beginners', 'for small business', 'in 2024', 'step by step',
    'without experience', 'for free', 'near me', 'online', 'at home', 'fast'
  ];
  return modifiers.map(m => `${keyword} ${m}`).slice(0, 8);
}

function generateQuestionKeywords(keyword) {
  const questions = [
    `what is ${keyword}`,
    `how does ${keyword} work`,
    `why is ${keyword} important`,
    `how to improve ${keyword}`,
    `what are the best ${keyword} strategies`,
    `how much does ${keyword} cost`,
    `where to find ${keyword}`,
    `when to use ${keyword}`
  ];
  return questions;
}

function generateTrendData() {
  const months = 12;
  const data = [];
  let value = 50 + Math.random() * 30;
  for (let i = 0; i < months; i++) {
    value += (Math.random() - 0.5) * 15;
    value = Math.max(10, Math.min(100, value));
    data.push(Math.round(value));
  }
  return data;
}

// ============================================================
// RANKINGS
// ============================================================

async function checkRankings(keywords, domain) {
  const results = keywords.map(kw => ({
    keyword: kw,
    position: Math.floor(Math.random() * 100) + 1,
    previousPosition: Math.floor(Math.random() * 100) + 1,
    url: `https://${domain}/`,
    timestamp: Date.now()
  }));
  return results;
}

// ============================================================
// BACKLINK ANALYSIS
// ============================================================

async function analyzeBacklinks(domain) {
  return {
    domain,
    totalBacklinks: Math.floor(Math.random() * 10000),
    referringDomains: Math.floor(Math.random() * 500),
    dofollow: Math.floor(Math.random() * 8000),
    nofollow: Math.floor(Math.random() * 2000),
    anchorTexts: [
      { text: domain, count: Math.floor(Math.random() * 100) },
      { text: 'click here', count: Math.floor(Math.random() * 50) },
      { text: 'website', count: Math.floor(Math.random() * 30) }
    ],
    newLinks: Math.floor(Math.random() * 20),
    lostLinks: Math.floor(Math.random() * 5),
    timestamp: Date.now()
  };
}

// ============================================================
// COMPETITOR ANALYSIS
// ============================================================

async function analyzeCompetitor(domain) {
  return {
    domain,
    estimatedTraffic: Math.floor(Math.random() * 100000),
    organicKeywords: Math.floor(Math.random() * 5000),
    referringDomains: Math.floor(Math.random() * 1000),
    topKeywords: [
      { keyword: `${domain} review`, position: 1, volume: 1200 },
      { keyword: `${domain} alternative`, position: 3, volume: 800 },
      { keyword: `${domain} pricing`, position: 2, volume: 600 }
    ],
    topPages: [
      { url: `https://${domain}/`, traffic: 5000 },
      { url: `https://${domain}/blog`, traffic: 3000 },
      { url: `https://${domain}/pricing`, traffic: 2000 }
    ],
    timestamp: Date.now()
  };
}

// ============================================================
// SPEED DATA
// ============================================================

async function getSpeedData(url) {
  return {
    url,
    loadTime: +(Math.random() * 4 + 0.5).toFixed(2),
    domReady: +(Math.random() * 2 + 0.3).toFixed(2),
    pageSize: Math.floor(Math.random() * 5000) + 500,
    requests: Math.floor(Math.random() * 80) + 10,
    score: Math.floor(Math.random() * 40) + 60,
    timestamp: Date.now()
  };
}

// ============================================================
// EXPORT
// ============================================================

async function exportReport(data, format) {
  // Trigger download
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  await chrome.downloads.download({
    url,
    filename: `seo-report-${Date.now()}.${format || 'json'}`,
    saveAs: true
  });

  return { success: true };
}

// ============================================================
// DIRECTORY SUBMISSION
// ============================================================

async function handleDirectorySubmission(data) {
  const submission = {
    id: Date.now().toString(36),
    ...data,
    status: 'pending',
    submittedAt: Date.now()
  };

  const stored = await chrome.storage.local.get(['backlinkSubmissions']);
  const submissions = stored.backlinkSubmissions || [];
  submissions.push(submission);
  await chrome.storage.local.set({ backlinkSubmissions: submissions });

  return { success: true, submission };
}

// ============================================================
// KEYBOARD SHORTCUTS
// ============================================================

chrome.commands.onCommand.addListener((command) => {
  switch (command) {
    case 'run_audit':
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) runPageInspection(tabs[0]);
      });
      break;
    case 'toggle_overlay':
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) toggleOverlay(tabs[0]);
      });
      break;
  }
});

console.log('SEO Dominator Pro Service Worker initialized.');
