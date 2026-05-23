/**
 * SEO Dominator Pro - SEO Analyzer Module
 * Rule-based SEO analysis engine (no AI dependencies)
 */
'use strict';

const SEOAnalyzer = {
  /**
   * Run complete SEO analysis on page data
   */
  analyze(pageData) {
    return {
      score: this.calculateScore(pageData),
      meta: this.analyzeMeta(pageData.meta),
      headings: this.analyzeHeadings(pageData.headings),
      content: this.analyzeContent(pageData.content),
      images: this.analyzeImages(pageData.images),
      links: this.analyzeLinks(pageData.links),
      technical: this.analyzeTechnical(pageData.technical),
      schema: this.analyzeSchema(pageData.schema),
      social: this.analyzeSocial(pageData.social),
      issues: this.collectIssues(pageData)
    };
  },

  /**
   * Calculate overall SEO score (0-100)
   */
  calculateScore(data) {
    const weights = {
      meta: 25,
      headings: 15,
      content: 20,
      images: 10,
      technical: 20,
      schema: 5,
      social: 5
    };

    const scores = {
      meta: this.getMetaScore(data.meta),
      headings: this.getHeadingsScore(data.headings),
      content: this.getContentScore(data.content),
      images: this.getImagesScore(data.images),
      technical: this.getTechnicalScore(data.technical),
      schema: this.getSchemaScore(data.schema),
      social: this.getSocialScore(data.social)
    };

    let totalScore = 0;
    let totalWeight = 0;
    for (const [key, weight] of Object.entries(weights)) {
      if (scores[key] !== null) {
        totalScore += scores[key] * weight;
        totalWeight += weight;
      }
    }

    return totalWeight > 0 ? Math.round(totalScore / totalWeight) : 0;
  },

  // ============================================================
  // META ANALYSIS
  // ============================================================

  analyzeMeta(meta) {
    if (!meta) return { issues: [{ type: 'critical', message: 'No meta data available' }] };

    const issues = [];
    const checks = [];

    // Title
    if (!meta.title) {
      issues.push({ type: 'critical', message: 'Missing page title' });
      checks.push({ name: 'Title Tag', status: 'fail', detail: 'Not found' });
    } else {
      if (meta.titleLength < 30) {
        issues.push({ type: 'warning', message: `Title too short (${meta.titleLength} chars, min 30)` });
        checks.push({ name: 'Title Length', status: 'warn', detail: `${meta.titleLength}/30-60 chars` });
      } else if (meta.titleLength > 60) {
        issues.push({ type: 'warning', message: `Title too long (${meta.titleLength} chars, max 60)` });
        checks.push({ name: 'Title Length', status: 'warn', detail: `${meta.titleLength}/30-60 chars` });
      } else {
        checks.push({ name: 'Title Length', status: 'pass', detail: `${meta.titleLength} chars` });
      }
    }

    // Description
    if (!meta.description) {
      issues.push({ type: 'critical', message: 'Missing meta description' });
      checks.push({ name: 'Meta Description', status: 'fail', detail: 'Not found' });
    } else {
      if (meta.descriptionLength < 120) {
        issues.push({ type: 'warning', message: `Description too short (${meta.descriptionLength} chars)` });
        checks.push({ name: 'Description Length', status: 'warn', detail: `${meta.descriptionLength}/120-160 chars` });
      } else if (meta.descriptionLength > 160) {
        issues.push({ type: 'warning', message: `Description too long (${meta.descriptionLength} chars)` });
        checks.push({ name: 'Description Length', status: 'warn', detail: `${meta.descriptionLength}/120-160 chars` });
      } else {
        checks.push({ name: 'Description Length', status: 'pass', detail: `${meta.descriptionLength} chars` });
      }
    }

    // Canonical
    if (!meta.canonical) {
      issues.push({ type: 'info', message: 'No canonical URL set' });
      checks.push({ name: 'Canonical URL', status: 'warn', detail: 'Not specified' });
    } else {
      checks.push({ name: 'Canonical URL', status: 'pass', detail: 'Set' });
    }

    // Viewport
    if (!meta.viewport) {
      issues.push({ type: 'critical', message: 'Missing viewport meta tag' });
      checks.push({ name: 'Viewport', status: 'fail', detail: 'Not found' });
    } else {
      checks.push({ name: 'Viewport', status: 'pass', detail: 'Set' });
    }

    // Language
    if (!meta.language) {
      issues.push({ type: 'info', message: 'No language attribute on HTML tag' });
      checks.push({ name: 'Language', status: 'warn', detail: 'Not declared' });
    } else {
      checks.push({ name: 'Language', status: 'pass', detail: meta.language });
    }

    return { issues, checks };
  },

  getMetaScore(meta) {
    if (!meta) return 0;
    let score = 100;
    if (!meta.title) score -= 30;
    else if (meta.titleLength < 30 || meta.titleLength > 60) score -= 10;
    if (!meta.description) score -= 25;
    else if (meta.descriptionLength < 120 || meta.descriptionLength > 160) score -= 8;
    if (!meta.canonical) score -= 10;
    if (!meta.viewport) score -= 20;
    if (!meta.language) score -= 5;
    return Math.max(0, score);
  },

  // ============================================================
  // HEADINGS ANALYSIS
  // ============================================================

  analyzeHeadings(headings) {
    if (!headings) return { issues: [] };

    const issues = [];
    const h1Count = headings.h1?.count || 0;

    if (h1Count === 0) {
      issues.push({ type: 'critical', message: 'No H1 heading found' });
    } else if (h1Count > 1) {
      issues.push({ type: 'warning', message: `Multiple H1 tags found (${h1Count})` });
    }

    // Check heading hierarchy
    const levels = [1, 2, 3, 4, 5, 6].map(i => headings[`h${i}`]?.count || 0);
    let lastNonZero = 0;
    for (let i = 0; i < levels.length; i++) {
      if (levels[i] > 0) {
        if (i > lastNonZero + 1 && lastNonZero > 0) {
          issues.push({ type: 'info', message: `Heading hierarchy skips from H${lastNonZero + 1} to H${i + 1}` });
        }
        lastNonZero = i;
      }
    }

    const totalHeadings = levels.reduce((a, b) => a + b, 0);
    if (totalHeadings === 0) {
      issues.push({ type: 'warning', message: 'No headings found on page' });
    }

    return { issues, counts: { h1: levels[0], h2: levels[1], h3: levels[2], h4: levels[3], h5: levels[4], h6: levels[5] }, total: totalHeadings };
  },

  getHeadingsScore(headings) {
    if (!headings) return 0;
    let score = 100;
    const h1Count = headings.h1?.count || 0;
    if (h1Count === 0) score -= 40;
    else if (h1Count > 1) score -= 20;
    const total = Object.values(headings).reduce((s, h) => s + (h?.count || 0), 0);
    if (total === 0) score -= 30;
    return Math.max(0, score);
  },

  // ============================================================
  // CONTENT ANALYSIS
  // ============================================================

  analyzeContent(content) {
    if (!content) return { issues: [] };

    const issues = [];

    if (content.wordCount < 300) {
      issues.push({ type: 'warning', message: `Thin content: only ${content.wordCount} words (min 300 recommended)` });
    } else if (content.wordCount < 600) {
      issues.push({ type: 'info', message: `Content could be expanded: ${content.wordCount} words (600+ ideal)` });
    }

    if (content.readabilityScore < 30) {
      issues.push({ type: 'warning', message: 'Very difficult readability. Consider simplifying.' });
    } else if (content.readabilityScore < 50) {
      issues.push({ type: 'info', message: 'Content readability is moderate. Consider simplifying for wider audience.' });
    }

    if (content.contentToHtmlRatio < 10) {
      issues.push({ type: 'warning', message: `Low content-to-HTML ratio (${content.contentToHtmlRatio}%). Consider reducing code bloat.` });
    }

    if (content.avgWordsPerSentence > 25) {
      issues.push({ type: 'info', message: 'Sentences are very long on average. Consider breaking them up.' });
    }

    return {
      issues,
      metrics: {
        wordCount: content.wordCount,
        paragraphs: content.paragraphCount,
        readability: content.readabilityScore,
        ratio: content.contentToHtmlRatio
      }
    };
  },

  getContentScore(content) {
    if (!content) return 0;
    let score = 100;
    if (content.wordCount < 300) score -= 30;
    else if (content.wordCount < 600) score -= 10;
    if (content.readabilityScore < 30) score -= 20;
    else if (content.readabilityScore < 50) score -= 10;
    if (content.contentToHtmlRatio < 10) score -= 15;
    return Math.max(0, score);
  },

  // ============================================================
  // IMAGES ANALYSIS
  // ============================================================

  analyzeImages(images) {
    if (!images) return { issues: [] };

    const issues = [];

    if (images.missingAlt > 0) {
      issues.push({ type: 'warning', message: `${images.missingAlt} images missing alt attribute` });
    }
    if (images.emptyAlt > 0) {
      issues.push({ type: 'info', message: `${images.emptyAlt} images have empty alt text` });
    }
    if (images.large > 0) {
      issues.push({ type: 'info', message: `${images.large} oversized images (>1200px wide)` });
    }

    const lazyPercent = images.total > 0 ? (images.lazyLoaded / images.total * 100).toFixed(0) : 0;
    if (images.total > 5 && images.lazyLoaded === 0) {
      issues.push({ type: 'info', message: 'No images use lazy loading' });
    }

    return { issues, stats: { total: images.total, missingAlt: images.missingAlt, emptyAlt: images.emptyAlt, large: images.large, lazyPercent } };
  },

  getImagesScore(images) {
    if (!images || images.total === 0) return 100;
    let score = 100;
    const missingRatio = images.missingAlt / images.total;
    score -= Math.min(40, Math.round(missingRatio * 60));
    if (images.large > 0) score -= Math.min(15, images.large * 5);
    return Math.max(0, score);
  },

  // ============================================================
  // LINKS ANALYSIS
  // ============================================================

  analyzeLinks(links) {
    if (!links) return { issues: [] };

    const issues = [];

    if (links.internal === 0) {
      issues.push({ type: 'warning', message: 'No internal links found' });
    }
    if (links.external === 0 && links.total > 5) {
      issues.push({ type: 'info', message: 'No external links. Consider linking to authoritative sources.' });
    }
    if (links.total > 200) {
      issues.push({ type: 'info', message: `High number of links (${links.total}). Consider reducing.` });
    }

    return { issues, stats: links };
  },

  // ============================================================
  // TECHNICAL ANALYSIS
  // ============================================================

  analyzeTechnical(technical) {
    if (!technical) return { issues: [] };

    const issues = [];

    if (!technical.isSSL) {
      issues.push({ type: 'critical', message: 'Site not using HTTPS' });
    }
    if (!technical.hasViewport) {
      issues.push({ type: 'critical', message: 'Missing viewport meta tag' });
    }
    if (technical.isNoindex) {
      issues.push({ type: 'critical', message: 'Page is set to noindex' });
    }
    if (!technical.hasCanonical) {
      issues.push({ type: 'warning', message: 'No canonical URL specified' });
    }
    if (!technical.hasFavicon) {
      issues.push({ type: 'info', message: 'No favicon detected' });
    }

    return { issues };
  },

  getTechnicalScore(technical) {
    if (!technical) return 0;
    let score = 100;
    if (!technical.isSSL) score -= 30;
    if (!technical.hasViewport) score -= 25;
    if (technical.isNoindex) score -= 20;
    if (!technical.hasCanonical) score -= 10;
    if (!technical.hasFavicon) score -= 5;
    return Math.max(0, score);
  },

  // ============================================================
  // SCHEMA ANALYSIS
  // ============================================================

  analyzeSchema(schema) {
    if (!schema || schema.length === 0) {
      return { issues: [{ type: 'info', message: 'No structured data found. Consider adding Schema.org markup.' }], types: [] };
    }

    const issues = [];
    const invalidSchemas = schema.filter(s => !s.valid);
    if (invalidSchemas.length > 0) {
      issues.push({ type: 'warning', message: `${invalidSchemas.length} invalid structured data blocks` });
    }

    return { issues, types: schema.map(s => s.type), count: schema.length };
  },

  getSchemaScore(schema) {
    if (!schema || schema.length === 0) return 30;
    const valid = schema.filter(s => s.valid !== false).length;
    return Math.min(100, 50 + valid * 15);
  },

  // ============================================================
  // SOCIAL ANALYSIS
  // ============================================================

  analyzeSocial(social) {
    if (!social) return { issues: [] };

    const issues = [];
    const og = social.openGraph || {};
    const tw = social.twitter || {};

    if (!og.title && !og.description) {
      issues.push({ type: 'info', message: 'No Open Graph tags found' });
    }
    if (!tw.card) {
      issues.push({ type: 'info', message: 'No Twitter Card tags found' });
    }

    return { issues, hasOG: Object.keys(og).length > 0, hasTwitter: Object.keys(tw).length > 0 };
  },

  getSocialScore(social) {
    if (!social) return 0;
    let score = 0;
    if (social.openGraph && Object.keys(social.openGraph).length > 0) score += 50;
    if (social.twitter && Object.keys(social.twitter).length > 0) score += 50;
    return score;
  },

  // ============================================================
  // COLLECT ALL ISSUES
  // ============================================================

  collectIssues(data) {
    const all = [];
    const sections = ['meta', 'headings', 'content', 'images', 'links', 'technical', 'schema', 'social'];

    sections.forEach(section => {
      const result = this[`analyze${section.charAt(0).toUpperCase() + section.slice(1)}`](data[section]);
      if (result?.issues) {
        result.issues.forEach(issue => {
          all.push({ ...issue, category: section });
        });
      }
    });

    // Sort: critical first, then warnings, then info
    const priority = { critical: 0, warning: 1, info: 2 };
    all.sort((a, b) => (priority[a.type] || 3) - (priority[b.type] || 3));

    return all;
  }
};

// Export for use in other modules
if (typeof module !== 'undefined') module.exports = SEOAnalyzer;
