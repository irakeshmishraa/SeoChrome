/**
 * SEO Dominator Pro - Content Script
 * Injects SEO overlay and extracts page data for analysis.
 */

(function() {
  'use strict';

  let overlayActive = false;
  let overlayContainer = null;

  // ============================================================
  // MESSAGE LISTENER
  // ============================================================

  window.addEventListener('message', (event) => {
    if (event.data?.type !== 'SEO_DOMINATOR_OVERLAY') return;

    switch (event.data.action) {
      case 'toggle':
        toggleOverlay();
        break;
      case 'showHeadings':
        showHeadingOverlay();
        break;
      case 'highlightLinks':
        showLinksOverlay();
        break;
      case 'checkImages':
        showImageOverlay();
        break;
      case 'detectSchema':
        showSchemaOverlay();
        break;
    }
  });

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'extractPageData') {
      sendResponse(extractFullPageData());
    } else if (message.action === 'toggleOverlay') {
      toggleOverlay();
      sendResponse({ active: overlayActive });
    } else if (message.action === 'getPerformanceData') {
      sendResponse(getPerformanceMetrics());
    }
    return true;
  });

  // ============================================================
  // FULL PAGE DATA EXTRACTION
  // ============================================================

  function extractFullPageData() {
    const doc = document;
    const url = window.location.href;
    const domain = window.location.hostname;

    return {
      url,
      domain,
      protocol: window.location.protocol,
      meta: extractMetaTags(),
      headings: extractHeadings(),
      images: extractImages(),
      links: extractLinks(),
      content: extractContentMetrics(),
      schema: extractSchemaData(),
      social: extractSocialTags(),
      technical: extractTechnicalSEO(),
      performance: getPerformanceMetrics()
    };
  }

  function extractMetaTags() {
    const doc = document;
    return {
      title: doc.title || '',
      titleLength: (doc.title || '').length,
      description: doc.querySelector('meta[name="description"]')?.content || '',
      descriptionLength: (doc.querySelector('meta[name="description"]')?.content || '').length,
      keywords: doc.querySelector('meta[name="keywords"]')?.content || '',
      robots: doc.querySelector('meta[name="robots"]')?.content || '',
      canonical: doc.querySelector('link[rel="canonical"]')?.href || '',
      viewport: doc.querySelector('meta[name="viewport"]')?.content || '',
      charset: doc.querySelector('meta[charset]')?.getAttribute('charset') || doc.characterEncoding || '',
      author: doc.querySelector('meta[name="author"]')?.content || '',
      generator: doc.querySelector('meta[name="generator"]')?.content || '',
      language: doc.documentElement.lang || ''
    };
  }

  function extractHeadings() {
    const headings = {};
    for (let i = 1; i <= 6; i++) {
      const tags = document.querySelectorAll(`h${i}`);
      headings[`h${i}`] = {
        count: tags.length,
        items: Array.from(tags).map(h => ({
          text: h.textContent.trim().substring(0, 200),
          id: h.id || null,
          hasLink: h.querySelector('a') !== null
        }))
      };
    }
    return headings;
  }

  function extractImages() {
    const images = Array.from(document.querySelectorAll('img'));
    return {
      total: images.length,
      withAlt: images.filter(i => i.alt && i.alt.trim() !== '').length,
      missingAlt: images.filter(i => !i.hasAttribute('alt')).length,
      emptyAlt: images.filter(i => i.hasAttribute('alt') && i.alt.trim() === '').length,
      large: images.filter(i => i.naturalWidth > 1200 || i.naturalHeight > 1200).length,
      lazyLoaded: images.filter(i => i.loading === 'lazy').length,
      items: images.slice(0, 50).map(img => ({
        src: img.src?.substring(0, 200),
        alt: img.alt || null,
        width: img.naturalWidth,
        height: img.naturalHeight,
        loading: img.loading || 'eager'
      }))
    };
  }

  function extractLinks() {
    const links = Array.from(document.querySelectorAll('a[href]'));
    const domain = window.location.hostname;

    const internal = links.filter(l => {
      try { return new URL(l.href).hostname === domain; } catch { return false; }
    });
    const external = links.filter(l => {
      try { const h = new URL(l.href).hostname; return h !== domain && h !== ''; } catch { return false; }
    });
    const nofollow = links.filter(l => l.rel?.includes('nofollow'));
    const ugc = links.filter(l => l.rel?.includes('ugc'));
    const sponsored = links.filter(l => l.rel?.includes('sponsored'));

    return {
      total: links.length,
      internal: internal.length,
      external: external.length,
      nofollow: nofollow.length,
      ugc: ugc.length,
      sponsored: sponsored.length,
      broken: 0, // Would require fetching each link
      internalItems: internal.slice(0, 30).map(l => ({ href: l.href, text: l.textContent.trim().substring(0, 100) })),
      externalItems: external.slice(0, 30).map(l => ({ href: l.href, text: l.textContent.trim().substring(0, 100), rel: l.rel || '' }))
    };
  }

  function extractContentMetrics() {
    const body = document.body;
    const text = body?.innerText || '';
    const words = text.split(/\s+/).filter(w => w.length > 0);
    const htmlLength = document.documentElement.outerHTML.length;
    const textLength = text.length;

    // Readability (Flesch-Kincaid approximation)
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const syllables = words.reduce((sum, word) => sum + countSyllables(word), 0);
    const avgWordsPerSentence = sentences.length > 0 ? words.length / sentences.length : 0;
    const avgSyllablesPerWord = words.length > 0 ? syllables / words.length : 0;
    const readabilityScore = Math.max(0, Math.min(100,
      206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord)
    ));

    return {
      wordCount: words.length,
      characterCount: textLength,
      paragraphCount: document.querySelectorAll('p').length,
      sentenceCount: sentences.length,
      avgWordsPerSentence: +avgWordsPerSentence.toFixed(1),
      readabilityScore: +readabilityScore.toFixed(1),
      contentToHtmlRatio: +((textLength / htmlLength) * 100).toFixed(1),
      htmlSize: htmlLength,
      textSize: textLength
    };
  }

  function countSyllables(word) {
    word = word.toLowerCase().replace(/[^a-z]/g, '');
    if (word.length <= 3) return 1;
    word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
    word = word.replace(/^y/, '');
    const matches = word.match(/[aeiouy]{1,2}/g);
    return matches ? matches.length : 1;
  }

  function extractSchemaData() {
    const schemas = [];
    const jsonLdScripts = document.querySelectorAll('script[type="application/ld+json"]');

    jsonLdScripts.forEach(script => {
      try {
        const data = JSON.parse(script.textContent);
        schemas.push({
          type: data['@type'] || 'Unknown',
          valid: true,
          data: JSON.stringify(data).substring(0, 500)
        });
      } catch (e) {
        schemas.push({ type: 'Invalid JSON-LD', valid: false, error: e.message });
      }
    });

    // Microdata
    const microdataItems = document.querySelectorAll('[itemscope]');
    microdataItems.forEach(item => {
      schemas.push({
        type: item.getAttribute('itemtype') || 'Microdata',
        format: 'microdata',
        valid: true
      });
    });

    return schemas;
  }

  function extractSocialTags() {
    const og = {};
    document.querySelectorAll('meta[property^="og:"]').forEach(meta => {
      og[meta.getAttribute('property').replace('og:', '')] = meta.content;
    });

    const twitter = {};
    document.querySelectorAll('meta[name^="twitter:"]').forEach(meta => {
      twitter[meta.getAttribute('name').replace('twitter:', '')] = meta.content;
    });

    return { openGraph: og, twitter };
  }

  function extractTechnicalSEO() {
    const doc = document;
    return {
      doctype: doc.doctype ? `<!DOCTYPE ${doc.doctype.name}>` : 'Missing',
      charset: doc.characterSet,
      language: doc.documentElement.lang || 'Not set',
      isSSL: window.location.protocol === 'https:',
      hasViewport: !!doc.querySelector('meta[name="viewport"]'),
      hasFavicon: !!doc.querySelector('link[rel*="icon"]'),
      hasCanonical: !!doc.querySelector('link[rel="canonical"]'),
      isNoindex: (doc.querySelector('meta[name="robots"]')?.content || '').includes('noindex'),
      isNofollow: (doc.querySelector('meta[name="robots"]')?.content || '').includes('nofollow'),
      hasHreflang: doc.querySelectorAll('link[hreflang]').length > 0,
      hreflangCount: doc.querySelectorAll('link[hreflang]').length,
      hasAMP: !!doc.querySelector('link[rel="amphtml"]'),
      hasSitemap: false, // Would need to check /sitemap.xml
      resourceHints: {
        preconnect: doc.querySelectorAll('link[rel="preconnect"]').length,
        prefetch: doc.querySelectorAll('link[rel="prefetch"]').length,
        preload: doc.querySelectorAll('link[rel="preload"]').length,
        dns_prefetch: doc.querySelectorAll('link[rel="dns-prefetch"]').length
      }
    };
  }

  function getPerformanceMetrics() {
    const perf = window.performance;
    if (!perf) return {};

    const timing = perf.getEntriesByType('navigation')[0] || {};
    const resources = perf.getEntriesByType('resource');

    const jsResources = resources.filter(r => r.initiatorType === 'script');
    const cssResources = resources.filter(r => r.initiatorType === 'link' || r.name.endsWith('.css'));
    const imgResources = resources.filter(r => r.initiatorType === 'img');

    return {
      domContentLoaded: timing.domContentLoadedEventEnd ? +(timing.domContentLoadedEventEnd - timing.startTime).toFixed(0) : null,
      loadComplete: timing.loadEventEnd ? +(timing.loadEventEnd - timing.startTime).toFixed(0) : null,
      ttfb: timing.responseStart ? +(timing.responseStart - timing.requestStart).toFixed(0) : null,
      domInteractive: timing.domInteractive ? +(timing.domInteractive - timing.startTime).toFixed(0) : null,
      totalResources: resources.length,
      jsCount: jsResources.length,
      cssCount: cssResources.length,
      imageCount: imgResources.length,
      totalTransferSize: resources.reduce((sum, r) => sum + (r.transferSize || 0), 0),
      jsSize: jsResources.reduce((sum, r) => sum + (r.transferSize || 0), 0),
      cssSize: cssResources.reduce((sum, r) => sum + (r.transferSize || 0), 0),
      imgSize: imgResources.reduce((sum, r) => sum + (r.transferSize || 0), 0)
    };
  }

  // ============================================================
  // OVERLAY SYSTEM
  // ============================================================

  function toggleOverlay() {
    if (overlayActive) {
      removeOverlay();
    } else {
      createOverlay();
    }
    overlayActive = !overlayActive;
  }

  function createOverlay() {
    if (overlayContainer) removeOverlay();

    overlayContainer = document.createElement('div');
    overlayContainer.id = 'seo-dominator-overlay';
    overlayContainer.className = 'seo-dom-overlay-container';

    const data = extractFullPageData();
    const score = calculateScore(data);

    overlayContainer.innerHTML = `
      <div class="seo-dom-overlay-panel">
        <div class="seo-dom-overlay-header">
          <span class="seo-dom-overlay-title">SEO Dominator Pro</span>
          <span class="seo-dom-overlay-score ${getScoreClass(score)}">${score}/100</span>
          <button class="seo-dom-overlay-close" id="seo-dom-close">&times;</button>
        </div>
        <div class="seo-dom-overlay-body">
          <div class="seo-dom-overlay-section">
            <h4>Meta Tags</h4>
            <div class="seo-dom-item ${data.meta.title ? 'pass' : 'fail'}">
              Title: ${data.meta.title ? truncate(data.meta.title, 50) : 'MISSING'} (${data.meta.titleLength} chars)
            </div>
            <div class="seo-dom-item ${data.meta.description ? 'pass' : 'fail'}">
              Description: ${data.meta.description ? truncate(data.meta.description, 50) : 'MISSING'} (${data.meta.descriptionLength} chars)
            </div>
            <div class="seo-dom-item ${data.meta.canonical ? 'pass' : 'warn'}">
              Canonical: ${data.meta.canonical ? 'Set' : 'Missing'}
            </div>
          </div>
          <div class="seo-dom-overlay-section">
            <h4>Headings</h4>
            <div class="seo-dom-item ${data.headings.h1.count === 1 ? 'pass' : 'fail'}">
              H1: ${data.headings.h1.count} ${data.headings.h1.count !== 1 ? '(should be 1)' : ''}
            </div>
            <div class="seo-dom-item info">H2: ${data.headings.h2.count} | H3: ${data.headings.h3.count} | H4: ${data.headings.h4.count}</div>
          </div>
          <div class="seo-dom-overlay-section">
            <h4>Content</h4>
            <div class="seo-dom-item info">Words: ${data.content.wordCount} | Paragraphs: ${data.content.paragraphCount}</div>
            <div class="seo-dom-item info">Readability: ${data.content.readabilityScore} | Ratio: ${data.content.contentToHtmlRatio}%</div>
          </div>
          <div class="seo-dom-overlay-section">
            <h4>Links & Images</h4>
            <div class="seo-dom-item info">Internal: ${data.links.internal} | External: ${data.links.external} | Nofollow: ${data.links.nofollow}</div>
            <div class="seo-dom-item ${data.images.missingAlt === 0 ? 'pass' : 'warn'}">
              Images: ${data.images.total} (${data.images.missingAlt} missing alt)
            </div>
          </div>
          <div class="seo-dom-overlay-section">
            <h4>Technical</h4>
            <div class="seo-dom-item ${data.technical.isSSL ? 'pass' : 'fail'}">SSL: ${data.technical.isSSL ? 'Yes' : 'No'}</div>
            <div class="seo-dom-item ${data.technical.hasViewport ? 'pass' : 'fail'}">Viewport: ${data.technical.hasViewport ? 'Set' : 'Missing'}</div>
            <div class="seo-dom-item info">Schema: ${data.schema.length} detected</div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(overlayContainer);

    document.getElementById('seo-dom-close').addEventListener('click', () => {
      removeOverlay();
      overlayActive = false;
    });
  }

  function removeOverlay() {
    if (overlayContainer) {
      overlayContainer.remove();
      overlayContainer = null;
    }
    // Remove any heading/link highlights
    document.querySelectorAll('.seo-dom-highlight').forEach(el => {
      el.classList.remove('seo-dom-highlight', 'seo-dom-highlight-h1', 'seo-dom-highlight-h2',
        'seo-dom-highlight-h3', 'seo-dom-highlight-link-int', 'seo-dom-highlight-link-ext',
        'seo-dom-highlight-link-nf', 'seo-dom-highlight-img-ok', 'seo-dom-highlight-img-bad');
    });
  }

  function showHeadingOverlay() {
    const colors = { h1: '#ff4444', h2: '#ff8800', h3: '#ffcc00', h4: '#44cc44', h5: '#4488ff', h6: '#8844ff' };
    for (let i = 1; i <= 6; i++) {
      document.querySelectorAll(`h${i}`).forEach(el => {
        el.classList.add('seo-dom-highlight', `seo-dom-highlight-h${i}`);
        el.style.outline = `3px solid ${colors[`h${i}`]}`;
        el.style.outlineOffset = '2px';
        el.setAttribute('data-seo-label', `H${i}`);
      });
    }
  }

  function showLinksOverlay() {
    const domain = window.location.hostname;
    document.querySelectorAll('a[href]').forEach(link => {
      try {
        const linkHost = new URL(link.href).hostname;
        if (linkHost === domain) {
          link.classList.add('seo-dom-highlight', 'seo-dom-highlight-link-int');
          link.style.outline = '2px solid #4488ff';
        } else if (link.rel?.includes('nofollow')) {
          link.classList.add('seo-dom-highlight', 'seo-dom-highlight-link-nf');
          link.style.outline = '2px solid #ff4444';
        } else {
          link.classList.add('seo-dom-highlight', 'seo-dom-highlight-link-ext');
          link.style.outline = '2px solid #44cc44';
        }
      } catch (e) { }
    });
  }

  function showImageOverlay() {
    document.querySelectorAll('img').forEach(img => {
      if (!img.hasAttribute('alt') || img.alt.trim() === '') {
        img.classList.add('seo-dom-highlight', 'seo-dom-highlight-img-bad');
        img.style.outline = '3px solid #ff4444';
      } else {
        img.classList.add('seo-dom-highlight', 'seo-dom-highlight-img-ok');
        img.style.outline = '2px solid #44cc44';
      }
    });
  }

  function showSchemaOverlay() {
    const schemas = extractSchemaData();
    if (schemas.length === 0) {
      showNotification('No structured data detected on this page.', 'warning');
    } else {
      const types = schemas.map(s => s.type).join(', ');
      showNotification(`Schema detected: ${types}`, 'success');
    }
  }

  function showNotification(message, type = 'info') {
    const notif = document.createElement('div');
    notif.className = `seo-dom-notification seo-dom-notif-${type}`;
    notif.textContent = message;
    document.body.appendChild(notif);
    setTimeout(() => notif.remove(), 4000);
  }

  // ============================================================
  // HELPERS
  // ============================================================

  function calculateScore(data) {
    let score = 100;

    if (!data.meta.title) score -= 15;
    else if (data.meta.titleLength < 30 || data.meta.titleLength > 60) score -= 5;

    if (!data.meta.description) score -= 10;
    else if (data.meta.descriptionLength < 120 || data.meta.descriptionLength > 160) score -= 3;

    if (data.headings.h1.count === 0) score -= 10;
    if (data.headings.h1.count > 1) score -= 5;

    if (data.images.missingAlt > 0) score -= Math.min(10, data.images.missingAlt * 2);

    if (!data.technical.isSSL) score -= 10;
    if (!data.meta.canonical) score -= 5;
    if (data.schema.length === 0) score -= 5;
    if (data.content.wordCount < 300) score -= 10;
    if (!data.technical.hasViewport) score -= 10;

    return Math.max(0, Math.min(100, score));
  }

  function getScoreClass(score) {
    if (score >= 80) return 'score-good';
    if (score >= 50) return 'score-ok';
    return 'score-bad';
  }

  function truncate(str, len) {
    return str.length > len ? str.substring(0, len) + '...' : str;
  }

})();
